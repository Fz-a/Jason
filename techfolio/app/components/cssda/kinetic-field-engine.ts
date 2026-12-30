import type { Locale } from "../../lib/i18n";

export type TerrainId = "alpine" | "sea" | "arctic" | "gobi" | "urban" | "farm";

export type ScenarioFlags = {
	wind: boolean;
	rain: boolean;
	storm: boolean;
	counterUav: boolean;
	swarm: boolean;
	spoof: boolean;
	rtk: boolean;
	thermal: boolean;
	coldSag: boolean;
	lowClock: boolean;
};

export type ActiveScenario = {
	id: number;
	terrain: TerrainId;
	tags: string[];
	insight: string;
	flags: ScenarioFlags;
	clockHz: number;
	damping: number;
	altitudeNorm: number;
};

export type ConditionNote = {
	title: string;
	detail: string;
};

export type Ripple = {
	u: number;
	v: number;
	bornAt: number;
	amp: number;
	small?: boolean;
};

export type TrailSample = {
	u: number;
	v: number;
	z: number;
	clockEdge: boolean;
};

export type Particle = {
	x: number;
	y: number;
	len: number;
	speed: number;
	phase: number;
	alpha: number;
};

export type RogueDrone = {
	u: number;
	v: number;
	z: number;
	state: "approach" | "intercepted" | "cooldown";
	timer: number;
	opacity: number;
};

export type LightningBolt = {
	points: { x: number; y: number }[];
	bornAt: number;
};

export type FieldPoint = {
	u: number;
	v: number;
};

export const NU = 19;
export const NV = 13;
export const DOME_U = 0.28;
export const DOME_V = -0.14;
export const DOME_R = 0.34;
export const SCENARIO_DURATION_S = 9.5;

export const ALL_TERRAINS: readonly TerrainId[] = [
	"urban",
	"sea",
	"arctic",
	"farm",
	"gobi",
	"alpine",
];

export const URBAN_BLOCKS: readonly [number, number, number, number, number][] =
	[
		[-0.66, -0.56, 0.32, 0.3, 0.25],
		[-0.16, -0.66, 0.34, 0.28, 0.16],
		[0.44, -0.5, 0.34, 0.34, 0.29],
		[-0.56, 0.26, 0.32, 0.34, 0.19],
		[0.36, 0.34, 0.38, 0.32, 0.22],
		[-0.08, 0.56, 0.26, 0.24, 0.13],
	];

export const TERRAIN_NAMES: Record<Locale, Record<TerrainId, string>> = {
	en: {
		alpine: "ALPINE RIDGE",
		sea: "OPEN SEA",
		arctic: "ARCTIC ICE",
		gobi: "GOBI DESERT",
		urban: "URBAN CANYON",
		farm: "TERRACED FIELD",
	},
	zh: {
		alpine: "高山脊谷",
		sea: "海上波面",
		arctic: "北极冰原",
		gobi: "戈壁沙丘",
		urban: "城市峡谷",
		farm: "梯田农田",
	},
};

const TAG_ZH: Record<string, string> = {
	"COUNTER-UAS": "反黑飞防御",
	"CANYON WIND": "峡谷阵风",
	"GNSS SPOOF": "卫星诱骗",
	"SWARM SYNC": "蜂群协同",
	SQUALL: "海上暴风",
	LIGHTNING: "雷电",
	GALE: "大风",
	"MARITIME SWARM": "海上蜂群",
	CROSSWIND: "强侧风",
	"RTK LOCK": "RTK 锁星",
	"POLAR COLD": "极地低温",
	BLIZZARD: "暴风雪",
	"COMPASS DRIFT": "磁偏航漂移",
	AURORA: "极光",
	"LOW-POWER TICK": "低功耗节拍",
	"AIR–GROUND": "空地协同",
	SANDSTORM: "风沙",
	"THERMAL LIFT": "热上升气流",
	"DISCRETE LOOP": "离散闭环",
	"PERIMETER DEFENSE": "周界反制",
	THERMAL: "热气流",
	RTK: "RTK",
	"RTK SURVEY": "RTK 测绘",
	"AIR–GROUND CO-OP": "空地协同",
	"FIELD BREEZE": "田间微风",
	RAINFALL: "降雨",
	"RIDGE STORM": "山脊雷暴",
	UPDRAFT: "上升气流",
	"RIDGE PATROL": "山脊巡航",
	"RF JAM": "射频干扰",
	"CLOCK QUANTIZE": "时钟量化",
};

const INSIGHT_ZH: Record<string, string> = {
	"Open skies require quiet boundaries — detection and gentle denial keep cities safe.":
		"开放天空需要克制的边界——主动感知与柔性反制守护城市低空。",
	"Between concrete towers, signals echo and lie — onboard vision holds the truth.":
		"楼宇间无线电信号反复折射与欺骗，机载视觉惯性守住真实坐标。",
	"Over storm-tossed water, optics see only mirrors — physics anchors the horizon.":
		"狂风海面让下视光学只见倒影，唯有物理动力学锚定真实地平线。",
	"Above moving swells, air and surface nodes share one continuously negotiated frame.":
		"涌动海面之上，空中编队与水面节点共享同一套动态协同坐标系。",
	"In sub-zero air, chemistry slows and compasses drift — resilience lives in the margins.":
		"极地严寒放慢电化学响应、扰动磁罗盘——真正的鲁棒性藏在安全裕度里。",
	"When polar cold narrows energy, slowing the clock preserves composure.":
		"低温收窄能量边界时，主动放缓采样时钟反而守住了系统的从容。",
	"Above sun-heated dunes, invisible thermals lift the air itself — damping turns gusts into grace.":
		"炙热沙丘升起隐形热气流，恰当的阻尼把紊流阵风化为优雅姿态。",
	"Across vast open desert, radar and centimeter positioning map every invisible boundary.":
		"辽阔戈壁之中，雷达扫描与厘米级定位共同勾勒出无形的空域边界。",
	"From copper traces on a bench to centimeter-locked terraces — hardware serves the land.":
		"从工作台上的铜箔走线到厘米级锁定的梯田航线——硬件最终服务于土地。",
	"Rain blurs lenses and softens soil; patient control keeps precision steady in real weather.":
		"雨水模糊镜头、湿润地表，沉稳的控制闭环让精度在真实天气里依然可靠。",
	"A controller isn't proven in calm lab air — it's proven when a ridge storm pushes back.":
		"控制器的优劣不在安静实验室里证明，而在山脊暴风迎面袭来时见分晓。",
	"High terrain amplifies line-of-sight — sensing, defense, and autonomy share one sky.":
		"高山抬升视距，感知、防御与自主飞行在同一片天空下协同运作。",
	"Slow the clock, and continuous mountain flight reveals its discrete digital heartbeat.":
		"放慢采样时钟，流畅的群山飞行立刻显露出底层离散的数字脉搏。",
};

const TERRAIN_NOTE: Record<Locale, Record<TerrainId, ConditionNote>> = {
	en: {
		urban: {
			title: "Urban Canyon",
			detail: "Auto rooftop clearance between city towers.",
		},
		sea: {
			title: "Open Sea",
			detail: "Rolling waves with mirror reflection below.",
		},
		arctic: {
			title: "Arctic Ice",
			detail: "Polar ice shelves, aurora veil & snowfall.",
		},
		gobi: {
			title: "Gobi Desert",
			detail: "Wind-carved dunes with airborne sand.",
		},
		farm: {
			title: "Terraced Field",
			detail: "Stepped crop contours under aerial survey.",
		},
		alpine: {
			title: "Alpine Ridge",
			detail: "Mountain peaks with drifting slope updrafts.",
		},
	},
	zh: {
		urban: {
			title: "城市峡谷",
			detail: "楼宇群间自动拔高越障与航道穿行。",
		},
		sea: {
			title: "海上波面",
			detail: "海浪持续涌动，下方映出机身倒影。",
		},
		arctic: {
			title: "北极冰原",
			detail: "阶梯冰架、极光带与极地飘雪环境。",
		},
		gobi: {
			title: "戈壁沙丘",
			detail: "风蚀沙脊与横掠风沙颗粒环境。",
		},
		farm: {
			title: "梯田农田",
			detail: "沿阶梯农田等高线执行往复精准测绘。",
		},
		alpine: {
			title: "高山脊谷",
			detail: "高山峰脊与坡面漂浮云雾上升气流。",
		},
	},
};

export const INITIAL_SCENARIO: ActiveScenario = {
	id: 1,
	terrain: "urban",
	tags: ["COUNTER-UAS", "CANYON WIND"],
	insight:
		"Open skies require quiet boundaries — detection and gentle denial keep cities safe.",
	flags: {
		wind: true,
		rain: false,
		storm: false,
		counterUav: true,
		swarm: false,
		spoof: false,
		rtk: false,
		thermal: false,
		coldSag: false,
		lowClock: false,
	},
	clockHz: 112,
	damping: 0.62,
	altitudeNorm: 0.52,
};

export function clamp(v: number, min: number, max: number): number {
	return Math.max(min, Math.min(max, v));
}

export function lerp(a: number, b: number, t: number): number {
	return a + (b - a) * t;
}

export function localizeScenario(sc: ActiveScenario, locale: Locale) {
	return {
		terrainLabel: TERRAIN_NAMES[locale][sc.terrain],
		tags: locale === "zh" ? sc.tags.map((tg) => TAG_ZH[tg] ?? tg) : sc.tags,
		insight:
			locale === "zh" ? (INSIGHT_ZH[sc.insight] ?? sc.insight) : sc.insight,
		notes: getConditionNotes(sc, locale),
	};
}

export function getConditionNotes(
	sc: ActiveScenario,
	locale: Locale,
): ConditionNote[] {
	const notes: ConditionNote[] = [];
	const f = sc.flags;
	const zh = locale === "zh";

	if (f.counterUav) {
		notes.push({
			title: zh ? "反黑飞防御" : "Counter-UAS",
			detail: zh
				? "雷达穹顶锁定黑飞入侵机并定向驱离。"
				: "Radar dome locks & deflects rogue drones.",
		});
	}
	if (f.swarm) {
		notes.push({
			title: zh ? "空地蜂群协同" : "Air–Ground Swarm",
			detail: zh
				? "僚机编队与地面无人车实时共享链路。"
				: "Wingmen & ground rover share live link.",
		});
	}
	if (f.storm) {
		notes.push({
			title: zh ? "暴风雨与雷电" : "Storm & Lightning",
			detail: zh
				? "强阵风、密雨涟漪与闪电瞬时电磁扰动。"
				: "Heavy squalls, rain ripples & EM spikes.",
		});
	} else {
		if (f.wind) {
			notes.push({
				title: zh ? "强侧风阵风" : "Crosswind",
				detail: zh
					? "横向气流推动机身压坡度迎风纠偏。"
					: "Lateral gusts pushing the craft to bank.",
			});
		}
		if (f.rain) {
			notes.push({
				title: zh ? "降雨工况" : "Rainfall",
				detail: zh
					? "雨滴激起地表涟漪并柔化下视光学清晰度。"
					: "Surface splashes & softer optical clarity.",
			});
		}
	}
	if (f.spoof) {
		notes.push({
			title: zh ? "GNSS 卫星诱骗" : "GNSS Spoof",
			detail: zh
				? "伪定位幽灵漂移，机载视觉惯性守住真值。"
				: "Fake ghost drift resisted by onboard lock.",
		});
	}
	if (f.rtk) {
		notes.push({
			title: zh ? "多星 RTK 锁星" : "Satellite RTK",
			detail: zh
				? "轨道导航卫星投射载波射线保持厘米精度。"
				: "Orbiting GNSS rays hold centimeter path.",
		});
	}
	if (f.thermal) {
		notes.push({
			title: zh ? "热上升气流" : "Thermal Lift",
			detail: zh
				? "沙丘升腾螺旋热气柱随机托举机身。"
				: "Rising heat spirals hoisting the airframe.",
		});
	}
	if (f.coldSag) {
		notes.push({
			title: zh ? "极地低温包线" : "Cold Envelope",
			detail: zh
				? "低温电压跌落收窄最大推力与功率裕度。"
				: "Sub-zero sag narrows thrust & power.",
		});
	}
	if (f.lowClock) {
		notes.push({
			title: zh ? "低频时钟采样" : "Low-Rate Clock",
			detail: zh
				? "降低采样节拍，显露底层离散阶梯波形。"
				: "Slower sampling exposes discrete steps.",
		});
	}

	if (notes.length < 2) {
		notes.unshift(TERRAIN_NOTE[locale][sc.terrain]);
	}

	return notes.slice(0, 3);
}

/** Shuffle-bag random scenario generator: guarantees vivid, coherent, non-repeating transitions */
export function generateNextScenario(
	prevId: number,
	bag: TerrainId[],
	lastTerrain?: TerrainId,
): ActiveScenario {
	if (bag.length === 0) {
		const fresh = [...ALL_TERRAINS];
		for (let i = fresh.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[fresh[i], fresh[j]] = [fresh[j], fresh[i]];
		}
		if (lastTerrain && fresh[fresh.length - 1] === lastTerrain) {
			[fresh[0], fresh[fresh.length - 1]] = [
				fresh[fresh.length - 1],
				fresh[0],
			];
		}
		bag.push(...fresh);
	}

	const terrain = bag.pop() ?? "alpine";
	const flags: ScenarioFlags = {
		wind: false,
		rain: false,
		storm: false,
		counterUav: false,
		swarm: false,
		spoof: false,
		rtk: false,
		thermal: false,
		coldSag: false,
		lowClock: false,
	};

	const tags: string[] = [];
	let insight =
		"Discrete pulses become smooth motion — and quiet hardware learns to fly.";
	let clockHz = 96 + Math.round(Math.random() * 80);
	let damping = 0.58 + Math.random() * 0.22;
	let altitudeNorm = 0.42 + Math.random() * 0.34;
	const roll = Math.random();

	if (terrain === "urban") {
		if (roll < 0.58) {
			flags.counterUav = true;
			flags.wind = Math.random() < 0.65;
			tags.push("COUNTER-UAS");
			if (flags.wind) tags.push("CANYON WIND");
			insight =
				"Open skies require quiet boundaries — detection and gentle denial keep cities safe.";
		} else {
			flags.spoof = true;
			flags.swarm = Math.random() < 0.5;
			tags.push("GNSS SPOOF");
			if (flags.swarm) tags.push("SWARM SYNC");
			insight =
				"Between concrete towers, signals echo and lie — onboard vision holds the truth.";
		}
	} else if (terrain === "sea") {
		if (roll < 0.55) {
			flags.storm = true;
			flags.rain = true;
			flags.wind = true;
			damping = 0.34 + Math.random() * 0.22;
			tags.push("SQUALL", "LIGHTNING", "GALE");
			insight =
				"Over storm-tossed water, optics see only mirrors — physics anchors the horizon.";
		} else {
			flags.swarm = true;
			flags.wind = true;
			flags.rtk = Math.random() < 0.6;
			tags.push("MARITIME SWARM", "CROSSWIND");
			if (flags.rtk) tags.push("RTK LOCK");
			insight =
				"Above moving swells, air and surface nodes share one continuously negotiated frame.";
		}
	} else if (terrain === "arctic") {
		flags.coldSag = true;
		if (roll < 0.5) {
			flags.wind = true;
			flags.spoof = Math.random() < 0.6;
			damping = 0.46;
			tags.push("POLAR COLD", "BLIZZARD");
			if (flags.spoof) tags.push("COMPASS DRIFT");
			insight =
				"In sub-zero air, chemistry slows and compasses drift — resilience lives in the margins.";
		} else {
			flags.swarm = true;
			flags.lowClock = true;
			clockHz = 22;
			tags.push("AURORA", "LOW-POWER TICK", "AIR–GROUND");
			insight =
				"When polar cold narrows energy, slowing the clock preserves composure.";
		}
	} else if (terrain === "gobi") {
		flags.thermal = true;
		if (roll < 0.5) {
			flags.wind = true;
			flags.lowClock = Math.random() < 0.55;
			if (flags.lowClock) clockHz = 24;
			damping = 0.32;
			tags.push("SANDSTORM", "THERMAL LIFT");
			if (flags.lowClock) tags.push("DISCRETE LOOP");
			insight =
				"Above sun-heated dunes, invisible thermals lift the air itself — damping turns gusts into grace.";
		} else {
			flags.counterUav = true;
			flags.rtk = true;
			tags.push("PERIMETER DEFENSE", "THERMAL", "RTK");
			insight =
				"Across vast open desert, radar and centimeter positioning map every invisible boundary.";
		}
	} else if (terrain === "farm") {
		flags.rtk = true;
		if (roll < 0.55) {
			flags.swarm = true;
			flags.wind = Math.random() < 0.45;
			altitudeNorm = 0.34;
			tags.push("RTK SURVEY", "AIR–GROUND CO-OP");
			if (flags.wind) tags.push("FIELD BREEZE");
			insight =
				"From copper traces on a bench to centimeter-locked terraces — hardware serves the land.";
		} else {
			flags.rain = true;
			flags.wind = true;
			tags.push("RTK LOCK", "RAINFALL", "CROSSWIND");
			insight =
				"Rain blurs lenses and softens soil; patient control keeps precision steady in real weather.";
		}
	} else {
		if (roll < 0.45) {
			flags.storm = true;
			flags.rain = true;
			flags.wind = true;
			tags.push("RIDGE STORM", "UPDRAFT");
			insight =
				"A controller isn't proven in calm lab air — it's proven when a ridge storm pushes back.";
		} else if (roll < 0.78) {
			flags.counterUav = true;
			flags.spoof = Math.random() < 0.5;
			tags.push("COUNTER-UAS", "RIDGE PATROL");
			if (flags.spoof) tags.push("RF JAM");
			insight =
				"High terrain amplifies line-of-sight — sensing, defense, and autonomy share one sky.";
		} else {
			flags.lowClock = true;
			flags.rtk = true;
			clockHz = 20;
			tags.push("CLOCK QUANTIZE", "RTK SURVEY");
			insight =
				"Slow the clock, and continuous mountain flight reveals its discrete digital heartbeat.";
		}
	}

	return {
		id: prevId + 1,
		terrain,
		tags,
		insight,
		flags,
		clockHz,
		damping,
		altitudeNorm,
	};
}

/** Static architectural landform base height for smooth cross-terrain morphing */
export function baseLandform(terrain: TerrainId, u: number, v: number): number {
	switch (terrain) {
		case "alpine": {
			const peakA =
				0.21 * Math.exp(-((u - 0.36) ** 2 + (v + 0.28) ** 2) / 0.28);
			const peakB =
				0.145 * Math.exp(-((u + 0.44) ** 2 + (v - 0.2) ** 2) / 0.32);
			const spur =
				0.06 * Math.exp(-((u - 0.04) ** 2 + (v + 0.08) ** 2) / 0.45);
			return peakA + peakB + spur;
		}
		case "sea":
			return 0.025;
		case "arctic": {
			const fissure = Math.exp(-((u + v * 0.72 + 0.05) ** 2) / 0.042);
			const shelfA = u - v * 0.5 > 0.14 ? 0.125 : 0.068;
			const shelfB =
				0.08 * Math.exp(-((u + 0.52) ** 2 + (v + 0.34) ** 2) / 0.22);
			const raw = shelfA + shelfB - fissure * 0.11;
			return Math.max(-0.01, Math.round(raw * 20) / 20);
		}
		case "gobi": {
			const d1 = 1 - Math.abs(Math.sin(u * 2.55 + v * 1.15 - 0.4));
			const d2 = 1 - Math.abs(Math.sin(u * 1.4 - v * 2.2 + 0.8));
			return 0.02 + Math.pow(d1, 1.95) * 0.14 + Math.pow(d2, 2.2) * 0.055;
		}
		case "urban": {
			let h = 0.01;
			for (let i = 0; i < URBAN_BLOCKS.length; i++) {
				const [bx, bv, hw, hd, bh] = URBAN_BLOCKS[i];
				if (Math.abs(u - bx) < hw * 0.55 && Math.abs(v - bv) < hd * 0.55) {
					h = Math.max(h, bh);
				}
			}
			return h;
		}
		case "farm": {
			const r = Math.hypot((u - 0.32) * 0.92, (v + 0.18) * 1.1);
			const raw = Math.max(0, 0.21 - r * 0.175);
			return Math.floor(raw * 28) / 28;
		}
	}
}

export function dynamicWaveOffset(
	terrain: TerrainId,
	u: number,
	v: number,
	t: number,
	ripples: Ripple[],
	stormOn: boolean,
): number {
	let wave = 0;
	if (terrain === "sea") {
		const amp = stormOn ? 1.55 : 1;
		wave +=
			(0.044 * Math.sin(u * 4.4 - t * 2.0) * Math.cos(v * 2.9 + t * 1.15) +
				0.024 * Math.cos((u + v) * 5.2 - t * 2.5)) *
			amp;
	} else if (terrain === "alpine") {
		wave += 0.012 * Math.sin(u * 2.5 + t * 0.35) * Math.cos(v * 2.1 - t * 0.25);
	}

	for (let i = 0; i < ripples.length; i++) {
		const rp = ripples[i];
		const age = t - rp.bornAt;
		const life = rp.small ? 1.7 : 4.5;
		if (age < 0 || age > life) continue;
		const dist = Math.hypot(u - rp.u, v - rp.v);
		const front = age * (rp.small ? 0.52 : 0.84);
		const spread = rp.small ? 0.018 : 0.046;
		const env =
			Math.exp(-age * (rp.small ? 2.3 : 1.12)) *
			Math.exp(-((dist - front) ** 2) / spread);
		const mult = terrain === "sea" ? 1.45 : 1;
		wave += rp.amp * mult * env * Math.cos((dist - front) * 19);
	}

	return wave;
}
