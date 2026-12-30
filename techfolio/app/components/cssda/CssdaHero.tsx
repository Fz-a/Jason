"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { useLocale } from "../../lib/i18n";
import { HeroDraftingChromeSvg } from "./CssdaSvgs";

const STUDIO_TAP_COUNT = 5;
const STUDIO_TAP_WINDOW_MS = 1400;

const CAPABILITY_ART = [
	{
		src: "/art/cap-hardware.webp",
		labelKey: "cssda.cap.hardware",
		sub: "PCB · SMT",
	},
	{
		src: "/art/cap-embedded.webp",
		labelKey: "cssda.cap.embedded",
		sub: "STM32 · RTOS",
	},
	{
		src: "/art/cap-robotics.webp",
		labelKey: "cssda.cap.robotics",
		sub: "AGV · UAV",
	},
	{
		src: "/art/cap-ai.webp",
		labelKey: "cssda.cap.ai",
		sub: "JETSON · CV",
	},
] as const;

function JasonLogoMark() {
	return (
		<div className="relative h-[88px] w-[88px] shrink-0 sm:h-[96px] sm:w-[96px]">
			<Image
				src="/art/jason-logo.webp"
				alt="Jason Chen studio logo"
				fill
				priority
				sizes="96px"
				className="object-contain object-left"
			/>
		</div>
	);
}

export function CssdaHero({
	onFilterCapability,
}: {
	onFilterCapability?: (query: string) => void;
}) {
	const router = useRouter();
	const { locale, t } = useLocale();
	const tapRef = useRef({ count: 0, lastAt: 0 });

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

	return (
		<section
			id="top"
			className="relative mx-auto w-full max-w-[1260px] px-5 pb-20 pt-8 sm:px-8 sm:pt-12 lg:px-10 lg:pb-24 lg:pt-14"
		>
			{/* Top tracked uppercase kicker (locked 20px height across EN <-> ZH) */}
			<div className="flex h-[20px] items-center lg:pl-[5%]">
				<button
					type="button"
					onClick={onStudioTap}
					className={`cursor-default whitespace-nowrap text-left text-[0.68rem] font-extrabold uppercase text-[#1E1E1E] ${
						locale === "zh" ? "tracking-[0.18em]" : "tracking-[0.26em]"
					}`}
				>
					{t("cssda.hero.kicker")}
				</button>
			</div>

			{/* Unified Asymmetric CSSDA Overlapping Grid — Every Column & Zone Height-Locked */}
			<div className="relative mt-5 lg:pl-[5%]">
				{/* Background warm greige (#E1DDD3) panel anchored cleanly to y=265px */}
				<div
					aria-hidden="true"
					className="pointer-events-none hidden bg-[#E1DDD3] lg:absolute lg:bottom-0 lg:left-[24%] lg:right-0 lg:top-[265px] lg:block"
				/>

				{/* Top 2-column composition */}
				<div className="relative z-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1.62fr)_minmax(260px,0.75fr)] lg:gap-12">
					{/* Left: Editorial Studio Scene + Embedded SVG Drafting Chrome */}
					<div className="group relative aspect-[16/10] w-full overflow-hidden border border-[#1E1E1E]/10 bg-[#F4F3EF] shadow-[0_22px_54px_rgba(30,30,30,0.13)]">
						<Image
							src="/art/hero-studio.webp"
							alt="Jason Chen at his electronics and robotics engineering studio workbench"
							fill
							priority
							sizes="(max-width: 1024px) 100vw, 760px"
							className="object-cover object-center transition duration-700 group-hover:scale-[1.03]"
						/>
						<HeroDraftingChromeSvg />
					</div>

					{/* Right Column: Fixed-Height Upper Identity (250px) + Fixed-Height Lower Intro (190px) */}
					<div className="flex flex-col lg:h-full lg:pr-8">
						{/* Upper zone (locked to 250px on desktop so greige horizon at y=265px never moves) */}
						<div className="flex flex-row items-center justify-between gap-6 lg:h-[250px] lg:flex-col lg:items-start lg:justify-start lg:pt-1">
							<JasonLogoMark />

							<div className="lg:mt-5">
								<h1 className="h-[32px] whitespace-nowrap text-[1.45rem] font-extrabold leading-[32px] tracking-[-0.02em] text-[#1E1E1E] sm:text-[1.6rem]">
									Jason Chen
								</h1>
								<p className="mt-1 h-[22px] whitespace-nowrap text-[0.84rem] font-semibold leading-[22px] text-[#1E1E1E]/75">
									{t("cssda.hero.role")}
								</p>
								<p
									className={`mt-1.5 h-[18px] whitespace-nowrap text-[0.64rem] font-bold uppercase leading-[18px] text-[#6E6D68] ${
										locale === "zh" ? "tracking-[0.16em]" : "tracking-[0.22em]"
									}`}
								>
									{t("cssda.hero.location")}
								</p>
							</div>
						</div>

						{/* Lower zone (locked vertical box so EN & ZH produce zero shift on capabilities below) */}
						<div className="mt-6 bg-[#E1DDD3] px-6 py-6 lg:mt-0 lg:flex lg:h-[192px] lg:flex-col lg:justify-start lg:bg-transparent lg:px-0 lg:pb-2 lg:pt-7">
							<p className="min-h-[68px] max-w-[17.5rem] text-[0.84rem] leading-[1.72] text-[#2D2C29]">
								{t("cssda.hero.bio")}
							</p>

							{/* Restrained inline SVG coordinate rule */}
							<svg
								aria-hidden="true"
								viewBox="0 0 220 14"
								fill="none"
								className="mt-4 h-[14px] w-full max-w-[200px] shrink-0"
							>
								<line
									x1="0"
									y1="7"
									x2="160"
									y2="7"
									stroke="#1E1E1E"
									strokeOpacity="0.2"
									strokeWidth="1"
								/>
								<rect x="166" y="4" width="18" height="6" fill="#D5C7EA" />
								<circle
									cx="196"
									cy="7"
									r="2.5"
									fill="#1E1E1E"
									fillOpacity="0.55"
								/>
							</svg>

							<p className="mt-3.5 h-[24px] max-w-[17.5rem] whitespace-nowrap text-[0.78rem] italic leading-[24px] text-[#575651]">
								{t("cssda.hero.motto")}
							</p>
						</div>
					</div>
				</div>

				{/* Bottom 4-column Interactive Capability Illustrations (Click to filter projects!) */}
				<div className="relative z-10 mt-6 bg-[#E1DDD3] px-6 py-7 sm:px-10 sm:py-8 lg:ml-[24%] lg:mt-0 lg:bg-transparent lg:px-10 lg:pb-9 lg:pt-10">
					<div className="grid grid-cols-2 items-end gap-6 sm:grid-cols-4">
						{CAPABILITY_ART.map((item) => {
							const label = t(item.labelKey);
							return (
								<button
									key={item.labelKey}
									type="button"
									onClick={() => onFilterCapability?.(label)}
									title={
										locale === "zh"
											? `点击查看「${label}」相关项目`
											: `Filter projects by ${label}`
									}
									className="group flex cursor-pointer flex-col items-center text-center focus:outline-none"
								>
									<div className="relative h-[88px] w-[112px] sm:h-[94px] sm:w-[122px]">
										<Image
											src={item.src}
											alt={label}
											fill
											priority
											sizes="130px"
											className="object-contain object-bottom transition duration-500 group-hover:-translate-y-1.5 group-hover:scale-105"
										/>
									</div>
									<p
										className={`mt-3 h-[18px] whitespace-nowrap text-[0.62rem] font-extrabold uppercase leading-[18px] text-[#1E1E1E] underline-offset-4 group-hover:underline ${
											locale === "zh"
												? "tracking-[0.14em]"
												: "tracking-[0.22em]"
										}`}
									>
										{label}
									</p>
									<p className="mt-0.5 h-[16px] whitespace-nowrap text-[0.56rem] uppercase leading-[16px] tracking-[0.14em] text-[#6E6D68]">
										{item.sub}
									</p>
								</button>
							);
						})}
					</div>
				</div>
			</div>
		</section>
	);
}
