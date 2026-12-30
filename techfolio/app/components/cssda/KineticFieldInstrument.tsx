"use client";

import {
	useCallback,
	useEffect,
	useRef,
	useState,
	type PointerEvent as ReactPointerEvent,
} from "react";
import { useLocale, type Locale } from "../../lib/i18n";
import {
	baseLandform,
	clamp,
	DOME_R,
	DOME_U,
	DOME_V,
	dynamicWaveOffset,
	generateNextScenario,
	INITIAL_SCENARIO,
	lerp,
	localizeScenario,
	NU,
	NV,
	SCENARIO_DURATION_S,
	type ActiveScenario,
	type FieldPoint,
	type LightningBolt,
	type Particle,
	type Ripple,
	type RogueDrone,
	type TerrainId,
	type TrailSample,
} from "./kinetic-field-engine";

export function KineticFieldInstrument() {
	const { locale } = useLocale();
	const [scenario, setScenario] = useState<ActiveScenario>(INITIAL_SCENARIO);
	const [hasInteracted, setHasInteracted] = useState(false);

	const wrapRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const progressBarRef = useRef<HTMLDivElement>(null);

	const localeRef = useRef<Locale>(locale);
	useEffect(() => {
		localeRef.current = locale;
	}, [locale]);

	const scenarioRef = useRef<ActiveScenario>(INITIAL_SCENARIO);
	const terrainBagRef = useRef<TerrainId[]>([
		"alpine",
		"gobi",
		"farm",
		"arctic",
		"sea",
	]);

	// Persistent 60fps simulation state
	const simRef = useRef({
		time: 0,
		lastTs: 0,
		sceneAge: 0,
		holdSceneUntil: 0,
		// Flagship craft kinematics
		u: -0.34,
		v: 0.24,
		z: 0.48,
		vu: 0,
		vv: 0,
		vz: 0,
		tu: -0.22,
		tv: 0.2,
		manualUntil: 0,
		// Interactive drag-to-draw flight path
		isDrawing: false,
		dragStart: null as FieldPoint | null,
		drawnPath: [] as FieldPoint[],
		// Ground AGV rover for Air-Ground Swarm scenes
		roverU: -0.45,
		roverV: 0.3,
		// Embedded clock & scope buffers
		clkAcc: 0,
		heldSignal: 0,
		scopeBuf: new Array<number>(140).fill(0),
		clkTickBuf: new Array<number>(140).fill(0),
		trail: [] as TrailSample[],
		ripples: [] as Ripple[],
		baseGrid: new Float32Array(NU * NV),
		gridSeeded: false,
		// Weather & environment particles
		rainDrops: [] as Particle[],
		windStreaks: [] as Particle[],
		envMotes: [] as Particle[],
		nextRainSplash: 0,
		// Storm lightning
		nextLightningAt: 1.4,
		lightning: null as LightningBolt | null,
		// Spoofing & interference drift
		spoofPhase: 0,
		jitterU: 0,
		jitterV: 0,
		// Counter-UAS state
		geofenceFlash: 0,
		rogue: {
			u: 0.92,
			v: 0.48,
			z: 0.44,
			state: "cooldown",
			timer: 0.4,
			opacity: 0,
		} as RogueDrone,
		// Hover reticle & projection cache
		pointerIn: false,
		pointerU: 0,
		pointerV: 0,
		geo: { cx: 480, cy: 320, scale: 260, w: 960, h: 540 },
	});

	const advanceScenario = useCallback(() => {
		const next = generateNextScenario(
			scenarioRef.current.id,
			terrainBagRef.current,
			scenarioRef.current.terrain,
		);
		scenarioRef.current = next;
		setScenario(next);

		const sim = simRef.current;
		sim.sceneAge = 0;
		sim.drawnPath = [];
		sim.vz -= 0.16;
		if (next.flags.counterUav) {
			sim.rogue.state = "cooldown";
			sim.rogue.timer = 0.35;
		}
		if (next.flags.storm) {
			sim.nextLightningAt = sim.time + 0.9 + Math.random() * 1.4;
		}
	}, []);

	const mapPointerToField = (
		clientX: number,
		clientY: number,
	): FieldPoint | null => {
		const canvas = canvasRef.current;
		if (!canvas) return null;
		const rect = canvas.getBoundingClientRect();
		const mx = clientX - rect.left;
		const my = clientY - rect.top;
		const { cx, cy, scale } = simRef.current.geo;
		const dx = (mx - cx) / (scale * 0.68);
		const dy = (my - cy) / (scale * 0.31);
		return {
			u: clamp((dx + dy) * 0.5, -0.82, 0.82),
			v: clamp((dy - dx) * 0.5, -0.82, 0.82),
		};
	};

	const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
		const pt = mapPointerToField(e.clientX, e.clientY);
		if (!pt) return;
		const sim = simRef.current;

		sim.isDrawing = true;
		sim.dragStart = pt;
		sim.drawnPath = [pt];
		sim.tu = pt.u;
		sim.tv = pt.v;
		sim.manualUntil = sim.time + 5.5;
		sim.holdSceneUntil = Math.max(sim.holdSceneUntil, sim.time + 3.5);
		sim.vz -= 0.24;
		sim.ripples.push({ u: pt.u, v: pt.v, bornAt: sim.time, amp: 0.135 });
		if (sim.ripples.length > 12) sim.ripples.shift();
		setHasInteracted(true);
	};

	const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
		const pt = mapPointerToField(e.clientX, e.clientY);
		if (!pt) return;
		const sim = simRef.current;
		sim.pointerIn = true;
		sim.pointerU = pt.u;
		sim.pointerV = pt.v;

		if (!sim.isDrawing) return;
		const last = sim.drawnPath[sim.drawnPath.length - 1];
		if (!last || Math.hypot(pt.u - last.u, pt.v - last.v) >= 0.068) {
			sim.drawnPath.push(pt);
			if (sim.drawnPath.length > 48) sim.drawnPath.shift();
			sim.manualUntil = sim.time + 7.5;
			sim.holdSceneUntil = Math.max(sim.holdSceneUntil, sim.time + 4.5);
		}
	};

	const finishDrawing = () => {
		const sim = simRef.current;
		if (!sim.isDrawing) return;
		sim.isDrawing = false;
		// Pure click (no meaningful drag distance) → clear single-point path so it acts as a crisp waypoint
		if (sim.drawnPath.length <= 2) {
			sim.drawnPath = [];
		}
	};

	const handlePointerLeave = () => {
		simRef.current.pointerIn = false;
		finishDrawing();
	};

	const handleDoubleClick = () => {
		setHasInteracted(true);
		advanceScenario();
	};

	useEffect(() => {
		const canvas = canvasRef.current;
		const wrap = wrapRef.current;
		if (!canvas || !wrap) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;

		const reducedMotion = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;

		let width = 960;
		let height = 540;
		let dpr = Math.min(window.devicePixelRatio || 1, 2);

		const seedParticles = (w: number, h: number) => {
			const sim = simRef.current;
			sim.rainDrops = Array.from({ length: 56 }, () => ({
				x: Math.random() * (w + 180) - 90,
				y: Math.random() * h,
				len: 14 + Math.random() * 18,
				speed: 380 + Math.random() * 200,
				phase: Math.random() * Math.PI * 2,
				alpha: 0.15 + Math.random() * 0.2,
			}));
			sim.windStreaks = Array.from({ length: 18 }, () => ({
				x: Math.random() * w,
				y: 44 + Math.random() * (h - 110),
				len: 70 + Math.random() * 110,
				speed: 240 + Math.random() * 180,
				phase: Math.random() * Math.PI * 2,
				alpha: 0.14 + Math.random() * 0.16,
			}));
			sim.envMotes = Array.from({ length: 38 }, () => ({
				x: Math.random() * w,
				y: Math.random() * h,
				len: 1.5 + Math.random() * 2.2,
				speed: 34 + Math.random() * 64,
				phase: Math.random() * Math.PI * 2,
				alpha: 0.2 + Math.random() * 0.26,
			}));
		};

		const resize = () => {
			const rect = wrap.getBoundingClientRect();
			width = Math.max(320, Math.round(rect.width));
			height = Math.max(260, Math.round(rect.height));
			dpr = Math.min(window.devicePixelRatio || 1, 2);
			canvas.width = Math.round(width * dpr);
			canvas.height = Math.round(height * dpr);
			canvas.style.width = `${width}px`;
			canvas.style.height = `${height}px`;
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			if (simRef.current.rainDrops.length === 0) {
				seedParticles(width, height);
			}
		};

		resize();
		const ro = new ResizeObserver(resize);
		ro.observe(wrap);

		const sampleSurface = (
			u: number,
			v: number,
			curTerrain: TerrainId,
			t: number,
			ripples: Ripple[],
			stormOn: boolean,
		) => {
			const sim = simRef.current;
			const fi = clamp((u + 1) * 0.5 * (NU - 1), 0, NU - 1.001);
			const fj = clamp((v + 1) * 0.5 * (NV - 1), 0, NV - 1.001);
			const i0 = Math.floor(fi);
			const j0 = Math.floor(fj);
			const tx = fi - i0;
			const ty = fj - j0;
			const baseH = lerp(
				lerp(sim.baseGrid[i0 * NV + j0], sim.baseGrid[(i0 + 1) * NV + j0], tx),
				lerp(
					sim.baseGrid[i0 * NV + (j0 + 1)],
					sim.baseGrid[(i0 + 1) * NV + (j0 + 1)],
					tx,
				),
				ty,
			);
			return baseH + dynamicWaveOffset(curTerrain, u, v, t, ripples, stormOn);
		};

		const drawMiniCraft = (
			x: number,
			y: number,
			scaleF: number,
			bankRad: number,
			rotorPhase: number,
			accentFill: string,
		) => {
			ctx.save();
			ctx.translate(x, y);
			ctx.rotate(bankRad);
			ctx.scale(scaleF, scaleF);

			const arms = [
				{ x: -19, y: -7.5 },
				{ x: 19, y: -7.5 },
				{ x: -17, y: 8.5 },
				{ x: 17, y: 8.5 },
			];
			ctx.strokeStyle = "#1E1E1E";
			ctx.lineWidth = 1.55;
			ctx.beginPath();
			ctx.moveTo(arms[0].x, arms[0].y);
			ctx.lineTo(arms[3].x, arms[3].y);
			ctx.moveTo(arms[1].x, arms[1].y);
			ctx.lineTo(arms[2].x, arms[2].y);
			ctx.stroke();

			for (let rIdx = 0; rIdx < arms.length; rIdx++) {
				const arm = arms[rIdx];
				ctx.fillStyle = "rgba(244, 243, 239, 0.8)";
				ctx.strokeStyle = "rgba(30, 30, 30, 0.65)";
				ctx.lineWidth = 0.95;
				ctx.beginPath();
				ctx.ellipse(arm.x, arm.y, 10, 3.8, 0, 0, Math.PI * 2);
				ctx.fill();
				ctx.stroke();

				const bladeAng = rotorPhase + rIdx * 1.4;
				const bx = Math.cos(bladeAng) * 9;
				const by = Math.sin(bladeAng) * 3.3;
				ctx.strokeStyle = "rgba(30, 30, 30, 0.38)";
				ctx.beginPath();
				ctx.moveTo(arm.x - bx, arm.y - by);
				ctx.lineTo(arm.x + bx, arm.y + by);
				ctx.stroke();
			}

			ctx.fillStyle = "#F4F3EF";
			ctx.strokeStyle = "#1E1E1E";
			ctx.lineWidth = 1.4;
			ctx.beginPath();
			ctx.moveTo(0, -7.5);
			ctx.lineTo(9.5, 0);
			ctx.lineTo(0, 6.5);
			ctx.lineTo(-9.5, 0);
			ctx.closePath();
			ctx.fill();
			ctx.stroke();

			ctx.fillStyle = accentFill;
			ctx.strokeStyle = "#1E1E1E";
			ctx.lineWidth = 0.95;
			ctx.beginPath();
			ctx.arc(0, 1, 3.2, 0, Math.PI * 2);
			ctx.fill();
			ctx.stroke();
			ctx.restore();
		};

		let rafId = 0;

		const renderFrame = (ts: number) => {
			const sim = simRef.current;
			const sc = scenarioRef.current;
			const { terrain: curTerrain, flags, clockHz: clk, damping: zeta } = sc;

			if (!sim.lastTs) sim.lastTs = ts;
			const rawDt = Math.min(0.05, Math.max(0.001, (ts - sim.lastTs) / 1000));
			sim.lastTs = ts;
			const dt = reducedMotion ? rawDt * 0.15 : rawDt;
			sim.time += dt;

			// Autonomous Scenario Evolution Timer (paused while user is drawing or flying a custom path)
			if (!reducedMotion) {
				if (
					sim.time >= sim.holdSceneUntil &&
					!sim.isDrawing &&
					sim.drawnPath.length === 0
				) {
					sim.sceneAge += dt;
				}
				const prog = clamp(sim.sceneAge / SCENARIO_DURATION_S, 0, 1);
				if (progressBarRef.current) {
					progressBarRef.current.style.transform = `scaleX(${prog.toFixed(4)})`;
				}
				if (sim.sceneAge >= SCENARIO_DURATION_S) {
					advanceScenario();
				}
			}

			// 1. Smoothly morph 3D landform vertices
			const morphRate = sim.gridSeeded ? Math.min(1, dt * 4.2) : 1;
			for (let i = 0; i < NU; i++) {
				const u = lerp(-1, 1, i / (NU - 1));
				for (let j = 0; j < NV; j++) {
					const v = lerp(-1, 1, j / (NV - 1));
					const idx = i * NV + j;
					const targetH = baseLandform(curTerrain, u, v);
					sim.baseGrid[idx] = sim.gridSeeded
						? lerp(sim.baseGrid[idx], targetH, morphRate)
						: targetH;
				}
			}
			sim.gridSeeded = true;

			// Ripples & Raindrop splashes
			if (sim.ripples.length > 0) {
				sim.ripples = sim.ripples.filter(
					(r) => sim.time - r.bornAt < (r.small ? 1.8 : 4.5),
				);
			}
			if ((flags.rain || flags.storm) && sim.time >= sim.nextRainSplash) {
				sim.nextRainSplash = sim.time + (flags.storm ? 0.16 : 0.28);
				sim.ripples.push({
					u: (Math.random() - 0.5) * 1.65,
					v: (Math.random() - 0.5) * 1.65,
					bornAt: sim.time,
					amp: curTerrain === "sea" ? 0.052 : 0.032,
					small: true,
				});
				if (sim.ripples.length > 16) sim.ripples.shift();
			}

			// Periodic architectural lightning fork during Storms
			if (flags.storm && sim.time >= sim.nextLightningAt) {
				sim.nextLightningAt = sim.time + 2.4 + Math.random() * 2.8;
				const startX = width * (0.28 + Math.random() * 0.48);
				const boltPts: { x: number; y: number }[] = [{ x: startX, y: 12 }];
				let bx = startX;
				let by = 12;
				for (let s = 1; s <= 7; s++) {
					bx += (Math.random() - 0.45) * 34;
					by += (height * 0.48) / 7;
					boltPts.push({ x: bx, y: by });
				}
				sim.lightning = { points: boltPts, bornAt: sim.time };
				sim.vz -= 0.14;
			}

			// 2. Waypoint Target Selection: Drawn Path -> Manual Click -> Autonomous Patrol
			if (sim.drawnPath.length > 0) {
				const wp = sim.drawnPath[0];
				sim.tu = wp.u;
				sim.tv = wp.v;
				if (
					Math.hypot(sim.u - wp.u, sim.v - wp.v) < 0.11 &&
					(!sim.isDrawing || sim.drawnPath.length > 1)
				) {
					sim.drawnPath.shift();
					if (sim.drawnPath.length === 0) {
						sim.manualUntil = sim.time + 1.8;
					}
				}
			} else if (sim.time > sim.manualUntil) {
				if (flags.counterUav) {
					sim.tu = -0.36 + Math.sin(sim.time * 0.4) * 0.32;
					sim.tv = 0.2 + Math.cos(sim.time * 0.56) * 0.34;
				} else if (curTerrain === "farm" && flags.rtk) {
					const sweep = (sim.time * 0.26) % 2;
					const lane = Math.floor((sim.time * 0.26) / 2) % 3;
					sim.tu = (sweep <= 1 ? sweep * 2 - 1 : (2 - sweep) * 2 - 1) * 0.56;
					sim.tv = -0.36 + lane * 0.36;
				} else {
					const spd = flags.coldSag ? 0.28 : 0.4;
					sim.tu = Math.sin(sim.time * spd) * 0.5;
					sim.tv = Math.sin(sim.time * spd * 2) * 0.28;
				}
			}

			// Counter-UAS Geo-Fence Repulsion
			sim.geofenceFlash = Math.max(0, sim.geofenceFlash - dt * 1.8);
			if (flags.counterUav) {
				const duT = sim.tu - DOME_U;
				const dvT = sim.tv - DOME_V;
				const safeR = DOME_R + 0.1;
				if (Math.hypot(duT, dvT) < safeR) {
					const ang = Math.atan2(dvT || 0.01, duT || -0.01);
					sim.tu = clamp(DOME_U + Math.cos(ang) * safeR, -0.82, 0.82);
					sim.tv = clamp(DOME_V + Math.sin(ang) * safeR, -0.82, 0.82);
					sim.geofenceFlash = 1;
				}
				const duC = sim.u - DOME_U;
				const dvC = sim.v - DOME_V;
				if (Math.hypot(duC, dvC) < DOME_R + 0.05) {
					const ang = Math.atan2(dvC || 0.01, duC || -0.01);
					sim.vu += Math.cos(ang) * 3.0 * dt;
					sim.vv += Math.sin(ang) * 3.0 * dt;
					sim.geofenceFlash = 1;
				}
			}

			// Ground AGV rover motion during Air-Ground Swarm scenes
			if (flags.swarm) {
				sim.roverU = lerp(
					sim.roverU,
					clamp(sim.u * 0.72 - 0.18, -0.72, 0.72),
					dt * 0.75,
				);
				sim.roverV = lerp(
					sim.roverV,
					clamp(sim.v * 0.72 + 0.22, -0.72, 0.72),
					dt * 0.75,
				);
			}

			// 3. Coupled External Disturbances & Closed-Loop Dynamics
			const groundTarget = sampleSurface(
				sim.tu,
				sim.tv,
				curTerrain,
				sim.time,
				sim.ripples,
				flags.storm,
			);
			const groundCraft = sampleSurface(
				sim.u,
				sim.v,
				curTerrain,
				sim.time,
				sim.ripples,
				flags.storm,
			);
			const altEff = flags.coldSag ? sc.altitudeNorm * 0.65 : sc.altitudeNorm;
			const targetZ =
				Math.max(groundTarget, groundCraft) + 0.14 + altEff * 0.46;

			const gust = flags.wind
				? (flags.storm ? 1.35 : 0.95) +
					0.65 * Math.sin(sim.time * 1.6) +
					0.5 * Math.sin(sim.time * 4.1)
				: 0;
			let forceU = flags.wind ? gust * 0.52 : 0;
			let forceV = flags.wind
				? -gust * 0.32 + 0.22 * Math.cos(sim.time * 3.1)
				: 0;
			let forceZ = flags.wind ? 0.18 * Math.sin(sim.time * 4.5) : 0;

			if (flags.rain) forceZ -= 0.14;
			if (flags.thermal || curTerrain === "gobi") {
				const thermalBoost = Math.max(
					0,
					Math.sin(sim.time * 1.25 + sim.u * 3.4 - sim.v * 2.5),
				);
				forceZ += thermalBoost * 0.38;
				forceU += 0.15 * thermalBoost;
			}
			if (curTerrain === "arctic") {
				forceU += 0.14 * Math.sin(sim.time * 0.9);
				forceV += 0.12 * Math.cos(sim.time * 0.8);
			}
			if (curTerrain === "sea") {
				forceZ += 0.12 * Math.sin(sim.time * 2.7 + sim.u * 3);
			}
			if (curTerrain === "alpine") {
				forceZ += groundCraft * 0.42 * Math.sin(sim.time * 1.5);
			}

			sim.spoofPhase += dt * 1.1;
			const noiseAmp = flags.spoof ? 0.055 : flags.storm ? 0.028 : 0;
			if (noiseAmp > 0) {
				sim.jitterU =
					(Math.sin(sim.time * 18.5) * 0.5 + (Math.random() - 0.5)) * noiseAmp;
				sim.jitterV =
					(Math.cos(sim.time * 16.1) * 0.5 + (Math.random() - 0.5)) * noiseAmp;
			} else {
				sim.jitterU *= 0.85;
				sim.jitterV *= 0.85;
			}

			const clkNorm = clamp((clk - 12) / (240 - 12), 0, 1);
			const auth = flags.coldSag ? 0.72 : 1;
			const wn = (2.3 + clkNorm * 2.0) * Math.sqrt(auth);

			const ctrlAu =
				wn * wn * (sim.tu - (sim.u + sim.jitterU)) - 2 * zeta * wn * sim.vu;
			const ctrlAv =
				wn * wn * (sim.tv - (sim.v + sim.jitterV)) - 2 * zeta * wn * sim.vv;
			const wnZ = wn * 1.12;
			const ctrlAz =
				wnZ * wnZ * (targetZ - sim.z) - 2 * zeta * wnZ * sim.vz;

			sim.vu += (ctrlAu + forceU) * dt;
			sim.vv += (ctrlAv + forceV) * dt;
			sim.vz += (ctrlAz + forceZ) * dt;

			sim.u = clamp(sim.u + sim.vu * dt, -0.9, 0.9);
			sim.v = clamp(sim.v + sim.vv * dt, -0.9, 0.9);
			sim.z = Math.max(groundCraft + 0.085, sim.z + sim.vz * dt);

			// 4. Counter-UAS Rogue Drone Choreography
			const rg = sim.rogue;
			if (!flags.counterUav) {
				rg.opacity = Math.max(0, rg.opacity - dt * 3);
			} else if (rg.state === "cooldown") {
				rg.timer -= dt;
				rg.opacity = Math.max(0, rg.opacity - dt * 2.5);
				if (rg.timer <= 0) {
					const side = Math.random() > 0.5 ? 1 : -1;
					rg.u = side > 0 ? 0.94 : -0.9;
					rg.v = side > 0 ? 0.5 : -0.78;
					rg.z = 0.46;
					rg.state = "approach";
					rg.timer = 0;
				}
			} else if (rg.state === "approach") {
				rg.opacity = Math.min(1, rg.opacity + dt * 2.6);
				const du = DOME_U - rg.u;
				const dv = DOME_V - rg.v;
				const dist = Math.hypot(du, dv) || 0.001;
				rg.u += (du / dist) * 0.29 * dt;
				rg.v += (dv / dist) * 0.29 * dt;
				rg.z = 0.44 + Math.sin(sim.time * 3.4) * 0.025;
				if (dist < DOME_R + 0.16) {
					rg.state = "intercepted";
					rg.timer = 3.0;
					sim.ripples.push({
						u: DOME_U,
						v: DOME_V,
						bornAt: sim.time,
						amp: 0.085,
					});
				}
			} else if (rg.state === "intercepted") {
				rg.timer -= dt;
				const du = rg.u - DOME_U;
				const dv = rg.v - DOME_V;
				const dist = Math.hypot(du, dv) || 0.001;
				const gR = sampleSurface(
					rg.u,
					rg.v,
					curTerrain,
					sim.time,
					sim.ripples,
					flags.storm,
				);
				rg.u += (du / dist) * 0.11 * dt + (Math.random() - 0.5) * 0.016;
				rg.v += (dv / dist) * 0.11 * dt + (Math.random() - 0.5) * 0.016;
				rg.z = Math.max(gR + 0.05, rg.z - 0.125 * dt);
				if (rg.timer <= 0.65) rg.opacity = Math.max(0, rg.timer / 0.65);
				if (rg.timer <= 0) {
					rg.state = "cooldown";
					rg.timer = 2.0;
				}
			}

			// 5. Embedded Discrete Clock Quantizer
			const visualHz = 3.0 + Math.pow(clkNorm, 1.35) * 44;
			sim.clkAcc += dt * visualHz;
			let ticked = false;
			if (sim.clkAcc >= 1) {
				sim.clkAcc -= Math.floor(sim.clkAcc);
				ticked = true;
				const lightningSpike =
					sim.lightning && sim.time - sim.lightning.bornAt < 0.2 ? 0.65 : 0;
				sim.heldSignal = clamp(
					(sim.z - targetZ) * 4.4 +
						(sim.tu - sim.u) * 0.9 +
						(flags.spoof ? (Math.random() - 0.5) * 0.4 : 0) +
						(flags.wind ? gust * 0.12 : 0) +
						lightningSpike,
					-1,
					1,
				);
				sim.trail.push({ u: sim.u, v: sim.v, z: sim.z, clockEdge: true });
				if (sim.trail.length > 96) sim.trail.shift();
			} else if (sim.trail.length === 0 || clkNorm > 0.36) {
				const last = sim.trail[sim.trail.length - 1];
				if (!last || Math.hypot(sim.u - last.u, sim.v - last.v) > 0.018) {
					sim.trail.push({ u: sim.u, v: sim.v, z: sim.z, clockEdge: false });
					if (sim.trail.length > 96) sim.trail.shift();
				}
			}

			sim.scopeBuf.shift();
			sim.scopeBuf.push(sim.heldSignal);
			sim.clkTickBuf.shift();
			sim.clkTickBuf.push(ticked ? 1 : 0);

			// Isometric projection (balanced lower-left to keep upper-left insight & upper-right conditions clear)
			const scale = Math.min(width * 0.34, height * 0.55);
			const cx = width * 0.47;
			const cy = height * 0.675;
			sim.geo = { cx, cy, scale, w: width, h: height };

			const project = (u: number, v: number, z: number) => ({
				x: cx + (u - v) * scale * 0.68,
				y: cy + (u + v) * scale * 0.31 - z * scale * 0.58,
			});

			// ── RENDER SERENE MUSEUM-GRADE KINETIC CANVAS ──
			ctx.clearRect(0, 0, width, height);
			ctx.fillStyle = "#F4F3EF";
			ctx.fillRect(0, 0, width, height);

			// Location-specific atmospheric washes
			if (curTerrain === "arctic") {
				ctx.save();
				for (let band = 0; band < 3; band++) {
					ctx.strokeStyle = `rgba(182, 154, 226, ${(0.22 - band * 0.05).toFixed(3)})`;
					ctx.lineWidth = 22 - band * 5;
					ctx.lineCap = "round";
					ctx.beginPath();
					for (let s = 0; s <= 24; s++) {
						const frac = s / 24;
						const ax = width * (0.14 + frac * 0.72);
						const ay =
							height * (0.16 + band * 0.05) +
							Math.sin(frac * 5.2 + sim.time * 0.75 + band * 1.4) * 18;
						if (s === 0) ctx.moveTo(ax, ay);
						else ctx.lineTo(ax, ay);
					}
					ctx.stroke();
				}
				ctx.restore();
			} else if (curTerrain === "gobi") {
				const wash = ctx.createLinearGradient(0, height * 0.36, 0, height);
				wash.addColorStop(0, "rgba(222, 208, 184, 0)");
				wash.addColorStop(1, "rgba(222, 208, 184, 0.28)");
				ctx.fillStyle = wash;
				ctx.fillRect(0, height * 0.36, width, height * 0.64);
			} else if (curTerrain === "sea") {
				const wash = ctx.createLinearGradient(0, height * 0.44, 0, height);
				wash.addColorStop(0, "rgba(206, 194, 228, 0)");
				wash.addColorStop(1, "rgba(206, 194, 228, 0.16)");
				ctx.fillStyle = wash;
				ctx.fillRect(0, height * 0.44, width, height * 0.56);
			}

			const lightningAge = sim.lightning
				? sim.time - sim.lightning.bornAt
				: 99;
			if (lightningAge < 0.26) {
				ctx.fillStyle = `rgba(213, 199, 234, ${((1 - lightningAge / 0.26) * 0.18).toFixed(3)})`;
				ctx.fillRect(0, 0, width, height);
			}

			// Whisper-quiet corner hairlines
			ctx.strokeStyle = "rgba(30, 30, 30, 0.15)";
			ctx.lineWidth = 1;
			const m = 18;
			const k = 9;
			ctx.beginPath();
			ctx.moveTo(m, m + k);
			ctx.lineTo(m, m);
			ctx.lineTo(m + k, m);
			ctx.moveTo(width - m - k, m);
			ctx.lineTo(width - m, m);
			ctx.lineTo(width - m, m + k);
			ctx.moveTo(m, height - m - k);
			ctx.lineTo(m, height - m);
			ctx.lineTo(m + k, height - m);
			ctx.moveTo(width - m - k, height - m);
			ctx.lineTo(width - m, height - m);
			ctx.lineTo(width - m, height - m - k);
			ctx.stroke();

			const craft = project(sim.u, sim.v, sim.z);
			const ground = project(sim.u, sim.v, groundCraft);

			// Overhead GNSS Satellite Arc when RTK is active
			if (flags.rtk) {
				ctx.save();
				ctx.strokeStyle = "rgba(30, 30, 30, 0.14)";
				ctx.lineWidth = 1;
				ctx.setLineDash([3, 5]);
				ctx.beginPath();
				ctx.ellipse(
					width * 0.54,
					height * 0.44,
					width * 0.36,
					height * 0.35,
					-0.08,
					Math.PI * 1.08,
					Math.PI * 1.84,
				);
				ctx.stroke();
				ctx.setLineDash([]);

				for (let s = 0; s < 3; s++) {
					const ang =
						Math.PI * (1.2 + s * 0.24) +
						Math.sin(sim.time * 0.22 + s * 1.7) * 0.08;
					const sx = width * 0.54 + Math.cos(ang) * width * 0.36;
					const sy = height * 0.44 + Math.sin(ang) * height * 0.35;

					ctx.strokeStyle = "rgba(155, 130, 202, 0.34)";
					ctx.lineWidth = 0.85;
					ctx.setLineDash([2, 4]);
					ctx.beginPath();
					ctx.moveTo(sx, sy);
					ctx.lineTo(craft.x, craft.y);
					ctx.stroke();
					ctx.setLineDash([]);

					ctx.fillStyle = "#1E1E1E";
					ctx.fillRect(sx - 7, sy - 1.5, 4, 3);
					ctx.fillRect(sx + 3, sy - 1.5, 4, 3);
					ctx.fillStyle = "#D5C7EA";
					ctx.strokeStyle = "#1E1E1E";
					ctx.lineWidth = 0.9;
					ctx.beginPath();
					ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
					ctx.fill();
					ctx.stroke();
				}
				ctx.restore();
			}

			// Alpine minimalist drifting ridge clouds
			if (curTerrain === "alpine") {
				ctx.save();
				for (let cl = 0; cl < 3; cl++) {
					const cxCl =
						((sim.time * (18 + cl * 7) + cl * 310) % (width + 240)) - 120;
					const cyCl = height * (0.28 + cl * 0.06);
					const clGrad = ctx.createLinearGradient(
						cxCl - 70,
						cyCl,
						cxCl + 70,
						cyCl,
					);
					clGrad.addColorStop(0, "rgba(225, 221, 211, 0)");
					clGrad.addColorStop(0.5, "rgba(225, 221, 211, 0.65)");
					clGrad.addColorStop(1, "rgba(225, 221, 211, 0)");
					ctx.strokeStyle = clGrad;
					ctx.lineWidth = 7 - cl * 1.5;
					ctx.lineCap = "round";
					ctx.beginPath();
					ctx.moveTo(cxCl - 70, cyCl);
					ctx.lineTo(cxCl + 70, cyCl);
					ctx.stroke();
				}
				ctx.restore();
			}

			// Precompute 3D terrain mesh
			const pts: { x: number; y: number; z: number; u: number; v: number }[][] =
				[];
			const scanRadius = 0.17 + altEff * 0.34;
			for (let i = 0; i < NU; i++) {
				const row: { x: number; y: number; z: number; u: number; v: number }[] =
					[];
				const u = lerp(-1, 1, i / (NU - 1));
				for (let j = 0; j < NV; j++) {
					const v = lerp(-1, 1, j / (NV - 1));
					const z =
						sim.baseGrid[i * NV + j] +
						dynamicWaveOffset(
							curTerrain,
							u,
							v,
							sim.time,
							sim.ripples,
							flags.storm,
						);
					const p = project(u, v, z);
					row.push({ x: p.x, y: p.y, z, u, v });
				}
				pts.push(row);
			}

			// Base slab plinth shadow
			const p00 = project(-1, -1, -0.045);
			const p10 = project(1, -1, -0.045);
			const p11 = project(1, 1, -0.045);
			const p01 = project(-1, 1, -0.045);
			ctx.fillStyle =
				curTerrain === "sea"
					? "rgba(206, 194, 228, 0.22)"
					: "rgba(225, 221, 211, 0.38)";
			ctx.beginPath();
			ctx.moveTo(p00.x, p00.y);
			ctx.lineTo(p10.x, p10.y);
			ctx.lineTo(p11.x, p11.y);
			ctx.lineTo(p01.x, p01.y);
			ctx.closePath();
			ctx.fill();

			// Terrain cell fills
			const opticalClarity = flags.rain ? 0.72 : 1;
			for (let i = 0; i < NU - 1; i++) {
				for (let j = 0; j < NV - 1; j++) {
					const a = pts[i][j];
					const b = pts[i + 1][j];
					const c = pts[i + 1][j + 1];
					const d = pts[i][j + 1];
					const avgZ = (a.z + b.z + c.z + d.z) * 0.25;
					const avgU = (a.u + c.u) * 0.5;
					const avgV = (a.v + c.v) * 0.5;
					const inScan = Math.max(
						0,
						1 - Math.hypot(avgU - sim.u, avgV - sim.v) / scanRadius,
					);

					let fillRgba: string | null = null;
					if (curTerrain === "urban" && avgZ > 0.07) {
						fillRgba =
							inScan > 0.06
								? `rgba(213, 199, 234, ${clamp(0.45 + inScan * 0.3, 0, 0.75).toFixed(3)})`
								: "rgba(225, 221, 211, 0.55)";
					} else if (curTerrain === "sea") {
						const alpha = clamp(
							0.08 +
								Math.max(0, avgZ - 0.025) * 4.5 +
								inScan * 0.34 * opticalClarity,
							0,
							0.5,
						);
						fillRgba = `rgba(206, 194, 228, ${alpha.toFixed(3)})`;
					} else if (curTerrain === "farm") {
						const band = Math.floor(avgZ * 28) % 2;
						if (inScan > 0.03) {
							fillRgba = `rgba(196, 176, 228, ${clamp(0.28 + inScan * 0.35, 0, 0.6).toFixed(3)})`;
						} else if (band === 1 && avgZ > 0.02) {
							fillRgba = "rgba(213, 199, 234, 0.28)";
						} else if (avgZ > 0.02) {
							fillRgba = "rgba(225, 221, 211, 0.28)";
						}
					} else if (curTerrain === "gobi") {
						const ridge = Math.max(0, avgZ - 0.06);
						if (inScan > 0.03) {
							fillRgba = `rgba(213, 199, 234, ${(inScan * 0.36 * opticalClarity).toFixed(3)})`;
						} else if (ridge > 0.01) {
							fillRgba = `rgba(216, 202, 178, ${clamp(ridge * 4.0, 0, 0.46).toFixed(3)})`;
						}
					} else if (curTerrain === "arctic") {
						if (avgZ < 0.02) {
							fillRgba = "rgba(30, 30, 30, 0.1)";
						} else if (inScan > 0.02 || avgZ > 0.09) {
							const alpha = clamp(
								(avgZ > 0.09 ? 0.18 : 0) + inScan * 0.36 * opticalClarity,
								0,
								0.5,
							);
							fillRgba = `rgba(213, 199, 234, ${alpha.toFixed(3)})`;
						}
					} else if (inScan > 0.02 || avgZ > 0.09) {
						const alpha = clamp(
							(avgZ > 0.09 ? (avgZ - 0.085) * 2.0 : 0) +
								inScan * 0.36 * opticalClarity,
							0,
							0.48,
						);
						fillRgba = `rgba(213, 199, 234, ${alpha.toFixed(3)})`;
					}

					if (fillRgba) {
						ctx.fillStyle = fillRgba;
						ctx.beginPath();
						ctx.moveTo(a.x, a.y);
						ctx.lineTo(b.x, b.y);
						ctx.lineTo(c.x, c.y);
						ctx.lineTo(d.x, d.y);
						ctx.closePath();
						ctx.fill();
					}
				}
			}

			// Terrain wireframe lines
			ctx.strokeStyle =
				curTerrain === "sea"
					? "rgba(30, 30, 30, 0.12)"
					: curTerrain === "urban"
						? "rgba(30, 30, 30, 0.24)"
						: "rgba(30, 30, 30, 0.16)";
			ctx.lineWidth = 0.8;
			for (let i = 0; i < NU; i++) {
				ctx.beginPath();
				for (let j = 0; j < NV; j++) {
					const p = pts[i][j];
					if (j === 0) ctx.moveTo(p.x, p.y);
					else ctx.lineTo(p.x, p.y);
				}
				ctx.stroke();
			}
			for (let j = 0; j < NV; j++) {
				ctx.beginPath();
				for (let i = 0; i < NU; i++) {
					const p = pts[i][j];
					if (i === 0) ctx.moveTo(p.x, p.y);
					else ctx.lineTo(p.x, p.y);
				}
				ctx.stroke();
			}

			// Front perimeter emphasis
			ctx.strokeStyle = "rgba(30, 30, 30, 0.3)";
			ctx.lineWidth = 1;
			ctx.beginPath();
			for (let i = 0; i < NU; i++) {
				const p = pts[i][NV - 1];
				if (i === 0) ctx.moveTo(p.x, p.y);
				else ctx.lineTo(p.x, p.y);
			}
			for (let j = NV - 1; j >= 0; j--) {
				const p = pts[NU - 1][j];
				ctx.lineTo(p.x, p.y);
			}
			ctx.stroke();

			// Urban rooftop details
			if (curTerrain === "urban") {
				const spireTop = project(0.44, -0.5, 0.29);
				ctx.save();
				ctx.strokeStyle = "rgba(30, 30, 30, 0.55)";
				ctx.lineWidth = 1.1;
				ctx.beginPath();
				ctx.moveTo(spireTop.x, spireTop.y);
				ctx.lineTo(spireTop.x, spireTop.y - 22);
				ctx.stroke();
				ctx.fillStyle = "#D5C7EA";
				ctx.beginPath();
				ctx.arc(spireTop.x, spireTop.y - 23, 2.5, 0, Math.PI * 2);
				ctx.fill();
				ctx.stroke();

				const pad = project(0.36, 0.34, 0.225);
				ctx.strokeStyle = "rgba(30, 30, 30, 0.4)";
				ctx.lineWidth = 0.9;
				ctx.beginPath();
				ctx.ellipse(pad.x, pad.y, 12, 5.5, 0, 0, Math.PI * 2);
				ctx.stroke();
				ctx.restore();
			}

			// Sea surface mirror reflection
			if (curTerrain === "sea") {
				const mirrorY = ground.y + Math.min(48, (ground.y - craft.y) * 0.34);
				ctx.save();
				ctx.translate(ground.x, mirrorY);
				ctx.scale(1, -0.45);
				ctx.globalAlpha = 0.22;
				ctx.strokeStyle = "#1E1E1E";
				ctx.lineWidth = 1.4;
				ctx.beginPath();
				ctx.moveTo(-16, -6);
				ctx.lineTo(16, 6);
				ctx.moveTo(16, -6);
				ctx.lineTo(-16, 6);
				ctx.stroke();
				ctx.fillStyle = "#D5C7EA";
				ctx.beginPath();
				ctx.arc(0, 0, 5, 0, Math.PI * 2);
				ctx.fill();
				ctx.restore();
			}

			// Gobi helical thermal vortices
			if (flags.thermal || curTerrain === "gobi") {
				ctx.save();
				for (let th = 0; th < 3; th++) {
					const tu = -0.36 + th * 0.42;
					const tv = 0.24 - th * 0.24;
					const base = project(
						tu,
						tv,
						sampleSurface(
							tu,
							tv,
							curTerrain,
							sim.time,
							sim.ripples,
							flags.storm,
						),
					);
					ctx.strokeStyle = "rgba(155, 130, 202, 0.34)";
					ctx.lineWidth = 1.1;
					ctx.beginPath();
					for (let s = 0; s <= 28; s++) {
						const frac = s / 28;
						const rHelix = 4 + frac * 11;
						const xx =
							base.x + Math.cos(frac * 10 - sim.time * 3.8 + th * 2) * rHelix;
						const yy = base.y - frac * 94;
						if (s === 0) ctx.moveTo(xx, yy);
						else ctx.lineTo(xx, yy);
					}
					ctx.stroke();
				}
				ctx.restore();
			}

			// Interactive User-Drawn Flight Route (ground shadow + airborne lilac guide curve!)
			if (sim.drawnPath.length >= 2) {
				ctx.save();
				// Ground projection path
				ctx.strokeStyle = "rgba(30, 30, 30, 0.22)";
				ctx.lineWidth = 1;
				ctx.setLineDash([3, 4]);
				ctx.beginPath();
				sim.drawnPath.forEach((wp, idx) => {
					const gz = sampleSurface(
						wp.u,
						wp.v,
						curTerrain,
						sim.time,
						sim.ripples,
						flags.storm,
					);
					const gp = project(wp.u, wp.v, gz + 0.01);
					if (idx === 0) ctx.moveTo(gp.x, gp.y);
					else ctx.lineTo(gp.x, gp.y);
				});
				ctx.stroke();

				// Elevated lilac airborne route curve
				ctx.strokeStyle = "rgba(148, 114, 204, 0.85)";
				ctx.lineWidth = 1.8;
				ctx.setLineDash([5, 4]);
				ctx.beginPath();
				sim.drawnPath.forEach((wp, idx) => {
					const gz = sampleSurface(
						wp.u,
						wp.v,
						curTerrain,
						sim.time,
						sim.ripples,
						flags.storm,
					);
					const ap = project(wp.u, wp.v, gz + 0.14 + altEff * 0.44);
					if (idx === 0) ctx.moveTo(ap.x, ap.y);
					else ctx.lineTo(ap.x, ap.y);
				});
				ctx.stroke();
				ctx.setLineDash([]);

				// Destination beacon on the final drawn waypoint
				const tail = sim.drawnPath[sim.drawnPath.length - 1];
				const tailZ = sampleSurface(
					tail.u,
					tail.v,
					curTerrain,
					sim.time,
					sim.ripples,
					flags.storm,
				);
				const tailAir = project(tail.u, tail.v, tailZ + 0.14 + altEff * 0.44);
				ctx.fillStyle = "#D5C7EA";
				ctx.strokeStyle = "#1E1E1E";
				ctx.lineWidth = 1.1;
				ctx.beginPath();
				ctx.arc(tailAir.x, tailAir.y, 4, 0, Math.PI * 2);
				ctx.fill();
				ctx.stroke();
				ctx.restore();
			}

			// Hover terrain reticle
			if (sim.pointerIn) {
				const ptrZ = sampleSurface(
					sim.pointerU,
					sim.pointerV,
					curTerrain,
					sim.time,
					sim.ripples,
					flags.storm,
				);
				const ptrPt = project(sim.pointerU, sim.pointerV, ptrZ);
				ctx.save();
				ctx.strokeStyle = "rgba(30, 30, 30, 0.28)";
				ctx.lineWidth = 0.9;
				ctx.beginPath();
				ctx.moveTo(ptrPt.x - 6, ptrPt.y);
				ctx.lineTo(ptrPt.x + 6, ptrPt.y);
				ctx.moveTo(ptrPt.x, ptrPt.y - 4);
				ctx.lineTo(ptrPt.x, ptrPt.y + 4);
				ctx.stroke();
				ctx.restore();
			}

			// Expanding click ripples & raindrop splashes
			for (let i = 0; i < sim.ripples.length; i++) {
				const rp = sim.ripples[i];
				const age = sim.time - rp.bornAt;
				const fade = Math.max(0, 1 - age / (rp.small ? 1.55 : 3.4));
				if (fade <= 0.01) continue;

				const r = age * (rp.small ? 0.24 : 0.84);
				ctx.strokeStyle = rp.small
					? `rgba(148, 121, 198, ${(fade * 0.45).toFixed(3)})`
					: `rgba(155, 130, 202, ${(fade * 0.68).toFixed(3)})`;
				ctx.lineWidth = rp.small ? 0.95 : 1.25;
				ctx.beginPath();
				const segs = rp.small ? 20 : 36;
				let started = false;
				for (let s = 0; s <= segs; s++) {
					const ang = (s / segs) * Math.PI * 2;
					const ru = rp.u + Math.cos(ang) * r;
					const rv = rp.v + Math.sin(ang) * r;
					if (Math.abs(ru) > 1.02 || Math.abs(rv) > 1.02) {
						started = false;
						continue;
					}
					const rz =
						sampleSurface(
							ru,
							rv,
							curTerrain,
							sim.time,
							sim.ripples,
							flags.storm,
						) + 0.008;
					const p = project(ru, rv, rz);
					if (!started) {
						ctx.moveTo(p.x, p.y);
						started = true;
					} else {
						ctx.lineTo(p.x, p.y);
					}
				}
				ctx.stroke();
			}

			// Ground AGV Rover + Air-Ground Link
			if (flags.swarm) {
				const rZ = sampleSurface(
					sim.roverU,
					sim.roverV,
					curTerrain,
					sim.time,
					sim.ripples,
					flags.storm,
				);
				const rPos = project(sim.roverU, sim.roverV, rZ);
				ctx.save();
				const lidarP = (sim.time * 0.7) % 1;
				ctx.strokeStyle = `rgba(155, 130, 202, ${((1 - lidarP) * 0.55).toFixed(3)})`;
				ctx.lineWidth = 1;
				ctx.beginPath();
				ctx.ellipse(
					rPos.x,
					rPos.y,
					12 + lidarP * 32,
					5 + lidarP * 14,
					0,
					0,
					Math.PI * 2,
				);
				ctx.stroke();

				ctx.fillStyle = "#F4F3EF";
				ctx.strokeStyle = "#1E1E1E";
				ctx.lineWidth = 1.25;
				ctx.beginPath();
				ctx.moveTo(rPos.x, rPos.y - 9);
				ctx.lineTo(rPos.x + 12, rPos.y - 3);
				ctx.lineTo(rPos.x + 12, rPos.y + 3);
				ctx.lineTo(rPos.x, rPos.y + 8);
				ctx.lineTo(rPos.x - 12, rPos.y + 3);
				ctx.lineTo(rPos.x - 12, rPos.y - 3);
				ctx.closePath();
				ctx.fill();
				ctx.stroke();

				ctx.fillStyle = "#D5C7EA";
				ctx.beginPath();
				ctx.arc(rPos.x, rPos.y - 8, 3.2, 0, Math.PI * 2);
				ctx.fill();
				ctx.stroke();

				ctx.strokeStyle = "rgba(30, 30, 30, 0.34)";
				ctx.lineWidth = 1;
				ctx.setLineDash([3, 4]);
				ctx.beginPath();
				ctx.moveTo(rPos.x, rPos.y - 10);
				ctx.quadraticCurveTo(
					(rPos.x + craft.x) * 0.5,
					Math.min(rPos.y, craft.y) - 24,
					craft.x,
					craft.y + 4,
				);
				ctx.stroke();
				ctx.setLineDash([]);
				ctx.restore();
			}

			// Counter-UAS RF Defense Dome & Rogue Interception
			if (flags.counterUav) {
				const domeZ = sampleSurface(
					DOME_U,
					DOME_V,
					curTerrain,
					sim.time,
					sim.ripples,
					flags.storm,
				);
				const domeCenter = project(DOME_U, DOME_V, domeZ);
				const domeRx = DOME_R * scale * 0.68;
				const domeRy = DOME_R * scale * 0.31;
				const domeH = DOME_R * scale * 0.62;
				const alertOn =
					sim.geofenceFlash > 0.15 || rg.state === "intercepted";

				ctx.save();
				const domeGrad = ctx.createRadialGradient(
					domeCenter.x,
					domeCenter.y - domeH * 0.35,
					6,
					domeCenter.x,
					domeCenter.y,
					domeRx,
				);
				domeGrad.addColorStop(
					0,
					alertOn ? "rgba(182, 146, 228, 0.3)" : "rgba(213, 199, 234, 0.18)",
				);
				domeGrad.addColorStop(1, "rgba(213, 199, 234, 0.03)");
				ctx.fillStyle = domeGrad;
				ctx.beginPath();
				ctx.ellipse(
					domeCenter.x,
					domeCenter.y,
					domeRx,
					domeH,
					0,
					Math.PI,
					0,
					false,
				);
				ctx.ellipse(
					domeCenter.x,
					domeCenter.y,
					domeRx,
					domeRy,
					0,
					0,
					Math.PI,
					false,
				);
				ctx.closePath();
				ctx.fill();

				ctx.strokeStyle = alertOn
					? "rgba(30, 30, 30, 0.62)"
					: "rgba(30, 30, 30, 0.34)";
				ctx.lineWidth = alertOn ? 1.25 : 0.95;
				ctx.setLineDash([4, 4]);
				ctx.beginPath();
				ctx.ellipse(
					domeCenter.x,
					domeCenter.y,
					domeRx,
					domeRy,
					0,
					0,
					Math.PI * 2,
				);
				ctx.stroke();

				ctx.setLineDash([]);
				ctx.strokeStyle = alertOn
					? "rgba(148, 114, 204, 0.72)"
					: "rgba(30, 30, 30, 0.24)";
				ctx.beginPath();
				ctx.ellipse(
					domeCenter.x,
					domeCenter.y,
					domeRx,
					domeH,
					0,
					Math.PI,
					0,
					false,
				);
				ctx.stroke();

				const sweepAng = sim.time * 1.9;
				ctx.strokeStyle = "rgba(148, 114, 204, 0.55)";
				ctx.lineWidth = 1.2;
				ctx.beginPath();
				ctx.moveTo(domeCenter.x, domeCenter.y);
				ctx.lineTo(
					domeCenter.x + Math.cos(sweepAng) * domeRx,
					domeCenter.y + Math.sin(sweepAng) * domeRy,
				);
				ctx.stroke();

				const emitterTopY = domeCenter.y - 16;
				ctx.strokeStyle = "#1E1E1E";
				ctx.lineWidth = 1.4;
				ctx.beginPath();
				ctx.moveTo(domeCenter.x, domeCenter.y);
				ctx.lineTo(domeCenter.x, emitterTopY);
				ctx.stroke();
				ctx.fillStyle = alertOn ? "#1E1E1E" : "#D5C7EA";
				ctx.beginPath();
				ctx.arc(domeCenter.x, emitterTopY, 3.2, 0, Math.PI * 2);
				ctx.fill();
				ctx.stroke();

				ctx.fillStyle = "rgba(30, 30, 30, 0.65)";
				ctx.font = '700 8px "Geist Mono", ui-monospace, monospace';
				ctx.textAlign = "center";
				ctx.fillText(
					localeRef.current === "zh"
						? alertOn
							? "射频拦截中"
							: "禁飞防御区"
						: alertOn
							? "RF DENIAL · ACTIVE"
							: "NO-FLY ZONE",
					domeCenter.x,
					domeCenter.y + domeRy + 13,
				);

				if (sim.geofenceFlash > 0.1) {
					ctx.strokeStyle = `rgba(30, 30, 30, ${(sim.geofenceFlash * 0.72).toFixed(3)})`;
					ctx.lineWidth = 1.15;
					ctx.setLineDash([3, 3]);
					ctx.beginPath();
					ctx.moveTo(domeCenter.x, emitterTopY);
					ctx.lineTo(craft.x, craft.y);
					ctx.stroke();
					ctx.setLineDash([]);
				}

				if (rg.opacity > 0.02) {
					const rgPos = project(rg.u, rg.v, rg.z);
					ctx.globalAlpha = rg.opacity;
					if (rg.state === "intercepted") {
						const ang = Math.atan2(
							rgPos.y - emitterTopY,
							rgPos.x - domeCenter.x,
						);
						const len = Math.hypot(
							rgPos.x - domeCenter.x,
							rgPos.y - emitterTopY,
						);
						ctx.fillStyle = "rgba(182, 146, 228, 0.3)";
						ctx.beginPath();
						ctx.moveTo(domeCenter.x, emitterTopY);
						ctx.lineTo(
							domeCenter.x + Math.cos(ang - 0.15) * len,
							emitterTopY + Math.sin(ang - 0.15) * len,
						);
						ctx.lineTo(
							domeCenter.x + Math.cos(ang + 0.15) * len,
							emitterTopY + Math.sin(ang + 0.15) * len,
						);
						ctx.closePath();
						ctx.fill();

						ctx.strokeStyle = "rgba(30, 30, 30, 0.72)";
						ctx.lineWidth = 1;
						ctx.setLineDash([2, 3]);
						ctx.beginPath();
						ctx.moveTo(domeCenter.x, emitterTopY);
						ctx.lineTo(rgPos.x, rgPos.y);
						ctx.stroke();
						ctx.setLineDash([]);
					}

					ctx.strokeStyle = "#1E1E1E";
					ctx.lineWidth = 1.3;
					ctx.beginPath();
					ctx.moveTo(rgPos.x - 10, rgPos.y - 4);
					ctx.lineTo(rgPos.x + 10, rgPos.y + 4);
					ctx.moveTo(rgPos.x + 10, rgPos.y - 4);
					ctx.lineTo(rgPos.x - 10, rgPos.y + 4);
					ctx.stroke();
					ctx.fillStyle = "#1E1E1E";
					ctx.beginPath();
					ctx.arc(rgPos.x, rgPos.y, 2.8, 0, Math.PI * 2);
					ctx.fill();

					if (rg.state === "intercepted") {
						ctx.strokeStyle = "rgba(30, 30, 30, 0.8)";
						ctx.lineWidth = 1;
						ctx.strokeRect(rgPos.x - 14, rgPos.y - 10, 28, 20);
						ctx.fillStyle = "#1E1E1E";
						ctx.font = '700 7.5px "Geist Mono", ui-monospace, monospace';
						ctx.textAlign = "left";
						ctx.fillText(
							localeRef.current === "zh" ? "已拦截" : "INTERCEPTED",
							rgPos.x + 18,
							rgPos.y + 3,
						);
					}
				}
				ctx.restore();
			}

			// Quiet manual click waypoint ring
			if (sim.time < sim.manualUntil && sim.drawnPath.length === 0) {
				const wpZ = sampleSurface(
					sim.tu,
					sim.tv,
					curTerrain,
					sim.time,
					sim.ripples,
					flags.storm,
				);
				const wp = project(sim.tu, sim.tv, wpZ);
				ctx.strokeStyle = "rgba(30, 30, 30, 0.52)";
				ctx.lineWidth = 1;
				ctx.beginPath();
				ctx.ellipse(wp.x, wp.y, 11, 5, 0, 0, Math.PI * 2);
				ctx.stroke();
				ctx.fillStyle = "#1E1E1E";
				ctx.beginPath();
				ctx.arc(wp.x, wp.y, 2, 0, Math.PI * 2);
				ctx.fill();
			}

			// Craft light cone & minimalist RTK plumb line
			const coneRx = scanRadius * scale * 0.54;
			const coneRy = coneRx * 0.45;
			ctx.save();
			const coneGrad = ctx.createLinearGradient(
				craft.x,
				craft.y,
				ground.x,
				ground.y,
			);
			coneGrad.addColorStop(
				0,
				`rgba(213, 199, 234, ${(0.3 * opticalClarity).toFixed(3)})`,
			);
			coneGrad.addColorStop(1, "rgba(213, 199, 234, 0.03)");
			ctx.fillStyle = coneGrad;
			ctx.beginPath();
			ctx.moveTo(craft.x, craft.y + 4);
			ctx.lineTo(ground.x - coneRx, ground.y);
			ctx.ellipse(ground.x, ground.y, coneRx, coneRy, 0, Math.PI, 0, true);
			ctx.closePath();
			ctx.fill();

			ctx.strokeStyle = `rgba(155, 130, 202, ${(0.55 * opticalClarity).toFixed(3)})`;
			ctx.lineWidth = 1;
			ctx.setLineDash([3, 4]);
			ctx.beginPath();
			ctx.ellipse(ground.x, ground.y, coneRx, coneRy, 0, 0, Math.PI * 2);
			ctx.stroke();

			ctx.strokeStyle = "rgba(30, 30, 30, 0.42)";
			ctx.setLineDash([2.5, 3.5]);
			ctx.beginPath();
			ctx.moveTo(craft.x, craft.y + 7);
			ctx.lineTo(ground.x, ground.y);
			ctx.stroke();
			ctx.setLineDash([]);

			ctx.fillStyle = "#1E1E1E";
			ctx.beginPath();
			ctx.arc(ground.x, ground.y, 2.5, 0, Math.PI * 2);
			ctx.fill();
			ctx.restore();

			// GNSS Spoofing Phantom Ghost
			if (flags.spoof) {
				const ghostPos = project(
					sim.u + Math.cos(sim.spoofPhase) * 0.24,
					sim.v + Math.sin(sim.spoofPhase * 1.3) * 0.18,
					sim.z + 0.04,
				);
				ctx.save();
				ctx.strokeStyle = "rgba(30, 30, 30, 0.35)";
				ctx.lineWidth = 1;
				ctx.setLineDash([3, 3]);
				ctx.beginPath();
				ctx.moveTo(craft.x, craft.y);
				ctx.lineTo(ghostPos.x, ghostPos.y);
				ctx.stroke();
				ctx.beginPath();
				ctx.arc(ghostPos.x, ghostPos.y, 11, 0, Math.PI * 2);
				ctx.stroke();
				ctx.setLineDash([]);
				ctx.fillStyle = "rgba(30, 30, 30, 0.55)";
				ctx.font = '700 7.5px "Geist Mono", ui-monospace, monospace';
				ctx.fillText(
					localeRef.current === "zh" ? "伪定位" : "SPOOFED",
					ghostPos.x + 14,
					ghostPos.y + 3,
				);
				ctx.restore();
			}

			// Trajectory ribbon + discrete embedded clock beads
			if (sim.trail.length > 2) {
				for (let i = 1; i < sim.trail.length; i++) {
					const p0 = project(
						sim.trail[i - 1].u,
						sim.trail[i - 1].v,
						sim.trail[i - 1].z,
					);
					const p1 = project(
						sim.trail[i].u,
						sim.trail[i].v,
						sim.trail[i].z,
					);
					const frac = i / sim.trail.length;

					ctx.strokeStyle = `rgba(186, 162, 224, ${(frac * 0.52).toFixed(3)})`;
					ctx.lineWidth = 3 * frac;
					ctx.beginPath();
					ctx.moveTo(p0.x, p0.y);
					ctx.lineTo(p1.x, p1.y);
					ctx.stroke();

					ctx.strokeStyle = `rgba(30, 30, 30, ${(frac * 0.72).toFixed(3)})`;
					ctx.lineWidth = 1.2;
					ctx.beginPath();
					ctx.moveTo(p0.x, p0.y);
					ctx.lineTo(p1.x, p1.y);
					ctx.stroke();

					if (sim.trail[i].clockEdge && (flags.lowClock || i % 4 === 0)) {
						ctx.fillStyle = `rgba(30, 30, 30, ${(frac * (flags.lowClock ? 0.92 : 0.45)).toFixed(3)})`;
						ctx.beginPath();
						ctx.arc(p1.x, p1.y, flags.lowClock ? 2.6 : 1.5, 0, Math.PI * 2);
						ctx.fill();
					}
				}
			}

			// Wingmen & Flagship Craft
			const bank =
				clamp(-ctrlAv * 0.11, -0.38, 0.38) * 0.55 +
				clamp(ctrlAu * 0.11, -0.38, 0.38) * 0.25;
			const rotorSpeed = (flags.coldSag ? 10 : 16) + clkNorm * 12;

			if (flags.swarm) {
				const offsets = [
					{ du: -0.24, dv: -0.14, dz: -0.04 },
					{ du: 0.22, dv: 0.18, dz: 0.03 },
				];
				for (let w = 0; w < offsets.length; w++) {
					const off = offsets[w];
					const wPos = project(
						sim.u + off.du + Math.sin(sim.time * 1.4 + w * 2.1) * 0.04,
						sim.v + off.dv + Math.cos(sim.time * 1.2 + w * 2.1) * 0.04,
						sim.z + off.dz,
					);
					ctx.save();
					ctx.strokeStyle = "rgba(155, 130, 202, 0.55)";
					ctx.lineWidth = 0.95;
					ctx.setLineDash([2, 3]);
					ctx.beginPath();
					ctx.moveTo(craft.x, craft.y);
					ctx.lineTo(wPos.x, wPos.y);
					ctx.stroke();
					ctx.setLineDash([]);
					ctx.restore();

					drawMiniCraft(
						wPos.x,
						wPos.y,
						0.66,
						bank * 0.8,
						sim.time * rotorSpeed + w * 2,
						"#E1DDD3",
					);
				}
			}

			if (flags.coldSag) {
				ctx.save();
				const blink = 0.26 + 0.22 * Math.sin(sim.time * 3.8);
				ctx.strokeStyle = `rgba(30, 30, 30, ${blink.toFixed(3)})`;
				ctx.lineWidth = 1;
				ctx.setLineDash([3, 3]);
				ctx.beginPath();
				ctx.arc(craft.x, craft.y, 26, 0, Math.PI * 2);
				ctx.stroke();
				ctx.restore();
			}

			drawMiniCraft(
				craft.x,
				craft.y,
				1,
				bank,
				sim.time * rotorSpeed,
				"#D5C7EA",
			);

			// Ambient Arctic Snow / Gobi Drifting Sand
			if (curTerrain === "arctic" || curTerrain === "gobi") {
				ctx.save();
				const isSnow = curTerrain === "arctic";
				for (let i = 0; i < sim.envMotes.length; i++) {
					const mo = sim.envMotes[i];
					if (isSnow) {
						mo.y += mo.speed * 0.72 * dt;
						mo.x +=
							(Math.sin(sim.time * 1.6 + mo.phase) * 26 +
								(flags.wind ? 140 : 16)) *
							dt;
					} else {
						mo.x += (mo.speed * 2.4 + (flags.wind ? 170 : 0)) * dt;
						mo.y += Math.sin(sim.time * 2 + mo.phase) * 10 * dt;
					}
					if (mo.y > height + 10) mo.y = -8;
					if (mo.x > width + 10) mo.x = -8;
					if (mo.x < -10) mo.x = width + 8;

					ctx.fillStyle = isSnow
						? `rgba(148, 121, 198, ${(mo.alpha * 0.95).toFixed(3)})`
						: `rgba(128, 114, 92, ${(mo.alpha * 0.9).toFixed(3)})`;
					ctx.beginPath();
					ctx.arc(mo.x, mo.y, isSnow ? mo.len : mo.len * 0.75, 0, Math.PI * 2);
					ctx.fill();
				}
				ctx.restore();
			}

			// Wind Streamlines
			if (flags.wind) {
				ctx.save();
				for (let i = 0; i < sim.windStreaks.length; i++) {
					const st = sim.windStreaks[i];
					st.x += st.speed * dt * (0.9 + gust * 0.35);
					st.y += Math.sin(sim.time * 2.3 + st.phase) * 15 * dt;
					if (st.x - st.len > width) {
						st.x = -20 - Math.random() * 80;
						st.y = 48 + Math.random() * (height - 110);
					}
					const grad = ctx.createLinearGradient(
						st.x - st.len,
						st.y,
						st.x,
						st.y,
					);
					grad.addColorStop(0, "rgba(30, 30, 30, 0)");
					grad.addColorStop(
						0.55,
						i % 3 === 0
							? `rgba(155, 130, 202, ${(st.alpha * 1.45).toFixed(3)})`
							: `rgba(30, 30, 30, ${st.alpha.toFixed(3)})`,
					);
					grad.addColorStop(1, "rgba(30, 30, 30, 0)");
					ctx.strokeStyle = grad;
					ctx.lineWidth = i % 3 === 0 ? 1.35 : 0.95;
					ctx.beginPath();
					ctx.moveTo(st.x - st.len, st.y);
					ctx.quadraticCurveTo(
						st.x - st.len * 0.5,
						st.y - Math.sin(sim.time * 3 + st.phase) * 5,
						st.x,
						st.y - 3,
					);
					ctx.stroke();
				}
				ctx.restore();
			}

			// Rain Streaks
			if (flags.rain || flags.storm) {
				ctx.save();
				const slantX = flags.wind ? 0.36 : 0.12;
				for (let i = 0; i < sim.rainDrops.length; i++) {
					const dr = sim.rainDrops[i];
					dr.y += dr.speed * dt;
					dr.x += dr.speed * slantX * dt;
					if (dr.y > height + 20 || dr.x > width + 60) {
						dr.y = -20 - Math.random() * 80;
						dr.x = Math.random() * (width + 180) - 120;
					}
					ctx.strokeStyle =
						i % 4 === 0
							? `rgba(155, 130, 202, ${(dr.alpha * 1.3).toFixed(3)})`
							: `rgba(30, 30, 30, ${dr.alpha.toFixed(3)})`;
					ctx.lineWidth = 0.95;
					ctx.beginPath();
					ctx.moveTo(dr.x, dr.y);
					ctx.lineTo(dr.x + dr.len * slantX, dr.y + dr.len);
					ctx.stroke();
				}
				ctx.restore();
			}

			// Forked Lightning Bolt
			if (sim.lightning && lightningAge < 0.24) {
				const boltFade = 1 - lightningAge / 0.24;
				ctx.save();
				ctx.strokeStyle = `rgba(148, 114, 204, ${(boltFade * 0.9).toFixed(3)})`;
				ctx.lineWidth = 3.2;
				ctx.beginPath();
				sim.lightning.points.forEach((pt, idx) => {
					if (idx === 0) ctx.moveTo(pt.x, pt.y);
					else ctx.lineTo(pt.x, pt.y);
				});
				ctx.stroke();
				ctx.strokeStyle = `rgba(30, 30, 30, ${(boltFade * 0.85).toFixed(3)})`;
				ctx.lineWidth = 1.1;
				ctx.stroke();
				ctx.restore();
			}

			// Borderless Embedded Signal Wave (Bottom-Left)
			const waveW = Math.min(196, Math.max(120, width * 0.2));
			const waveH = 42;
			const waveX = 28;
			const waveY = height - waveH - 22;
			const midY = waveY + waveH * 0.5;
			const bufLen = sim.scopeBuf.length;

			ctx.save();
			ctx.strokeStyle = "rgba(30, 30, 30, 0.12)";
			ctx.lineWidth = 0.85;
			ctx.beginPath();
			ctx.moveTo(waveX, midY);
			ctx.lineTo(waveX + waveW, midY);
			ctx.stroke();

			ctx.strokeStyle = "rgba(155, 130, 202, 0.68)";
			ctx.lineWidth = 1;
			for (let idx = 0; idx < bufLen; idx++) {
				if (sim.clkTickBuf[idx] > 0) {
					const tx = waveX + (idx / (bufLen - 1)) * waveW;
					ctx.beginPath();
					ctx.moveTo(tx, waveY + waveH);
					ctx.lineTo(tx, waveY + waveH - 5);
					ctx.stroke();
				}
			}

			ctx.strokeStyle = "rgba(30, 30, 30, 0.74)";
			ctx.lineWidth = 1.3;
			ctx.beginPath();
			for (let idx = 0; idx < bufLen; idx++) {
				const sx = waveX + (idx / (bufLen - 1)) * waveW;
				const sy = midY - sim.scopeBuf[idx] * (waveH * 0.42);
				if (idx === 0) ctx.moveTo(sx, sy);
				else ctx.lineTo(sx, sy);
			}
			ctx.stroke();
			ctx.restore();

			rafId = window.requestAnimationFrame(renderFrame);
		};

		rafId = window.requestAnimationFrame(renderFrame);
		return () => {
			window.cancelAnimationFrame(rafId);
			ro.disconnect();
		};
	}, [advanceScenario]);

	const localized = localizeScenario(scenario, locale);

	return (
		<div className="relative overflow-hidden border border-[#1E1E1E]/12 bg-[#F4F3EF] shadow-[0_22px_58px_rgba(30,30,30,0.08)]">
			{/* Pure Button-Free 16:9 Autonomous Living Art Canvas */}
			<div
				ref={wrapRef}
				className="relative aspect-[4/3] w-full select-none overflow-hidden bg-[#F4F3EF] sm:aspect-[16/9]"
			>
				<canvas
					ref={canvasRef}
					onPointerDown={handlePointerDown}
					onPointerMove={handlePointerMove}
					onPointerUp={finishDrawing}
					onPointerCancel={finishDrawing}
					onPointerLeave={handlePointerLeave}
					onDoubleClick={handleDoubleClick}
					className="block h-full w-full cursor-crosshair touch-pan-y"
					aria-label={
						locale === "zh"
							? "自主演化的低空与嵌入式动态艺术装置：单击引导飞行，按住拖动可绘制航线，双击切换随机场景。"
							: "Autonomous kinetic art installation morphing through real-world terrains and flight conditions. Click or drag to draw a flight path, or double-click for a new scenario."
					}
				/>

				{/* Top-Left: Instant At-a-Glance Location + Conditions + Quiet Insight */}
				<div
					key={`head-${scenario.id}-${locale}`}
					className="cssda-fade-glide pointer-events-none absolute left-5 top-5 min-h-[72px] max-w-[26rem] sm:left-8 sm:top-7"
				>
					<p
						className={`flex flex-wrap items-center gap-2 text-[0.58rem] font-extrabold uppercase text-[#1E1E1E]/85 ${
							locale === "zh" ? "tracking-[0.14em]" : "tracking-[0.24em]"
						}`}
					>
						<span
							aria-hidden="true"
							className="inline-block h-1.5 w-3.5 bg-[#D5C7EA]"
						/>
						<span>{localized.terrainLabel}</span>
						<span className="text-[#6E6D68]/50">·</span>
						<span className="text-[#6E6D68]">
							{localized.tags.join(" + ")}
						</span>
					</p>
					<p className="mt-2 text-[0.88rem] font-medium leading-[1.52] tracking-[-0.01em] text-[#1E1E1E] sm:text-[1.02rem]">
						{localized.insight}
					</p>
				</div>

				{/* Right Side: Locked-Width Quiet Read-Only Condition Brief */}
				<aside
					aria-label={
						locale === "zh"
							? "当前模拟工况说明"
							: "Current simulated operating conditions"
					}
					className="pointer-events-none absolute right-6 top-6 hidden w-[236px] border-l border-[#1E1E1E]/14 bg-[#F4F3EF]/76 py-1 pl-3.5 pr-1 backdrop-blur-[2px] md:right-8 md:top-7 md:block"
				>
					<div
						className={`flex items-center justify-between font-mono text-[0.56rem] font-bold uppercase text-[#6E6D68] ${
							locale === "zh" ? "tracking-[0.12em]" : "tracking-[0.18em]"
						}`}
					>
						<span>{locale === "zh" ? "当前工况" : "ACTIVE CONDITIONS"}</span>
						<span>{scenario.clockHz}HZ</span>
					</div>
					<ul
						key={`notes-${scenario.id}-${locale}`}
						className="cssda-fade-glide mt-2.5 space-y-2"
					>
						{localized.notes.map((note) => (
							<li key={note.title} className="leading-[1.45]">
								<p className="text-[0.68rem] font-semibold tracking-[-0.01em] text-[#1E1E1E]">
									{note.title}
								</p>
								<p className="text-[0.64rem] text-[#5C5B56]">{note.detail}</p>
							</li>
						))}
					</ul>
				</aside>

				{/* Bottom-Right: Quiet Click / Drag / Double-Click Gesture Cue */}
				<p
					aria-hidden="true"
					className={`pointer-events-none absolute bottom-5 right-6 whitespace-nowrap text-[0.6rem] font-medium tracking-[0.04em] text-[#6E6D68] transition-opacity duration-700 sm:right-8 ${
						hasInteracted ? "opacity-45" : "opacity-85"
					}`}
				>
					{locale === "zh"
						? "单击或拖绘航线 · 双击切换场景"
						: "Click or drag to fly · Double-click to shift"}
				</p>

				{/* Whisper-Thin Bottom Edge Chapter Progress Hairline */}
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-[#1E1E1E]/8"
				>
					<div
						ref={progressBarRef}
						className="h-full w-full origin-left bg-[#1E1E1E]/40"
						style={{ transform: "scaleX(0)" }}
					/>
				</div>
			</div>

			{/* Compact Read-Only Condition Brief for Mobile Screens */}
			<div className="border-t border-[#1E1E1E]/10 bg-[#F4F3EF] px-5 py-3.5 md:hidden">
				<ul className="space-y-1.5">
					{localized.notes.map((note) => (
						<li
							key={note.title}
							className="text-[0.72rem] leading-[1.45] text-[#5C5B56]"
						>
							<strong className="font-semibold text-[#1E1E1E]">
								{note.title}
							</strong>{" "}
							— {note.detail}
						</li>
					))}
				</ul>
			</div>
		</div>
	);
}
