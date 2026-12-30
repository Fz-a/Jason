"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { BriefStore } from "../../lib/brief-types";
import { useLocale } from "../../lib/i18n";
import { imageFocusStyle } from "../../lib/image-focus";
import type { MakeDiyItem } from "../../projects/make-essay";
import type { ProjectCatalogGroup } from "../../projects/project-catalog";
import { matchesProjectQuery, type CssdaProjectItem } from "./catalog";
import { CssdaProjectModal } from "./CssdaProjectModal";
import { Reveal } from "./Reveal";

const FILTER_TABS: { id: "all" | ProjectCatalogGroup; labelKey: string }[] = [
	{ id: "all", labelKey: "cssda.filter.all" },
	{ id: "work", labelKey: "cssda.filter.work" },
	{ id: "companies", labelKey: "cssda.filter.companies" },
	{ id: "university", labelKey: "cssda.filter.university" },
	{ id: "diy", labelKey: "cssda.filter.diy" },
	{ id: "society", labelKey: "cssda.filter.society" },
];

function ProjectCard({
	item,
	onOpen,
	viewLabel,
	flagshipLabel,
	caseStudyLabel,
}: {
	item: CssdaProjectItem;
	onOpen: (item: CssdaProjectItem) => void;
	viewLabel: string;
	flagshipLabel: string;
	caseStudyLabel: string;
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
					<div className="cssda-card-overlay-top flex items-center justify-between text-[0.6rem] font-bold uppercase tracking-[0.18em] text-white/85">
						<span className="truncate pr-2">
							{item.section.toUpperCase()} · {item.tagLabel}
						</span>
						<span className="inline-flex h-6 w-6 shrink-0 items-center justify-center border border-white/35 text-[0.7rem]">
							↗
						</span>
					</div>

					<div className="cssda-card-overlay-center flex items-center justify-center">
						<span className="whitespace-nowrap text-[0.72rem] font-bold uppercase tracking-[0.3em] text-white">
							{viewLabel}
						</span>
					</div>

					<div className="cssda-card-overlay-bottom flex items-center justify-between text-[0.58rem] uppercase tracking-[0.16em] text-white/65">
						<span>{item.badges.join(" · ")}</span>
						<span className="whitespace-nowrap">
							{item.starred ? flagshipLabel : caseStudyLabel}
						</span>
					</div>
				</div>
			</button>

			{/* Fixed-height card footer (48px) guarantees zero vertical shift across EN <-> ZH */}
			<div className="mt-4 h-[48px]">
				<div className="flex h-[22px] items-center justify-between gap-3">
					<button
						type="button"
						onClick={() => onOpen(item)}
						className="min-w-0 cursor-pointer truncate text-left text-[0.8rem] font-extrabold uppercase leading-[22px] tracking-[0.06em] text-[#1E1E1E] transition-opacity hover:opacity-70"
					>
						{item.label}
					</button>
					{item.starred ? (
						<span
							title={flagshipLabel}
							className="shrink-0 text-[0.68rem] text-[#1E1E1E]/65"
						>
							★
						</span>
					) : null}
				</div>

				<div className="mt-1.5 flex h-[18px] items-center gap-x-2 overflow-hidden whitespace-nowrap text-[0.62rem] font-semibold uppercase leading-[18px] tracking-[0.12em] text-[#6E6D68]">
					<span className="shrink-0 text-[#1E1E1E]/80">{item.section}</span>
					<span className="shrink-0 text-[#1E1E1E]/25">·</span>
					<span className="truncate">{item.badges.join(" / ")}</span>
				</div>
			</div>
		</article>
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
	const [activeGroup, setActiveGroup] = useState<"all" | ProjectCatalogGroup>(
		"all",
	);
	const [showAll, setShowAll] = useState(false);

	// Featured row: top 3 flagship builds
	const highlightRow = useMemo(() => {
		const starred = catalog.filter((item) => item.starred);
		return (starred.length >= 3 ? starred : catalog).slice(0, 3);
	}, [catalog]);

	const excludedInDefaultAll = useMemo(
		() => new Set(highlightRow.map((i) => i.id)),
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

	return (
		<>
			{/* Section 1: FEATURED WORKS (Top 3 flagship products) */}
			{!searchQuery.trim() && highlightRow.length > 0 ? (
				<section
					id="featured"
					className="scroll-mt-24 mx-auto w-full max-w-[1260px] px-5 pb-24 pt-4 sm:px-8 lg:px-10 lg:pb-28"
				>
					<div className="mb-12 flex min-h-[34px] items-center justify-between">
						<a href="#projects" className="cssda-section-heading">
							<span>{t("cssda.grid.featured")}</span>
							<span
								aria-hidden
								className="text-[0.95rem] font-normal tracking-normal"
							>
								→
							</span>
						</a>
					</div>

					<div className="grid grid-cols-1 gap-x-10 gap-y-14 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-14 xl:gap-x-20">
						{highlightRow.map((item, idx) => (
							<Reveal key={item.key} delayMs={idx * 80}>
								<ProjectCard
									item={item}
									onOpen={onSelectProject}
									viewLabel={t("cssda.grid.view")}
									flagshipLabel={t("cssda.grid.flagship")}
									caseStudyLabel={t("cssda.grid.caseStudy")}
								/>
							</Reveal>
						))}
					</div>
				</section>
			) : null}

			{/* Section 2: MORE WORKS / FILTERED ARCHIVE GRID */}
			<section
				id="projects"
				className="scroll-mt-24 mx-auto w-full max-w-[1260px] px-5 pb-20 pt-2 sm:px-8 lg:px-10 lg:pb-24"
			>
				<div className="mb-12 flex min-h-[34px] flex-col gap-6 md:flex-row md:items-center md:justify-between">
					<div className="flex flex-wrap items-center gap-4">
						<h2 className="cssda-section-heading">
							<span>
								{isDefaultAllView
									? t("cssda.grid.more")
									: t("cssda.grid.selected")}
							</span>
							<span
								aria-hidden
								className="text-[0.95rem] font-normal tracking-normal"
							>
								→
							</span>
						</h2>
						{searchQuery.trim() ? (
							<button
								type="button"
								onClick={onClearSearch}
								className="cursor-pointer whitespace-nowrap text-[0.64rem] font-bold uppercase tracking-[0.2em] text-[#6E6D68] underline underline-offset-4 hover:text-[#1E1E1E]"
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
									className={`cursor-pointer whitespace-nowrap pb-0.5 text-[0.66rem] font-bold uppercase tracking-[0.18em] transition ${
										active
											? "border-b-2 border-[#1E1E1E] text-[#1E1E1E]"
											: "text-[#6E6D68] hover:text-[#1E1E1E]"
									}`}
								>
									{t(tab.labelKey)}
									<span className="ml-1 font-mono text-[0.58rem] opacity-55">
										{groupCounts[tab.id] ?? 0}
									</span>
								</button>
							);
						})}
					</div>
				</div>

				{visibleProjects.length === 0 ? (
					<div className="bg-[#E1DDD3]/60 px-8 py-16 text-center">
						<p className="text-[0.76rem] font-bold uppercase tracking-[0.22em] text-[#1E1E1E]">
							{t("cssda.grid.empty")}
						</p>
						<button
							type="button"
							onClick={() => {
								setActiveGroup("all");
								onClearSearch();
							}}
							className="mt-4 cursor-pointer text-[0.7rem] font-bold uppercase tracking-[0.2em] text-[#6E6D68] underline underline-offset-4 hover:text-[#1E1E1E]"
						>
							{t("cssda.grid.reset")}
						</button>
					</div>
				) : (
					<div
						key={`${activeGroup}-${searchQuery.trim()}`}
						className="cssda-fade-glide grid grid-cols-1 gap-x-10 gap-y-16 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-14 lg:gap-y-20 xl:gap-x-20"
					>
						{visibleProjects.map((item, idx) => (
							<Reveal key={item.key} delayMs={(idx % 3) * 70}>
								<ProjectCard
									item={item}
									onOpen={onSelectProject}
									viewLabel={t("cssda.grid.view")}
									flagshipLabel={t("cssda.grid.flagship")}
									caseStudyLabel={t("cssda.grid.caseStudy")}
								/>
							</Reveal>
						))}
					</div>
				)}

				{/* Show More / Show Less + Full Archive link */}
				<div className="mt-20 flex min-h-[36px] flex-wrap items-center justify-center gap-10">
					{isDefaultAllView && remainingCount > 0 ? (
						<button
							type="button"
							onClick={() => setShowAll(true)}
							className="cssda-lilac-tag cursor-pointer px-2 py-1 text-[0.74rem] font-extrabold uppercase tracking-[0.24em] text-[#1E1E1E]"
						>
							<span>
								{t("cssda.grid.showMore")} ({remainingCount})
							</span>
							<span
								aria-hidden
								className="text-[0.95rem] font-normal tracking-normal"
							>
								↓
							</span>
						</button>
					) : isDefaultAllView && showAll && filteredProjects.length > 12 ? (
						<button
							type="button"
							onClick={() => setShowAll(false)}
							className="cssda-lilac-tag cursor-pointer px-2 py-1 text-[0.74rem] font-extrabold uppercase tracking-[0.24em] text-[#1E1E1E]"
						>
							<span>{t("cssda.grid.showLess")}</span>
							<span
								aria-hidden
								className="text-[0.95rem] font-normal tracking-normal"
							>
								↑
							</span>
						</button>
					) : null}

					<Link
						href="/archive/"
						className="whitespace-nowrap text-[0.68rem] font-bold uppercase tracking-[0.2em] text-[#6E6D68] underline underline-offset-4 transition hover:text-[#1E1E1E]"
					>
						{t("cssda.grid.archive")}
					</Link>
				</div>
			</section>

			{/* Decoupled Editorial Project Reader Modal */}
			<CssdaProjectModal
				catalog={catalog}
				briefs={briefs}
				project={selectedProject}
				onSelect={onSelectProject}
				onInspectDiy={onInspectDiy}
			/>
		</>
	);
}
