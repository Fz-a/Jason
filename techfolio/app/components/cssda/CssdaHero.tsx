"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { avatarDisplaySrc } from "../../lib/avatar";
import { useLocale } from "../../lib/i18n";
import { CONTACT_EMAIL, SOCIAL_LINKS } from "../ContactSection";

const STUDIO_TAP_COUNT = 5;
const STUDIO_TAP_WINDOW_MS = 1400;

const DISCIPLINES = [
	"Electronics",
	"Embedded",
	"Robotics",
	"AI",
	"UAV",
] as const;

function DomainRing({
	label,
	stack,
	icon,
}: {
	label: string;
	stack: string;
	icon: "hardware" | "embedded" | "robotics";
}) {
	return (
		<div className="group flex flex-col items-center text-center">
			<div className="flex h-[52px] w-[52px] items-center justify-center rounded-full border-[1.6px] border-[#1E1E1E] bg-[#F4F3EF]/70 text-[#1E1E1E] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:bg-[#1E1E1E] group-hover:text-[#F4F3EF]">
				{icon === "hardware" ? (
					<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
						<rect x="6" y="6" width="12" height="12" rx="1.5" />
						<rect x="9.5" y="9.5" width="5" height="5" />
						<path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
					</svg>
				) : icon === "embedded" ? (
					<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
						<path d="M4 17l6-6-6-6" />
						<path d="M12 19h8" />
					</svg>
				) : (
					<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
						<circle cx="12" cy="12" r="3" />
						<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
					</svg>
				)}
			</div>
			<p className="mt-3 text-[0.6rem] font-extrabold uppercase tracking-[0.22em] text-[#1E1E1E]">
				{label}
			</p>
			<p className="mt-1 text-[0.66rem] tracking-[0.06em] text-[#5C5B56]">
				{stack}
			</p>
		</div>
	);
}

function PortfolioSeal() {
	return (
		<div className="relative flex h-[94px] w-[94px] items-center justify-center sm:h-[106px] sm:w-[106px]">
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

			{/* Asymmetric CSSDA overlapping hero composition — Cartoon Avatar First */}
			<div className="relative mt-5 lg:pl-[5%]">
				{/* Top row: Editorial Cartoon Avatar Showcase Frame + Right Seal & Identity */}
				<div className="pointer-events-none relative z-20 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1.62fr)_minmax(240px,0.75fr)] lg:gap-12">
					{/* Left: Crisp Editorial Portrait Frame featuring Jason's cartoon avatar */}
					<div className="pointer-events-auto relative overflow-hidden border border-[#1E1E1E]/8 bg-[#FAF9F6] shadow-[0_22px_54px_rgba(30,30,30,0.12)] sm:aspect-[16/10]">
						<div className="grid h-full w-full grid-cols-1 items-center gap-6 px-7 py-8 sm:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] sm:gap-6 sm:px-10 sm:py-9 lg:px-12">
							{/* Left typographic intro inside the showcase frame */}
							<div className="order-2 text-center sm:order-1 sm:text-left">
								<p className="text-[0.62rem] font-bold uppercase tracking-[0.28em] text-[#6E6D68]">
									{t("hero.hello")}, {t("hero.iam")}
								</p>
								<h1 className="mt-3 text-[2.25rem] font-extrabold leading-[0.98] tracking-[-0.03em] text-[#1E1E1E] sm:text-[2.75rem] lg:text-[3.1rem]">
									Jason
									<span className="block">Chen.</span>
								</h1>
								<p className="mt-4 max-w-[20rem] text-[0.84rem] italic leading-[1.68] text-[#4A4945] sm:mx-0 mx-auto">
									{t("hero.blurb")}
								</p>
								<p className="mt-5 text-[0.58rem] font-bold uppercase tracking-[0.22em] text-[#6E6D68]">
									{DISCIPLINES.join(" · ")}
								</p>
							</div>

							{/* Right: Jason's Cartoon Avatar in clean circular gallery frame */}
							<div className="order-1 flex items-center justify-center sm:order-2">
								<div className="group relative aspect-square w-[190px] overflow-hidden rounded-full border border-[#1E1E1E]/14 bg-white shadow-[0_14px_34px_rgba(30,30,30,0.08)] sm:w-[230px] lg:w-[270px]">
									<Image
										src={avatarDisplaySrc("home")}
										alt="Jason Chen cartoon portrait"
										fill
										priority
										sizes="(max-width: 640px) 190px, 270px"
										className="object-cover object-[48%_26%] scale-[1.06] transition duration-700 group-hover:scale-[1.1]"
									/>
								</div>
							</div>
						</div>
					</div>

					{/* Right Top Column: Circular Seal + Role / Location + Direct Actions */}
					<div className="pointer-events-auto flex flex-row items-center justify-between gap-6 lg:flex-col lg:items-start lg:pt-1">
						<PortfolioSeal />

						<div className="lg:mt-3">
							<p className="text-[1.3rem] font-extrabold leading-tight tracking-[-0.02em] text-[#1E1E1E] sm:text-[1.45rem]">
								Jason Chen
							</p>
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

				{/* Overlapping Warm Greige (#E1DDD3) Bio & Capability Strip */}
				<div className="relative z-10 mt-6 bg-[#E1DDD3] px-6 py-7 sm:px-10 sm:py-9 lg:ml-[22%] lg:-mt-[10.5rem] lg:pt-7 xl:ml-[24%] xl:-mt-[11rem] xl:pt-8">
					{/* Right-side editorial note + social/email shortcuts */}
					<div className="lg:ml-auto lg:w-[39%] xl:w-[37%]">
						<p className="line-clamp-3 text-[0.82rem] italic leading-[1.68] text-[#3A3936]">
							Engineering across the whole stack, from PCB bring-up and embedded
							control to intelligent robotics and low-altitude UAV systems.
						</p>

						<div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.6rem] font-bold uppercase tracking-[0.2em]">
							<button
								type="button"
								onClick={() => {
									navigator.clipboard?.writeText(CONTACT_EMAIL);
									setCopiedEmail(true);
									window.setTimeout(() => setCopiedEmail(false), 1800);
								}}
								className="cursor-pointer border border-[#1E1E1E]/25 bg-[#F4F3EF]/70 px-2.5 py-1 text-[#1E1E1E] transition hover:bg-[#1E1E1E] hover:text-[#F4F3EF]"
							>
								{copiedEmail ? "EMAIL COPIED ✓" : "COPY EMAIL"}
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

					{/* Bottom 4-column Capability Strip */}
					<div className="mt-7 grid grid-cols-2 gap-6 border-t border-[#1E1E1E]/10 pt-7 sm:grid-cols-4 lg:mt-8 lg:border-t-0 lg:pt-2">
						<DomainRing
							label="HARDWARE"
							stack="PCB · Altium · SMT"
							icon="hardware"
						/>
						<DomainRing
							label="EMBEDDED"
							stack="STM32 · ESP32 · RTOS"
							icon="embedded"
						/>
						<DomainRing
							label="ROBOTICS & AI"
							stack="ROS · Jetson · UAV"
							icon="robotics"
						/>

						<div className="flex flex-col items-center justify-center text-center">
							<p className="text-[1.7rem] font-extrabold leading-none tracking-[-0.02em] text-[#1E1E1E]">
								{totalProjects}+
							</p>
							<p className="mt-2.5 text-[0.6rem] font-extrabold uppercase tracking-[0.24em] text-[#1E1E1E]">
								SHIPPED & LAB BUILDS
							</p>
							<p className="mt-1 text-[0.62rem] tracking-[0.06em] text-[#5C5B56]">
								Board to Field
							</p>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
