"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { GateLock } from "../components/GateLock";
import {
	buildGraduateCatalog,
	GRADUATE_CATEGORY_META,
	matchesProjectQuery,
	type CssdaProjectItem,
} from "../components/cssda/catalog";
import { CssdaProjectModal } from "../components/cssda/CssdaProjectModal";
import { LocaleToggle } from "../components/cssda/LocaleToggle";
import { lockGate } from "../lib/gate";
import type { GraduateCategory } from "../lib/graduate-types";
import { useLocale } from "../lib/i18n";

const CATEGORY_ORDER: readonly GraduateCategory[] = [
	"competition",
	"talk",
	"research",
	"milestone",
];

function PrivateGraduateGallery() {
	const { locale, t } = useLocale();
	const [activeCategory, setActiveCategory] = useState<
		"all" | GraduateCategory
	>("all");
	const [query, setQuery] = useState("");
	const [selected, setSelected] = useState<CssdaProjectItem | null>(null);

	const catalog = useMemo(() => buildGraduateCatalog(locale), [locale]);

	const counts = useMemo(() => {
		const map: Record<string, number> = { all: catalog.length };
		for (const item of catalog) {
			const cat = item.graduateEntry?.category;
			if (cat) map[cat] = (map[cat] ?? 0) + 1;
		}
		return map;
	}, [catalog]);

	const visible = useMemo(() => {
		const byCategory =
			activeCategory === "all"
				? catalog
				: catalog.filter(
						(item) => item.graduateEntry?.category === activeCategory,
					);
		if (!query.trim()) return byCategory;
		return byCategory.filter((item) => matchesProjectQuery(item, query));
	}, [catalog, activeCategory, query]);

	// Keep open modal synced across language switches and scoped to visible list
	const activeItem = useMemo(
		() =>
			selected ? (visible.find((c) => c.id === selected.id) ?? null) : null,
		[visible, selected],
	);

	// Lock body scroll & Escape-to-close when monograph modal is open
	useEffect(() => {
		if (!activeItem) return;
		const prev = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") setSelected(null);
		};
		window.addEventListener("keydown", onKey);
		return () => {
			document.body.style.overflow = prev;
			window.removeEventListener("keydown", onKey);
		};
	}, [activeItem]);

	const zh = locale === "zh";

	return (
		<div className="cssda-page min-h-screen bg-[#F4F3EF] text-[#1E1E1E]">
			{/* Unified Warm-Stone Sticky Header */}
			<header className="sticky top-0 z-40 border-b border-[#1E1E1E]/10 bg-[#F4F3EF]/92 backdrop-blur-md">
				<div className="mx-auto flex h-[76px] w-full max-w-[1260px] items-center justify-between px-5 sm:px-8 lg:px-10">
					<div className="flex items-center gap-3.5">
						<Link
							href="/"
							aria-label={t("archive.back")}
							className="relative h-[26px] w-[26px] shrink-0 transition-transform duration-300 hover:scale-105"
						>
							<Image
								src="/art/jason-logo.webp"
								alt="Jason Chen logo"
								fill
								sizes="26px"
								className="object-contain"
							/>
						</Link>
						<div className="min-w-0">
							<p className="flex items-center gap-1.5 text-[0.58rem] font-bold uppercase tracking-[0.22em] text-[#6E6D68]">
								<span className="inline-block h-1.5 w-3 bg-[#D5C7EA]" />
								<span>
									{zh ? "私密空间 · 仅个人可见" : "PRIVATE SPACE · PERSONAL"}
								</span>
							</p>
							<h1 className="mt-0.5 truncate text-[1.05rem] font-extrabold tracking-[-0.02em] text-[#1E1E1E]">
								{zh ? "研途纪事" : "Graduate Log"}
							</h1>
						</div>
					</div>

					<div className="flex shrink-0 items-center gap-2.5 sm:gap-3.5">
						<LocaleToggle />
						<button
							type="button"
							onClick={() => {
								setSelected(null);
								lockGate();
							}}
							title={zh ? "重新锁定私密空间" : "Lock private space"}
							className="cursor-pointer whitespace-nowrap border border-[#1E1E1E]/18 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-[#6E6D68] transition-colors hover:border-[#1E1E1E] hover:text-[#1E1E1E]"
						>
							{zh ? "锁定" : "LOCK"}
						</button>
						<Link
							href="/"
							className="cssda-lilac-tag whitespace-nowrap px-1.5 py-0.5 text-[0.66rem] font-extrabold uppercase tracking-[0.22em] text-[#1E1E1E]"
						>
							<span>← {t("archive.back")}</span>
						</Link>
					</div>
				</div>
			</header>

			<main className="mx-auto w-full max-w-[1260px] px-5 pb-24 pt-12 sm:px-8 lg:px-10">
				{/* Top Editorial Intro + Category Filters + Quick Search */}
				<div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
					<div>
						<h2 className="cssda-section-heading">
							<span>{zh ? "研究生阶段记录" : "GRADUATE CHRONICLE"}</span>
							<span
								aria-hidden
								className="text-[0.95rem] font-normal tracking-normal"
							>
								→
							</span>
						</h2>
						<p className="mt-4 max-w-[34rem] text-[0.86rem] leading-7 text-[#5C5B56]">
							{zh
								? "记录研究生阶段的比赛、课程讲解、科研实验与重要瞬间——仅在口令解锁后的私有空间内可见。"
								: "Personal archive of graduate-school competitions, class talks, field experiments, and milestones — accessible only inside this password-gated space."}
						</p>
					</div>

					<div className="flex flex-col gap-4 sm:items-end">
						<div className="flex flex-wrap items-center gap-x-5 gap-y-2">
							<button
								type="button"
								onClick={() => setActiveCategory("all")}
								className={`cursor-pointer whitespace-nowrap pb-0.5 text-[0.66rem] font-bold uppercase tracking-[0.18em] transition ${
									activeCategory === "all"
										? "border-b-2 border-[#1E1E1E] text-[#1E1E1E]"
										: "text-[#6E6D68] hover:text-[#1E1E1E]"
								}`}
							>
								{zh ? "全部" : "ALL"}
								<span className="ml-1 font-mono text-[0.58rem] opacity-55">
									{counts.all ?? 0}
								</span>
							</button>
							{CATEGORY_ORDER.map((cat) => {
								const meta = GRADUATE_CATEGORY_META[cat];
								const active = activeCategory === cat;
								return (
									<button
										key={cat}
										type="button"
										onClick={() => setActiveCategory(cat)}
										className={`cursor-pointer whitespace-nowrap pb-0.5 text-[0.66rem] font-bold uppercase tracking-[0.18em] transition ${
											active
												? "border-b-2 border-[#1E1E1E] text-[#1E1E1E]"
												: "text-[#6E6D68] hover:text-[#1E1E1E]"
										}`}
									>
										{zh ? meta.tabZh : meta.tabEn}
										<span className="ml-1 font-mono text-[0.58rem] opacity-55">
											{counts[cat] ?? 0}
										</span>
									</button>
								);
							})}
						</div>

						<div className="relative w-full sm:w-[15rem]">
							<input
								type="search"
								value={query}
								onChange={(e) => setQuery(e.target.value)}
								placeholder={
									zh
										? "检索地点、日期或关键词..."
										: "Filter by place, date, topic..."
								}
								className="w-full border-b border-[#1E1E1E]/20 bg-transparent py-1 pr-6 text-[0.74rem] text-[#1E1E1E] placeholder:text-[#6E6D68]/70 outline-none transition-colors focus:border-[#1E1E1E]"
							/>
							{query ? (
								<button
									type="button"
									aria-label={zh ? "清空筛选" : "Clear filter"}
									onClick={() => setQuery("")}
									className="absolute right-0 top-1/2 -translate-y-1/2 cursor-pointer px-1 text-[0.72rem] text-[#6E6D68] hover:text-[#1E1E1E]"
								>
									×
								</button>
							) : null}
						</div>
					</div>
				</div>

				{/* Clickable Editorial Gallery Grid */}
				{visible.length === 0 ? (
					<div className="border border-[#1E1E1E]/10 bg-[#E1DDD3]/45 px-8 py-16 text-center">
						<p className="text-[0.76rem] font-extrabold uppercase tracking-[0.22em] text-[#1E1E1E]">
							{query.trim()
								? zh
									? "未找到匹配的研途记录"
									: "NO MATCHING ENTRIES"
								: t("cssda.graduate.emptyTitle")}
						</p>
						<p className="mx-auto mt-3 max-w-md text-[0.84rem] leading-7 text-[#5C5B56]">
							{query.trim()
								? zh
									? "尝试换一个关键词或清空筛选条件。"
									: "Try another keyword or clear the active filter."
								: t("cssda.graduate.emptyBody")}
						</p>
					</div>
				) : (
					<div
						key={`${activeCategory}:${query.trim()}`}
						className="cssda-fade-glide grid grid-cols-1 gap-x-10 gap-y-14 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-14"
					>
						{visible.map((item) => (
							<article key={item.key} className="cssda-card group flex flex-col">
								<button
									type="button"
									onClick={() => setSelected(item)}
									className="cssda-card-thumb block w-full cursor-pointer text-left focus:outline-none"
								>
									<Image
										src={item.imageSrc}
										alt={item.imageAlt}
										fill
										sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 380px"
										className="cssda-card-img object-cover"
									/>
									<div className="cssda-card-overlay flex flex-col justify-between p-4 text-white sm:p-5">
										<div className="cssda-card-overlay-top flex items-center justify-between text-[0.6rem] font-bold uppercase tracking-[0.18em] text-white/85">
											<span className="truncate pr-2">
												{item.graduateEntry?.date} · {item.tagLabel}
											</span>
											<span className="inline-flex h-6 w-6 shrink-0 items-center justify-center border border-white/35 text-[0.7rem]">
												↗
											</span>
										</div>
										<div className="cssda-card-overlay-center flex items-center justify-center">
											<span className="whitespace-nowrap text-[0.72rem] font-bold uppercase tracking-[0.3em] text-white">
												{t("cssda.grid.view")}
											</span>
										</div>
										<div className="cssda-card-overlay-bottom flex items-center justify-between text-[0.58rem] uppercase tracking-[0.16em] text-white/65">
											<span>{item.badges.join(" · ")}</span>
											<span className="whitespace-nowrap">
												{zh ? "私有记录" : "PRIVATE LOG"}
											</span>
										</div>
									</div>
								</button>

								<div className="mt-4 h-[48px]">
									<div className="flex h-[22px] items-center justify-between gap-3">
										<button
											type="button"
											onClick={() => setSelected(item)}
											className="min-w-0 cursor-pointer truncate text-left text-[0.82rem] font-extrabold leading-[22px] tracking-[0.04em] text-[#1E1E1E] transition-opacity hover:opacity-70"
										>
											{item.label}
										</button>
									</div>
									<div className="mt-1.5 flex h-[18px] items-center gap-x-2 overflow-hidden whitespace-nowrap text-[0.62rem] font-semibold uppercase leading-[18px] tracking-[0.12em] text-[#6E6D68]">
										<span className="shrink-0 text-[#1E1E1E]/80">
											{item.section}
										</span>
									</div>
								</div>
							</article>
						))}
					</div>
				)}
			</main>

			<footer className="border-t border-[#1E1E1E]/10 bg-[#F4F3EF] py-8 text-center text-[0.64rem] font-bold uppercase tracking-[0.22em] text-[#6E6D68]">
				JASON CHEN © 2026 · PRIVATE ARCHIVE
			</footer>

			{/* Same Silky Editorial Monograph Reader Modal (scoped to active filter) */}
			<CssdaProjectModal
				catalog={visible}
				briefs={{}}
				project={activeItem}
				onSelect={setSelected}
				onInspectDiy={() => {}}
			/>
		</div>
	);
}

export default function GraduatePage() {
	const { locale } = useLocale();
	const zh = locale === "zh";

	return (
		<GateLock
			kicker={zh ? "私密空间 · 需口令" : "PRIVATE SPACE · LOCKED"}
			title={zh ? "研途纪事" : "Graduate Log"}
		>
			<PrivateGraduateGallery />
		</GateLock>
	);
}
