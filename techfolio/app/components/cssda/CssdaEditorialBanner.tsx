"use client";

import Image from "next/image";
import { useState } from "react";
import { useLocale } from "../../lib/i18n";
import type { MakeDiyItem } from "../../projects/make-essay";
import { Reveal } from "./Reveal";

const RESEARCH_TILES = [
	{
		src: "/research/d1.webp",
		title: "Precise Positioning",
		tech: "RTK + GNSS + Sensor Fusion",
		note: "Reliable centimeter-level positioning for UAV operations in real agricultural environments.",
	},
	{
		src: "/research/d2.webp",
		title: "Intelligent Perception",
		tech: "UAV Sensing + Edge AI",
		note: "Onboard sensing and edge vision to perceive crops, terrain, and environmental conditions.",
	},
	{
		src: "/research/d3.webp",
		title: "Autonomous Operation",
		tech: "Robotics + Path Planning",
		note: "Autonomous navigation, mission planning, and field task execution under real constraints.",
	},
	{
		src: "/research/d4.webp",
		title: "Air–Ground Collab",
		tech: "UAV + Ground IoT / AGV",
		note: "Cooperation between aerial vehicles and ground sensing or robotic platforms.",
	},
] as const;

export function CssdaEditorialBanner({
	diyTiles,
	onOpenTerminal,
	onInspectDiy,
}: {
	diyTiles: MakeDiyItem[];
	onOpenTerminal: () => void;
	onInspectDiy: (item: MakeDiyItem) => void;
}) {
	const { t } = useLocale();
	const [activeResearch, setActiveResearch] = useState(0);
	const currentResearch = RESEARCH_TILES[activeResearch] ?? RESEARCH_TILES[0];

	return (
		<>
			{/* Band 1: ABOUT & INTERACTIVE RESEARCH FOCUS */}
			<section
				id="about"
				className="mx-auto w-full max-w-[1260px] px-5 pb-14 pt-6 sm:px-8 lg:px-10 lg:pb-16"
			>
				<Reveal>
					<div className="mx-auto max-w-[1040px] border-t border-[#1E1E1E]/10 pt-14">
						<div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-14">
							<div>
								<h2 className="cssda-section-heading">
									<span>ABOUT & RESEARCH</span>
									<span aria-hidden className="text-[0.95rem] font-normal tracking-normal">
										→
									</span>
								</h2>

								<h3 className="mt-6 text-[1.45rem] font-extrabold leading-snug tracking-[-0.02em] text-[#1E1E1E] sm:text-[1.7rem]">
									{t("about.heading")}
								</h3>

								<p className="mt-4 text-[0.88rem] italic leading-[1.75] text-[#3A3936]">
									{t("about.body1")}
								</p>
								<p className="mt-3 text-[0.83rem] leading-[1.7] text-[#5C5B56]">
									{t("about.body2")}
								</p>

								{/* Interactive research focus readout */}
								<div className="mt-6 border-l-2 border-[#1E1E1E] bg-[#E1DDD3]/65 px-4 py-3">
									<p className="text-[0.6rem] font-extrabold uppercase tracking-[0.22em] text-[#1E1E1E]">
										0{activeResearch + 1} · {currentResearch.title} —{" "}
										<span className="font-semibold text-[#6E6D68]">
											{currentResearch.tech}
										</span>
									</p>
									<p className="mt-1.5 text-[0.8rem] leading-6 text-[#3A3936]">
										{currentResearch.note}
									</p>
								</div>

								<div className="mt-6">
									<button
										type="button"
										onClick={onOpenTerminal}
										className="cssda-lilac-tag cursor-pointer px-1.5 py-0.5 text-[0.68rem] font-extrabold uppercase tracking-[0.24em] text-[#1E1E1E]"
									>
										<span>INTERACTIVE CLI</span>
										<span aria-hidden>→</span>
									</button>
								</div>
							</div>

							{/* Interactive 2x2 Research Focus Grid */}
							<div className="grid grid-cols-2 gap-3">
								{RESEARCH_TILES.map((tile, idx) => {
									const isActive = idx === activeResearch;
									return (
										<button
											key={tile.title}
											type="button"
											onMouseEnter={() => setActiveResearch(idx)}
											onClick={() => setActiveResearch(idx)}
											className={`group relative aspect-[4/3] cursor-pointer overflow-hidden bg-[#DDD9CE] text-left transition-all duration-300 ${
												isActive
													? "ring-2 ring-[#1E1E1E] ring-offset-2 ring-offset-[#F4F3EF]"
													: "opacity-85 hover:opacity-100"
											}`}
										>
											<Image
												src={tile.src}
												alt={tile.title}
												fill
												sizes="260px"
												className="object-cover transition duration-500 group-hover:scale-105"
											/>
											<div className="absolute inset-x-0 bottom-0 bg-[#F4F3EF]/90 px-3 py-2 text-[#1E1E1E] backdrop-blur-[2px] transition-colors group-hover:bg-[#1E1E1E] group-hover:text-[#F4F3EF]">
												<p className="text-[0.6rem] font-extrabold uppercase tracking-[0.14em] leading-tight">
													{tile.title}
												</p>
												<p className="mt-0.5 text-[0.52rem] uppercase tracking-[0.12em] opacity-70">
													{tile.tech}
												</p>
											</div>
										</button>
									);
								})}
							</div>
						</div>
					</div>
				</Reveal>
			</section>

			{/* Band 2: CSSDA "Website of the Month" Style Warm Greige 3x3 Workbench Mosaic */}
			{diyTiles.length > 0 ? (
				<section className="mx-auto w-full max-w-[1260px] px-5 pb-24 pt-6 sm:px-8 lg:px-10 lg:pb-28">
					<Reveal>
						<div className="mx-auto max-w-[960px] bg-[#E1DDD3] p-6 sm:p-10 lg:p-12">
							<div className="grid grid-cols-1 items-center gap-8 md:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] md:gap-10">
								<div>
									<div className="flex items-center gap-3">
										<span className="text-[0.64rem] font-extrabold uppercase tracking-[0.28em] text-[#1E1E1E]">
											WORKBENCH
										</span>
										<span className="text-[1.1rem] font-light text-[#6E6D68]" aria-hidden>
											&#123;
										</span>
										<span className="text-[0.72rem] font-semibold text-[#3A3936]">
											9 Desk Builds
										</span>
									</div>

									<h3 className="mt-4 text-[1.35rem] font-extrabold leading-snug tracking-[-0.02em] text-[#1E1E1E] sm:text-[1.55rem]">
										Hands-on prototypes from the same desk.
									</h3>

									<p className="mt-3 text-[0.83rem] italic leading-[1.7] text-[#3A3936]">
										{t("core.diy.lede")}
									</p>

									<p className="mt-4 text-[0.62rem] font-bold uppercase tracking-[0.22em] text-[#6E6D68]">
										CLICK ANY TILE TO INSPECT →
									</p>
								</div>

								<div className="grid aspect-[16/10] w-full grid-cols-3 grid-rows-3 gap-1.5 bg-[#D4CFC3] p-1.5 shadow-[0_14px_34px_rgba(30,30,30,0.12)]">
									{diyTiles.map((tile) => (
										<button
											key={tile.id}
											type="button"
											onClick={() => onInspectDiy(tile)}
											title={`${tile.title} (${tile.year})`}
											className="group relative cursor-pointer overflow-hidden bg-[#C7C2B6] text-left focus:outline-none"
										>
											<Image
												src={tile.image.src}
												alt={tile.title}
												fill
												sizes="160px"
												className="object-cover transition duration-500 group-hover:scale-108"
											/>
											<span className="absolute inset-0 flex flex-col justify-end bg-[#1E1E1E]/0 p-2 opacity-0 transition duration-300 group-hover:bg-[#1E1E1E]/72 group-hover:opacity-100">
												<span className="truncate text-[0.58rem] font-extrabold uppercase tracking-[0.1em] text-white">
													{tile.title}
												</span>
												<span className="font-mono text-[0.52rem] text-white/70">
													{tile.year}
												</span>
											</span>
										</button>
									))}
								</div>
							</div>
						</div>
					</Reveal>
				</section>
			) : null}
		</>
	);
}
