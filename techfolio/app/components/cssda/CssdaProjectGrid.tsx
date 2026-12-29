"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { BriefStore } from "../../lib/brief-types";
import { useLocale } from "../../lib/i18n";
import { imageFocusStyle } from "../../lib/image-focus";
import type { MakeDiyItem } from "../../projects/make-essay";
import type { ProjectCatalogGroup } from "../../projects/project-catalog";
import { ShowcaseDocument } from "../../projects/UniversityShowcase";
import { BriefDocument } from "../BriefDocument";
import { ZoomableFrame } from "../ImageLightbox";
import { matchesProjectQuery, type CssdaProjectItem } from "./catalog";
import { Reveal } from "./Reveal";

const FILTER_TABS: { id: "all" | ProjectCatalogGroup; label: string }[] = [
	{ id: "all", label: "ALL" },
	{ id: "work", label: "WORK" },
	{ id: "companies", label: "COMPANIES" },
	{ id: "university", label: "UNIVERSITY" },
	{ id: "diy", label: "MAKE" },
	{ id: "society", label: "SOCIETY" },
];

function ProjectCard({
	item,
	onOpen,
}: {
	item: CssdaProjectItem;
	onOpen: (item: CssdaProjectItem) => void;
}) {
	return (
		<article className="cssda-card group flex flex-col">
			<button
				type="button"
				onClick={() => onOpen(item)}
				className="cssda-card-thumb block w-full cursor-pointer text-left focus:outline-none"
			>
				<Image
					src={item.imageSrc}
					alt={item.imageAlt}
					fill
					sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 380px"
					className="cssda-card-img object-cover"
					style={imageFocusStyle({
						scale: item.imageScale,
						tx: item.imageTx,
						ty: item.imageTy,
					})}
				/>

				{/* CSSDA Signature Hover Overlay with restrained micro-glide */}
				<div className="cssda-card-overlay flex flex-col justify-between p-4 text-white sm:p-5">
					<div className="cssda-card-overlay-top flex items-center justify-between text-[0.6rem] font-bold uppercase tracking-[0.2em] text-white/85">
						<span>
							{item.section.toUpperCase()} · {item.tagLabel}
						</span>
						<span className="inline-flex h-6 w-6 items-center justify-center border border-white/35 text-[0.7rem]">
							↗
						</span>
					</div>

					<div className="cssda-card-overlay-center flex items-center justify-center">
						<span className="text-[0.72rem] font-bold uppercase tracking-[0.38em] text-white">
							VIEW →
						</span>
					</div>

					<div className="cssda-card-overlay-bottom flex items-center justify-between text-[0.58rem] uppercase tracking-[0.18em] text-white/65">
						<span>{item.badges.join(" · ")}</span>
						<span>{item.starred ? "★ FLAGSHIP" : "CASE STUDY"}</span>
					</div>
				</div>
			</button>

			{/* Clean card title + authentic metadata */}
			<div className="mt-4">
				<div className="flex items-baseline justify-between gap-3">
					<button
						type="button"
						onClick={() => onOpen(item)}
						className="min-w-0 cursor-pointer truncate text-left text-[0.8rem] font-extrabold uppercase tracking-[0.06em] text-[#1E1E1E] transition-opacity hover:opacity-70"
					>
						{item.label}
					</button>
					{item.starred ? (
						<span
							title="Flagship project"
							className="shrink-0 text-[0.68rem] text-[#1E1E1E]/65"
						>
							★
						</span>
					) : null}
				</div>

				<div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-[#6E6D68]">
					<span className="text-[#1E1E1E]/80">{item.section}</span>
					<span className="text-[#1E1E1E]/25">·</span>
					<span>{item.badges.join(" / ")}</span>
				</div>
			</div>
		</article>
	);
}

function DiyGrid({
	items,
	onOpen,
}: {
	items: MakeDiyItem[];
	onOpen: (item: MakeDiyItem) => void;
}) {
	return (
		<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
			{items.map((diy) => (
				<button
					key={diy.id}
					type="button"
					onClick={() => onOpen(diy)}
					className="group cursor-pointer overflow-hidden bg-[#E1DDD3] text-left transition hover:opacity-95"
				>
					<div className="relative aspect-square">
						<Image
							src={diy.image.src}
							alt={diy.image.alt}
							fill
							sizes="200px"
							className="object-cover transition duration-500 group-hover:scale-[1.04]"
						/>
					</div>
					<div className="px-3 py-2.5">
						<p className="truncate text-[0.72rem] font-bold uppercase tracking-[0.06em] text-[#1E1E1E]">
							{diy.title}
						</p>
						<p className="mt-0.5 font-mono text-[0.58rem] tracking-[0.12em] text-[#6E6D68]">
							{diy.year}
						</p>
					</div>
				</button>
			))}
		</div>
	);
}

export function CssdaProjectGrid({
	catalog,
	briefs,
	searchQuery,
	selectedProject,
	onSelectProject,
	onInspectDiy,
	onClearSearch,
}: {
	catalog: CssdaProjectItem[];
	briefs: BriefStore;
	searchQuery: string;
	selectedProject: CssdaProjectItem | null;
	onSelectProject: (item: CssdaProjectItem | null) => void;
	onInspectDiy: (item: MakeDiyItem) => void;
	onClearSearch: () => void;
}) {
	const { t } = useLocale();
	const [activeGroup, setActiveGroup] = useState<"all" | ProjectCatalogGroup>("all");
	const [showAll, setShowAll] = useState(false);

	// Featured row: top 3 flagship builds (now starts with Zongheng Robot, RTK, AGV!)
	const highlightRow = useMemo(() => {
		const starred = catalog.filter((item) => item.starred);
		return (starred.length >= 3 ? starred : catalog).slice(0, 3);
	}, [catalog]);

	const excludedInDefaultAll = useMemo(
		() => new Set([...highlightRow.map((i) => i.id), "diy-wall"]),
		[highlightRow],
	);

	const groupCounts = useMemo(() => {
		const counts: Record<string, number> = { all: catalog.length };
		for (const item of catalog) {
			counts[item.group] = (counts[item.group] ?? 0) + 1;
		}
		return counts;
	}, [catalog]);

	const isDefaultAllView = activeGroup === "all" && !searchQuery.trim();

	const filteredProjects = useMemo(
		() =>
			catalog.filter((item) => {
				if (isDefaultAllView && excludedInDefaultAll.has(item.id)) return false;
				if (activeGroup !== "all" && item.group !== activeGroup) return false;
				return matchesProjectQuery(item, searchQuery);
			}),
		[catalog, activeGroup, searchQuery, isDefaultAllView, excludedInDefaultAll],
	);

	const visibleProjects =
		showAll || !isDefaultAllView
			? filteredProjects
			: filteredProjects.slice(0, 12);

	const remainingCount = filteredProjects.length - visibleProjects.length;

	// Prev / Next keyboard browsing inside the open project modal
	const selectedIndex = selectedProject
		? catalog.findIndex((c) => c.id === selectedProject.id)
		: -1;
	const prevProject =
		selectedIndex >= 0
			? catalog[(selectedIndex - 1 + catalog.length) % catalog.length]
			: null;
	const nextProject =
		selectedIndex >= 0
			? catalog[(selectedIndex + 1) % catalog.length]
			: null;

	useEffect(() => {
		if (!selectedProject) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "ArrowLeft" && prevProject) {
				e.preventDefault();
				onSelectProject(prevProject);
			} else if (e.key === "ArrowRight" && nextProject) {
				e.preventDefault();
				onSelectProject(nextProject);
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [selectedProject, onSelectProject, prevProject, nextProject]);

	return (
		<>
			{/* Section 1: FEATURED WORKS (Top 3 flagship products) */}
			{!searchQuery.trim() && highlightRow.length > 0 ? (
				<section
					id="featured"
					className="mx-auto w-full max-w-[1260px] px-5 pb-24 pt-4 sm:px-8 lg:px-10 lg:pb-28"
				>
					<div className="mb-12 flex items-center justify-between">
						<a href="#projects" className="cssda-section-heading">
							<span>FEATURED WORKS</span>
							<span aria-hidden className="text-[0.95rem] font-normal tracking-normal">
								→
							</span>
						</a>
					</div>

					<div className="grid grid-cols-1 gap-x-10 gap-y-14 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-14 xl:gap-x-20">
						{highlightRow.map((item, idx) => (
							<Reveal key={item.key} delayMs={idx * 80}>
								<ProjectCard item={item} onOpen={onSelectProject} />
							</Reveal>
						))}
					</div>
				</section>
			) : null}

			{/* Section 2: MORE WORKS / FILTERED ARCHIVE GRID (zero duplicates in default view) */}
			<section
				id="projects"
				className="mx-auto w-full max-w-[1260px] px-5 pb-20 pt-2 sm:px-8 lg:px-10 lg:pb-24"
			>
				<div className="mb-12 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
					<div className="flex flex-wrap items-center gap-4">
						<h2 className="cssda-section-heading">
							<span>
								{isDefaultAllView ? "MORE WORKS" : "SELECTED WORKS"}
							</span>
							<span aria-hidden className="text-[0.95rem] font-normal tracking-normal">
								→
							</span>
						</h2>
						{searchQuery.trim() ? (
							<button
								type="button"
								onClick={onClearSearch}
								className="cursor-pointer text-[0.64rem] font-bold uppercase tracking-[0.2em] text-[#6E6D68] underline underline-offset-4 hover:text-[#1E1E1E]"
							>
								“{searchQuery.trim()}” ×
							</button>
						) : null}
					</div>

					{/* Category filter tabs with real counts */}
					<div className="flex flex-wrap items-center gap-x-5 gap-y-2">
						{FILTER_TABS.map((tab) => {
							const active = activeGroup === tab.id;
							return (
								<button
									key={tab.id}
									type="button"
									onClick={() => setActiveGroup(tab.id)}
									className={`cursor-pointer pb-0.5 text-[0.64rem] font-bold uppercase tracking-[0.22em] transition ${
										active
											? "border-b-2 border-[#1E1E1E] text-[#1E1E1E]"
											: "text-[#6E6D68] hover:text-[#1E1E1E]"
									}`}
								>
									{tab.label}
									<span className="ml-1 text-[0.56rem] opacity-55">
										{groupCounts[tab.id] ?? 0}
									</span>
								</button>
							);
						})}
					</div>
				</div>

				{visibleProjects.length === 0 ? (
					<div className="bg-[#E1DDD3]/60 px-8 py-16 text-center">
						<p className="text-[0.76rem] font-bold uppercase tracking-[0.26em] text-[#1E1E1E]">
							NO MATCHING PROJECTS
						</p>
						<button
							type="button"
							onClick={() => {
								setActiveGroup("all");
								onClearSearch();
							}}
							className="mt-4 cursor-pointer text-[0.7rem] font-bold uppercase tracking-[0.22em] text-[#6E6D68] underline underline-offset-4 hover:text-[#1E1E1E]"
						>
							RESET FILTERS
						</button>
					</div>
				) : (
					<div className="grid grid-cols-1 gap-x-10 gap-y-16 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-14 lg:gap-y-20 xl:gap-x-20">
						{visibleProjects.map((item, idx) => (
							<Reveal key={item.key} delayMs={(idx % 3) * 70}>
								<ProjectCard item={item} onOpen={onSelectProject} />
							</Reveal>
						))}
					</div>
				)}

				{/* Show More / Show Less + Full Archive link */}
				<div className="mt-20 flex flex-wrap items-center justify-center gap-10">
					{isDefaultAllView && remainingCount > 0 ? (
						<button
							type="button"
							onClick={() => setShowAll(true)}
							className="cssda-lilac-tag cursor-pointer px-2 py-1 text-[0.74rem] font-extrabold uppercase tracking-[0.28em] text-[#1E1E1E]"
						>
							<span>SHOW MORE ({remainingCount})</span>
							<span aria-hidden className="text-[0.95rem] font-normal tracking-normal">
								↓
							</span>
						</button>
					) : isDefaultAllView && showAll && filteredProjects.length > 12 ? (
						<button
							type="button"
							onClick={() => setShowAll(false)}
							className="cssda-lilac-tag cursor-pointer px-2 py-1 text-[0.74rem] font-extrabold uppercase tracking-[0.28em] text-[#1E1E1E]"
						>
							<span>SHOW LESS</span>
							<span aria-hidden className="text-[0.95rem] font-normal tracking-normal">
								↑
							</span>
						</button>
					) : null}

					<Link
						href="/archive/"
						className="text-[0.68rem] font-bold uppercase tracking-[0.24em] text-[#6E6D68] underline underline-offset-4 transition hover:text-[#1E1E1E]"
					>
						CHRONOLOGICAL ARCHIVE ↗
					</Link>
				</div>
			</section>

			{/* Project Detail Modal with Prev/Next navigation */}
			{selectedProject ? (
				<div className="fixed inset-0 z-50 flex items-end justify-center bg-[#1E1E1E]/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-6">
					<button
						type="button"
						aria-label={t("journey.close")}
						className="absolute inset-0 cursor-pointer border-0 bg-transparent"
						onClick={() => onSelectProject(null)}
					/>
					<div
						role="dialog"
						aria-modal="true"
						className="relative z-10 flex max-h-[90vh] w-full max-w-[50rem] flex-col overflow-hidden bg-[#F4F3EF] shadow-2xl"
					>
						<div className="flex shrink-0 items-center justify-between gap-4 border-b border-[#1E1E1E]/10 bg-[#F4F3EF] px-5 py-3.5 sm:px-6">
							<p className="truncate text-[0.64rem] font-extrabold uppercase tracking-[0.24em] text-[#6E6D68]">
								{selectedProject.section} · {selectedProject.label}
							</p>
							<div className="flex shrink-0 items-center gap-4">
								{prevProject && nextProject ? (
									<div className="hidden items-center gap-2 sm:flex">
										<button
											type="button"
											onClick={() => onSelectProject(prevProject)}
											title={`Previous: ${prevProject.label}`}
											className="cursor-pointer border border-[#1E1E1E]/18 px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-[0.18em] text-[#1E1E1E] transition hover:bg-[#1E1E1E] hover:text-[#F4F3EF]"
										>
											← PREV
										</button>
										<button
											type="button"
											onClick={() => onSelectProject(nextProject)}
											title={`Next: ${nextProject.label}`}
											className="cursor-pointer border border-[#1E1E1E]/18 px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-[0.18em] text-[#1E1E1E] transition hover:bg-[#1E1E1E] hover:text-[#F4F3EF]"
										>
											NEXT →
										</button>
									</div>
								) : null}
								<button
									type="button"
									onClick={() => onSelectProject(null)}
									className="cursor-pointer text-[0.68rem] font-extrabold uppercase tracking-[0.22em] text-[#1E1E1E] transition-opacity hover:opacity-60"
								>
									CLOSE ×
								</button>
							</div>
						</div>

						<div className="min-h-0 flex-1 overflow-y-auto">
							{briefs[selectedProject.id] ? (
								<BriefDocument doc={briefs[selectedProject.id]} />
							) : selectedProject.showcase ? (
								<ShowcaseDocument
									item={selectedProject.showcase}
									sectionLabel={selectedProject.section}
									className="shadow-none"
								/>
							) : null}

							{selectedProject.kind === "company" && selectedProject.body ? (
								<article className="px-6 py-8 sm:px-10 sm:py-10">
									<p className="text-[0.65rem] font-bold uppercase tracking-[0.24em] text-[#6E6D68]">
										{selectedProject.section}
									</p>
									<h3 className="mt-3 text-[1.5rem] font-extrabold tracking-tight text-[#1E1E1E]">
										{selectedProject.label}
									</h3>
									{selectedProject.subtitle ? (
										<p className="mt-1.5 text-[0.9rem] italic text-[#6E6D68]">
											{selectedProject.subtitle}
										</p>
									) : null}
									<div className="mt-6 space-y-3.5">
										{selectedProject.body.map((line) => (
											<p
												key={line.slice(0, 24)}
												className="text-[0.94rem] leading-7 text-[#3A3936]"
											>
												{line}
											</p>
										))}
									</div>
								</article>
							) : null}

							{selectedProject.kind === "helmet" ? (
								<article className="px-6 py-8 sm:px-10 sm:py-10">
									<p className="text-[0.65rem] font-bold uppercase tracking-[0.24em] text-[#6E6D68]">
										MAKE · {t("core.collection")}
									</p>
									<h3 className="mt-3 text-[1.5rem] font-extrabold tracking-tight text-[#1E1E1E]">
										{selectedProject.label}
									</h3>
									{selectedProject.pull ? (
										<p className="mt-5 max-w-[38rem] text-[1rem] italic leading-8 text-[#1E1E1E]">
											{selectedProject.pull}
										</p>
									) : null}
									{selectedProject.body?.map((line) => (
										<p
											key={line.slice(0, 24)}
											className="mt-3.5 max-w-[40rem] text-[0.94rem] leading-7 text-[#3A3936]"
										>
											{line}
										</p>
									))}

									{(() => {
										const [product, camp, crew] =
											selectedProject.helmetImages ?? [];
										return (
											<div className="mt-9 space-y-8">
												{product ? (
													<figure className="overflow-hidden bg-[#E1DDD3]">
														<ZoomableFrame
															image={{
																src: product.src,
																alt: product.alt,
																width: product.width,
																height: product.height,
																caption: product.caption,
															}}
															className="block w-full"
														>
															<div className="relative aspect-[16/10]">
																<Image
																	src={product.src}
																	alt={product.alt}
																	fill
																	sizes="(max-width: 720px) 100vw, 680px"
																	className="object-cover"
																/>
															</div>
														</ZoomableFrame>
														{product.caption ? (
															<figcaption className="px-4 py-2.5 text-[0.74rem] text-[#6E6D68]">
																{product.caption}
															</figcaption>
														) : null}
													</figure>
												) : null}

												{camp || crew ? (
													<div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
														{camp ? (
															<figure className="overflow-hidden bg-[#E1DDD3] sm:col-span-5">
																<ZoomableFrame
																	image={{
																		src: camp.src,
																		alt: camp.alt,
																		width: camp.width,
																		height: camp.height,
																		caption: camp.caption,
																	}}
																	className="block w-full"
																>
																	<div className="relative aspect-[3/4]">
																		<Image
																			src={camp.src}
																			alt={camp.alt}
																			fill
																			sizes="280px"
																			className="object-cover"
																		/>
																	</div>
																</ZoomableFrame>
																{camp.caption ? (
																	<figcaption className="px-3 py-2.5 text-[0.74rem] text-[#6E6D68]">
																		{camp.caption}
																	</figcaption>
																) : null}
															</figure>
														) : null}
														{crew ? (
															<figure className="overflow-hidden bg-[#E1DDD3] sm:col-span-7">
																<ZoomableFrame
																	image={{
																		src: crew.src,
																		alt: crew.alt,
																		width: crew.width,
																		height: crew.height,
																		caption: crew.caption,
																	}}
																	className="block w-full"
																>
																	<div className="relative aspect-[4/3]">
																		<Image
																			src={crew.src}
																			alt={crew.alt}
																			fill
																			sizes="360px"
																			className="object-cover"
																		/>
																	</div>
																</ZoomableFrame>
																{crew.caption ? (
																	<figcaption className="px-3 py-2.5 text-[0.74rem] text-[#6E6D68]">
																		{crew.caption}
																	</figcaption>
																) : null}
															</figure>
														) : null}
													</div>
												) : null}
											</div>
										);
									})()}
								</article>
							) : null}

							{selectedProject.kind === "diy" && selectedProject.diyItems ? (
								<article className="px-6 py-8 sm:px-10 sm:py-10">
									<p className="text-[0.65rem] font-bold uppercase tracking-[0.24em] text-[#6E6D68]">
										MAKE · DIY
									</p>
									<h3 className="mt-3 text-[1.5rem] font-extrabold tracking-tight text-[#1E1E1E]">
										{selectedProject.label}
									</h3>
									<p className="mt-4 text-[0.92rem] italic leading-7 text-[#3A3936]">
										{t("core.diy.lede")}
									</p>
									<div className="mt-6">
										<DiyGrid
											items={selectedProject.diyItems}
											onOpen={onInspectDiy}
										/>
									</div>
								</article>
							) : null}
						</div>

						{prevProject && nextProject ? (
							<div className="flex shrink-0 items-center justify-between border-t border-[#1E1E1E]/10 bg-[#F4F3EF] px-5 py-3 text-[0.64rem] font-bold uppercase tracking-[0.18em] text-[#6E6D68] sm:hidden">
								<button
									type="button"
									onClick={() => onSelectProject(prevProject)}
									className="cursor-pointer text-[#1E1E1E]"
								>
									← {prevProject.label}
								</button>
								<button
									type="button"
									onClick={() => onSelectProject(nextProject)}
									className="cursor-pointer text-[#1E1E1E]"
								>
									{nextProject.label} →
								</button>
							</div>
						) : null}
					</div>
				</div>
			) : null}
		</>
	);
}
