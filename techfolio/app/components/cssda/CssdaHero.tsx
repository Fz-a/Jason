"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useLocale } from "../../lib/i18n";
import { CONTACT_EMAIL, SOCIAL_LINKS } from "../ContactSection";

const STUDIO_TAP_COUNT = 5;
const STUDIO_TAP_WINDOW_MS = 1400;

const CAPABILITIES = [
	{ num: "01", label: "HARDWARE", detail: "PCB · Altium · SMT" },
	{ num: "02", label: "EMBEDDED", detail: "STM32 · ESP32 · RTOS" },
	{ num: "03", label: "ROBOTICS & AI", detail: "ROS · Jetson · UAV" },
] as const;

function PortfolioSeal() {
	return (
		<div className="relative flex h-[92px] w-[92px] items-center justify-center sm:h-[104px] sm:w-[104px]">
			<svg
				viewBox="0 0 120 120"
				className="cssda-seal-spin h-full w-full text-[#1E1E1E]"
				aria-hidden="true"
			>
				<defs>
					<path
						id="cssda-seal-circle"
						d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
					/>
				</defs>
				<circle
					cx="60"
					cy="60"
					r="56"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.2"
					strokeOpacity="0.85"
				/>
				<text
					fill="currentColor"
					fontSize="7.8"
					fontWeight="700"
					letterSpacing="2.6"
				>
					<textPath href="#cssda-seal-circle" startOffset="0%">
						ELECTRONIC ENGINEER · PORTFOLIO · 2026 ·
					</textPath>
				</text>
			</svg>
			<div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
				<span className="h-[1px] w-7 bg-[#1E1E1E]/35" />
				<span className="my-1.5 text-[0.64rem] font-extrabold tracking-[0.22em] text-[#1E1E1E]">
					JASON
				</span>
				<span className="h-[1px] w-7 bg-[#1E1E1E]/35" />
			</div>
		</div>
	);
}

export function CssdaHero({
	totalProjects,
	onOpenTerminal,
}: {
	totalProjects: number;
	onOpenTerminal: () => void;
}) {
	const { t } = useLocale();
	const router = useRouter();
	const tapRef = useRef({ count: 0, lastAt: 0 });
	const [copiedEmail, setCopiedEmail] = useState(false);

	const onStudioTap = () => {
		const now = Date.now();
		if (now - tapRef.current.lastAt > STUDIO_TAP_WINDOW_MS) {
			tapRef.current.count = 0;
		}
		tapRef.current.count += 1;
		tapRef.current.lastAt = now;
		if (tapRef.current.count >= STUDIO_TAP_COUNT) {
			tapRef.current.count = 0;
			router.push("/studio/");
		}
	};

	const scrollToFeatured = () => {
		document
			.getElementById("featured")
			?.scrollIntoView({ behavior: "smooth", block: "start" });
	};

	return (
		<section
			id="top"
			className="relative mx-auto w-full max-w-[1260px] px-5 pb-20 pt-8 sm:px-8 sm:pt-12 lg:px-10 lg:pb-28 lg:pt-14"
		>
			{/* Top tracked uppercase kicker (5-tap secret entry to /studio/) */}
			<div className="lg:pl-[5%]">
				<button
					type="button"
					onClick={onStudioTap}
					className="cursor-default text-left text-[0.68rem] font-extrabold uppercase tracking-[0.28em] text-[#1E1E1E]"
				>
					PORTFOLIO · 2026 · {t("hero.role").toUpperCase()}
				</button>
			</div>

			{/* Asymmetric CSSDA overlapping hero composition — Pure Visual Portrait Left, Single Identity Column Right */}
			<div className="relative mt-5 lg:pl-[5%]">
				<div className="pointer-events-none relative z-20 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1.62fr)_minmax(240px,0.75fr)] lg:gap-12">
					{/* Left: Pure, uncluttered editorial cartoon portrait canvas (zero repeated bio text) */}
					<div className="pointer-events-auto group relative aspect-[16/10] w-full overflow-hidden border border-[#1E1E1E]/8 bg-[#FAF9F6] shadow-[0_22px_54px_rgba(30,30,30,0.12)]">
						<Image
							src="/avatar.webp"
							alt="Jason Chen cartoon portrait"
							fill
							priority
							sizes="(max-width: 1024px) 100vw, 760px"
							className="object-contain object-top origin-top scale-[1.18] brightness-[1.03] contrast-[1.03] mix-blend-multiply transition duration-700 group-hover:scale-[1.21]"
						/>
					</div>

					{/* Right Top Column: Circular Seal + Single Clean Identity Block */}
					<div className="pointer-events-auto flex flex-row items-center justify-between gap-6 lg:flex-col lg:items-start lg:pt-1">
						<PortfolioSeal />

						<div className="lg:mt-3">
							<h1 className="text-[1.4rem] font-extrabold leading-tight tracking-[-0.02em] text-[#1E1E1E] sm:text-[1.6rem]">
								Jason Chen
							</h1>
							<p className="mt-1 text-[0.86rem] font-semibold text-[#1E1E1E]/80">
								{t("hero.role")}
							</p>
							<p className="mt-0.5 text-[0.72rem] text-[#6E6D68]">—</p>
							<p className="mt-0.5 text-[0.66rem] font-bold uppercase tracking-[0.2em] text-[#6E6D68]">
								GUANGDONG, CHINA
							</p>

							<div className="mt-4 flex flex-wrap items-center gap-4">
								<button
									type="button"
									onClick={scrollToFeatured}
									className="cursor-pointer text-[0.65rem] font-extrabold uppercase tracking-[0.22em] text-[#1E1E1E] underline decoration-[#1E1E1E]/35 underline-offset-4 transition hover:decoration-[#1E1E1E]"
								>
									Explore Works ↓
								</button>
								<button
									type="button"
									onClick={onOpenTerminal}
									className="cursor-pointer text-[0.65rem] font-bold uppercase tracking-[0.22em] text-[#6E6D68] transition hover:text-[#1E1E1E]"
								>
									CLI Tour →
								</button>
							</div>
						</div>
					</div>
				</div>

				{/* Overlapping Warm Greige (#E1DDD3) Panel: One Concise Bio + Clean Typographic Index Bar */}
				<div className="relative z-10 mt-6 bg-[#E1DDD3] px-6 py-7 sm:px-10 sm:py-9 lg:ml-[22%] lg:-mt-[10.5rem] lg:pt-7 xl:ml-[24%] xl:-mt-[11rem] xl:pt-8">
					{/* Right-side concise editorial intro + compact action links */}
					<div className="lg:ml-auto lg:w-[39%] xl:w-[37%]">
						<p className="text-[0.83rem] italic leading-[1.7] text-[#3A3936]">
							{t("hero.blurb")}
						</p>

						<div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.58rem] font-bold uppercase tracking-[0.2em]">
							<button
								type="button"
								onClick={() => {
									navigator.clipboard?.writeText(CONTACT_EMAIL);
									setCopiedEmail(true);
									window.setTimeout(() => setCopiedEmail(false), 1800);
								}}
								className="cursor-pointer border border-[#1E1E1E]/25 bg-[#F4F3EF]/75 px-2.5 py-1 text-[#1E1E1E] transition hover:bg-[#1E1E1E] hover:text-[#F4F3EF]"
							>
								{copiedEmail ? "COPIED ✓" : "COPY EMAIL"}
							</button>
							{SOCIAL_LINKS.map((link) => (
								<a
									key={link.label}
									href={link.href}
									target="_blank"
									rel="noreferrer"
									className="text-[#5C5B56] transition hover:text-[#1E1E1E]"
								>
									{link.label} ↗
								</a>
							))}
						</div>
					</div>

					{/* Bottom 4-column Pure Swiss Typographic Capability Bar (replaces clunky circle icons) */}
					<div className="mt-8 grid grid-cols-2 gap-y-6 border-t border-[#1E1E1E]/12 pt-7 sm:grid-cols-4 lg:mt-10 lg:border-t-0 lg:pt-4">
						{CAPABILITIES.map((cap, idx) => (
							<div
								key={cap.label}
								className={`flex flex-col justify-between px-1 sm:px-5 ${
									idx > 0 ? "sm:border-l sm:border-[#1E1E1E]/12" : "sm:pl-0"
								}`}
							>
								<span className="font-mono text-[0.62rem] font-semibold tracking-[0.18em] text-[#6E6D68]">
									{cap.num}
								</span>
								<div className="mt-2.5">
									<p className="text-[0.68rem] font-extrabold uppercase tracking-[0.22em] text-[#1E1E1E]">
										{cap.label}
									</p>
									<p className="mt-1 text-[0.68rem] tracking-[0.04em] text-[#5C5B56]">
										{cap.detail}
									</p>
								</div>
							</div>
						))}

						<div className="flex flex-col justify-between px-1 sm:border-l sm:border-[#1E1E1E]/12 sm:px-5">
							<span className="font-mono text-[0.62rem] font-semibold tracking-[0.18em] text-[#6E6D68]">
								INDEX
							</span>
							<div className="mt-2">
								<p className="text-[1.45rem] font-extrabold leading-none tracking-[-0.02em] text-[#1E1E1E]">
									{totalProjects}+
								</p>
								<p className="mt-1.5 text-[0.6rem] font-bold uppercase tracking-[0.2em] text-[#5C5B56]">
									SHIPPED & LAB BUILDS
								</p>
							</div>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
