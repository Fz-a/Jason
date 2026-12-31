"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { BriefStore } from "../../lib/brief-types";
import type { GraduateEntry } from "../../lib/graduate-types";
import { useLocale, type Locale } from "../../lib/i18n";
import type { MakeDiyItem } from "../../projects/make-essay";
import { ShowcaseDocument } from "../../projects/UniversityShowcase";
import { BriefDocument } from "../BriefDocument";
import { ZoomableFrame } from "../ImageLightbox";
import type { CssdaProjectItem } from "./catalog";

function GraduateArticle({
	entry,
	section,
	locale,
	highlightsLabel,
	galleryLabel,
}: {
	entry: GraduateEntry;
	section: string;
	locale: Locale;
	highlightsLabel: string;
	galleryLabel: string;
}) {
	const zh = locale === "zh";
	const title = zh ? entry.titleZh || entry.title : entry.title;
	const subtitle = zh ? entry.subtitleZh || entry.subtitle : entry.subtitle;
	const location = zh ? entry.locationZh || entry.location : entry.location;
	const story = zh
		? entry.storyZh.length
			? entry.storyZh
			: entry.story
		: entry.story.length
			? entry.story
			: entry.storyZh;
	const highlights = zh
		? entry.highlightsZh?.length
			? entry.highlightsZh
			: entry.highlights
		: entry.highlights?.length
			? entry.highlights
			: entry.highlightsZh;
	const coverCaption = zh
		? entry.cover.captionZh || entry.cover.caption
		: entry.cover.caption;
	const coverAlt = zh ? entry.cover.altZh || entry.cover.alt : entry.cover.alt;
	const gallery = entry.gallery ?? [];

	return (
		<article className="mx-auto max-w-[46rem] px-6 py-10 sm:px-10 sm:py-12">
			<div className="flex flex-wrap items-center gap-2.5 text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[#6E6D68]">
				<span className="h-[2px] w-5 bg-[#D5C7EA]" />
				<span>{section}</span>
				{location ? (
					<>
						<span className="text-[#1E1E1E]/25">·</span>
						<span>{location}</span>
					</>
				) : null}
			</div>

			<h3 className="mt-4 text-[1.7rem] font-extrabold leading-tight tracking-[-0.025em] text-[#1E1E1E] sm:text-[1.95rem]">
				{title}
			</h3>

			{subtitle ? (
				<p className="mt-2.5 text-[0.96rem] leading-relaxed text-[#6E6D68]">
					{subtitle}
				</p>
			) : null}

			<div className="mt-4 flex flex-wrap items-center gap-2">
				{entry.badges.map((badge) => (
					<span
						key={badge}
						className="border border-[#1E1E1E]/14 bg-[#E1DDD3]/45 px-2.5 py-0.5 font-mono text-[0.58rem] font-bold uppercase tracking-[0.16em] text-[#1E1E1E]"
					>
						{badge}
					</span>
				))}
			</div>

			{/* Crisp full-width cover figure (click to zoom) */}
			<figure className="mt-8 overflow-hidden border border-[#1E1E1E]/10 bg-[#E1DDD3]/55">
				<ZoomableFrame
					image={{
						src: entry.cover.src,
						alt: coverAlt,
						width: entry.cover.width,
						height: entry.cover.height,
						caption: coverCaption,
					}}
					className="block w-full"
				>
					<div className="relative aspect-[16/10] w-full overflow-hidden">
						<Image
							src={entry.cover.src}
							alt={coverAlt}
							fill
							sizes="(max-width: 760px) 100vw, 740px"
							className="object-cover transition duration-700 hover:scale-[1.02]"
						/>
					</div>
				</ZoomableFrame>
				{coverCaption ? (
					<figcaption className="flex items-baseline gap-2.5 bg-[#F4F3EF] px-4 py-3 text-[0.74rem] text-[#6E6D68]">
						<span className="h-[2px] w-3.5 shrink-0 translate-y-[-0.2em] bg-[#D5C7EA]" />
						<span>{coverCaption}</span>
					</figcaption>
				) : null}
			</figure>

			{/* Narrative story */}
			<div className="mt-8 space-y-4">
				{story.map((para, idx) => (
					<p
						key={`${entry.id}-p-${idx}`}
						className="text-[0.96rem] leading-[1.85] text-[#3A3936]"
					>
						{para}
					</p>
				))}
			</div>

			{/* Optional key highlights / awards / takeaways */}
			{highlights && highlights.length > 0 ? (
				<div className="mt-8 border-l-2 border-[#1E1E1E] bg-[#E1DDD3]/42 px-5 py-4">
					<p className="text-[0.6rem] font-extrabold uppercase tracking-[0.22em] text-[#6E6D68]">
						{highlightsLabel}
					</p>
					<ul className="mt-3 space-y-2">
						{highlights.map((item) => (
							<li
								key={item}
								className="flex gap-3 text-[0.9rem] leading-[1.7] text-[#1E1E1E]"
							>
								<span className="mt-[0.65em] h-1.5 w-1.5 shrink-0 bg-[#1E1E1E]" />
								<span>{item}</span>
							</li>
						))}
					</ul>
				</div>
			) : null}

			{/* Adaptive multi-photo gallery (click any photo to zoom) */}
			{gallery.length > 0 ? (
				<div className="mt-10">
					<p className="mb-4 flex items-center gap-2.5 text-[0.62rem] font-bold uppercase tracking-[0.22em] text-[#6E6D68]">
						<span className="h-[2px] w-4 bg-[#D5C7EA]" />
						<span>{galleryLabel}</span>
					</p>
					<div
						className={
							gallery.length === 1
								? "grid grid-cols-1 gap-5"
								: "grid grid-cols-1 gap-5 sm:grid-cols-2"
						}
					>
						{gallery.map((photo, idx) => {
							const pAlt = zh ? photo.altZh || photo.alt : photo.alt;
							const pCap = zh ? photo.captionZh || photo.caption : photo.caption;
							const wideFirst = gallery.length >= 3 && gallery.length % 2 === 1 && idx === 0;
							return (
								<figure
									key={`${photo.src}-${idx}`}
									className={`overflow-hidden border border-[#1E1E1E]/10 bg-[#E1DDD3]/55 ${
										wideFirst ? "sm:col-span-2" : ""
									}`}
								>
									<ZoomableFrame
										image={{
											src: photo.src,
											alt: pAlt,
											width: photo.width,
											height: photo.height,
											caption: pCap,
										}}
										className="block w-full"
									>
										<div
											className={`relative w-full overflow-hidden ${
												gallery.length === 1 || wideFirst
													? "aspect-[16/10]"
													: "aspect-[4/3]"
											}`}
										>
											<Image
												src={photo.src}
												alt={pAlt}
												fill
												sizes={
													gallery.length === 1 || wideFirst ? "740px" : "360px"
												}
												className="object-cover transition duration-500 hover:scale-[1.03]"
											/>
										</div>
									</ZoomableFrame>
									{pCap ? (
										<figcaption className="bg-[#F4F3EF] px-3.5 py-2.5 text-[0.72rem] text-[#6E6D68]">
											{pCap}
										</figcaption>
									) : null}
								</figure>
							);
						})}
					</div>
				</div>
			) : null}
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
		<div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5">
			{items.map((diy) => (
				<button
					key={diy.id}
					type="button"
					onClick={() => onOpen(diy)}
					className="group cursor-pointer overflow-hidden border border-[#1E1E1E]/10 bg-[#E1DDD3]/55 text-left transition duration-300 hover:border-[#1E1E1E]/35"
				>
					<div className="relative aspect-square overflow-hidden bg-[#E1DDD3]">
						<Image
							src={diy.image.src}
							alt={diy.image.alt}
							fill
							sizes="240px"
							className="object-cover transition duration-500 group-hover:scale-[1.04]"
						/>
					</div>
					<div className="bg-[#F4F3EF] px-3.5 py-2.5">
						<p className="truncate text-[0.74rem] font-bold tracking-[0.02em] text-[#1E1E1E]">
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

/**
 * Apple / Swiss Editorial Project Detail Reader.
 * Renders a unified, distraction-free monograph sheet for all 5 content kinds
 * (BriefDocument, ShowcaseDocument, Company, Smart Helmet, DIY Wall) with
 * live reading progress, silky spring entrance, and seamless Prev/Next browsing.
 */
export function CssdaProjectModal({
	catalog,
	briefs,
	project,
	onSelect,
	onInspectDiy,
}: {
	catalog: CssdaProjectItem[];
	briefs: BriefStore;
	project: CssdaProjectItem | null;
	onSelect: (item: CssdaProjectItem | null) => void;
	onInspectDiy: (item: MakeDiyItem) => void;
}) {
	const { locale, t } = useLocale();
	const scrollRef = useRef<HTMLDivElement>(null);
	const [readProgress, setReadProgress] = useState(0);

	const selectedIndex = project
		? catalog.findIndex((c) => c.id === project.id)
		: -1;
	const prevProject =
		selectedIndex >= 0
			? catalog[(selectedIndex - 1 + catalog.length) % catalog.length]
			: null;
	const nextProject =
		selectedIndex >= 0
			? catalog[(selectedIndex + 1) % catalog.length]
			: null;

	// Reset scroll & progress whenever switching projects
	useEffect(() => {
		if (!project) return;
		scrollRef.current?.scrollTo({ top: 0, behavior: "instant" });
		const raf = window.requestAnimationFrame(() => setReadProgress(0));
		return () => window.cancelAnimationFrame(raf);
	}, [project]);

	// Left / Right keyboard navigation inside the open monograph
	useEffect(() => {
		if (!project) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "ArrowLeft" && prevProject) {
				e.preventDefault();
				onSelect(prevProject);
			} else if (e.key === "ArrowRight" && nextProject) {
				e.preventDefault();
				onSelect(nextProject);
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [project, prevProject, nextProject, onSelect]);

	if (!project) return null;

	const handleScroll = () => {
		const el = scrollRef.current;
		if (!el) return;
		const max = el.scrollHeight - el.clientHeight;
		setReadProgress(max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 0);
	};

	const hasBriefDoc = Boolean(briefs[project.id]);
	const counterStr = `${String(selectedIndex + 1).padStart(2, "0")} / ${String(catalog.length).padStart(2, "0")}`;

	return (
		<div className="cssda-modal-backdrop fixed inset-0 z-50 flex items-end justify-center bg-[#1E1E1E]/55 p-0 backdrop-blur-[4px] sm:items-center sm:p-6 lg:p-8">
			{/* Backdrop hit area */}
			<button
				type="button"
				aria-label={t("journey.close")}
				className="absolute inset-0 cursor-pointer border-0 bg-transparent"
				onClick={() => onSelect(null)}
			/>

			<div
				role="dialog"
				aria-modal="true"
				aria-label={project.label}
				className="cssda-modal-sheet relative z-10 flex h-[92svh] w-full max-w-[54rem] flex-col overflow-hidden border border-[#1E1E1E]/12 bg-[#F4F3EF] shadow-[0_32px_96px_rgba(30,30,30,0.24)] sm:h-auto sm:max-h-[90vh]"
			>
				{/* Ultra-thin 2px reading progress hairline */}
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[2px] bg-[#1E1E1E]/6"
				>
					<div
						className="h-full bg-[#1E1E1E]/75 transition-[width] duration-100 ease-out"
						style={{ width: `${readProgress * 100}%` }}
					/>
				</div>

				{/* Apple-minimal Floating Reader Chrome (h-[58px], clean circular icon controls) */}
				<header className="flex h-[58px] shrink-0 items-center justify-between gap-4 border-b border-[#1E1E1E]/10 bg-[#F4F3EF]/95 px-5 backdrop-blur-md sm:px-8">
					<div className="flex min-w-0 items-center gap-3">
						<span
							aria-hidden="true"
							className="h-2 w-2 shrink-0 bg-[#D5C7EA]"
						/>
						<span className="shrink-0 font-mono text-[0.62rem] font-bold tracking-[0.14em] text-[#6E6D68]">
							{counterStr}
						</span>
						<span className="text-[#1E1E1E]/20">/</span>
						<p className="truncate text-[0.72rem] font-bold tracking-[0.04em] text-[#1E1E1E]">
							{project.label}
						</p>
						<span className="hidden shrink-0 text-[0.62rem] font-medium text-[#6E6D68] sm:inline">
							· {project.section}
						</span>
					</div>

					<div className="flex shrink-0 items-center gap-1.5">
						{prevProject && nextProject ? (
							<>
								<button
									type="button"
									onClick={() => onSelect(prevProject)}
									title={prevProject.label}
									aria-label={t("cssda.grid.prev")}
									className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#1E1E1E]/14 text-[#1E1E1E]/75 transition hover:border-[#1E1E1E] hover:bg-[#1E1E1E] hover:text-[#F4F3EF]"
								>
									<svg
										width="13"
										height="13"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="2.1"
										strokeLinecap="round"
										strokeLinejoin="round"
									>
										<path d="m15 18-6-6 6-6" />
									</svg>
								</button>
								<button
									type="button"
									onClick={() => onSelect(nextProject)}
									title={nextProject.label}
									aria-label={t("cssda.grid.next")}
									className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#1E1E1E]/14 text-[#1E1E1E]/75 transition hover:border-[#1E1E1E] hover:bg-[#1E1E1E] hover:text-[#F4F3EF]"
								>
									<svg
										width="13"
										height="13"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="2.1"
										strokeLinecap="round"
										strokeLinejoin="round"
									>
										<path d="m9 18 6-6-6-6" />
									</svg>
								</button>
								<span
									aria-hidden="true"
									className="mx-1 hidden h-4 w-px bg-[#1E1E1E]/12 sm:block"
								/>
							</>
						) : null}

						<button
							type="button"
							onClick={() => onSelect(null)}
							aria-label={t("journey.close")}
							className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#1E1E1E]/18 bg-[#1E1E1E] text-[#F4F3EF] transition hover:opacity-80"
						>
							<svg
								width="13"
								height="13"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2.2"
								strokeLinecap="round"
							>
								<path d="M18 6 6 18M6 6l12 12" />
							</svg>
						</button>
					</div>
				</header>

				{/* Smooth Scrollable Monograph Body (Strictly Mutually Exclusive Content Renderer) */}
				<div
					ref={scrollRef}
					onScroll={handleScroll}
					className="cssda-reader-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain"
				>
					<div key={project.id} className="cssda-fade-glide">
						{project.kind === "graduate" && project.graduateEntry ? (
							<GraduateArticle
								entry={project.graduateEntry}
								section={project.section}
								locale={locale}
								highlightsLabel={t("cssda.graduate.highlights")}
								galleryLabel={t("cssda.graduate.gallery")}
							/>
						) : hasBriefDoc ? (
							<BriefDocument doc={briefs[project.id]} />
						) : project.showcase ? (
							<ShowcaseDocument
								item={project.showcase}
								sectionLabel={project.section}
								embedded
								className="shadow-none"
							/>
						) : project.kind === "company" && project.body ? (
							<article className="mx-auto max-w-[44rem] px-6 py-10 sm:px-10 sm:py-12">
								<div className="flex flex-wrap items-center gap-2.5 text-[0.62rem] font-bold uppercase tracking-[0.22em] text-[#6E6D68]">
									<span className="h-[2px] w-5 bg-[#D5C7EA]" />
									<span>{project.section}</span>
									<span className="text-[#1E1E1E]/25">·</span>
									<span>{project.badges.join(" / ")}</span>
								</div>
								<h3 className="mt-4 text-[1.7rem] font-extrabold leading-tight tracking-[-0.025em] text-[#1E1E1E] sm:text-[1.95rem]">
									{project.label}
								</h3>
								{project.subtitle && project.subtitle !== project.label ? (
									<p className="mt-2 text-[0.94rem] text-[#6E6D68]">
										{project.subtitle}
									</p>
								) : null}

								{project.imageSrc ? (
									<figure className="mt-7 overflow-hidden border border-[#1E1E1E]/10 bg-[#E1DDD3]/60">
										<ZoomableFrame
											image={{
												src: project.imageSrc,
												alt: project.imageAlt,
											}}
											className="block w-full"
										>
											<div className="relative aspect-[16/10] w-full overflow-hidden">
												<Image
													src={project.imageSrc}
													alt={project.imageAlt}
													fill
													sizes="720px"
													className="object-cover transition duration-700 hover:scale-[1.02]"
												/>
											</div>
										</ZoomableFrame>
									</figure>
								) : null}

								<div className="mt-8 space-y-4">
									{project.body.map((line) => (
										<p
											key={line.slice(0, 28)}
											className="text-[0.95rem] leading-[1.82] text-[#3A3936]"
										>
											{line}
										</p>
									))}
								</div>
							</article>
						) : project.kind === "helmet" ? (
							<article className="mx-auto max-w-[46rem] px-6 py-10 sm:px-10 sm:py-12">
								<div className="flex items-center gap-2.5 text-[0.62rem] font-bold uppercase tracking-[0.22em] text-[#6E6D68]">
									<span className="h-[2px] w-5 bg-[#D5C7EA]" />
									<span>
										{project.section} · {t("core.collection")}
									</span>
								</div>
								<h3 className="mt-4 text-[1.7rem] font-extrabold leading-tight tracking-[-0.025em] text-[#1E1E1E] sm:text-[1.95rem]">
									{project.label}
								</h3>
								{project.pull ? (
									<blockquote className="mt-6 border-l-2 border-[#1E1E1E] bg-[#E1DDD3]/45 py-3 pl-5 pr-4 text-[1.02rem] font-medium leading-8 text-[#1E1E1E]">
										{project.pull}
									</blockquote>
								) : null}
								<div className="mt-6 space-y-3.5">
									{project.body?.map((line) => (
										<p
											key={line.slice(0, 28)}
											className="text-[0.95rem] leading-[1.82] text-[#3A3936]"
										>
											{line}
										</p>
									))}
								</div>

								{(() => {
									const [product, camp, crew] = project.helmetImages ?? [];
									return (
										<div className="mt-9 space-y-6">
											{product ? (
												<figure className="overflow-hidden border border-[#1E1E1E]/10 bg-[#E1DDD3]/55">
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
																sizes="(max-width: 720px) 100vw, 720px"
																className="object-cover"
															/>
														</div>
													</ZoomableFrame>
													{product.caption ? (
														<figcaption className="bg-[#F4F3EF] px-4 py-2.5 text-[0.74rem] text-[#6E6D68]">
															{product.caption}
														</figcaption>
													) : null}
												</figure>
											) : null}

											{camp || crew ? (
												<div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
													{camp ? (
														<figure className="overflow-hidden border border-[#1E1E1E]/10 bg-[#E1DDD3]/55 sm:col-span-5">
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
																		sizes="300px"
																		className="object-cover"
																	/>
																</div>
															</ZoomableFrame>
															{camp.caption ? (
																<figcaption className="bg-[#F4F3EF] px-3.5 py-2.5 text-[0.74rem] text-[#6E6D68]">
																	{camp.caption}
																</figcaption>
															) : null}
														</figure>
													) : null}
													{crew ? (
														<figure className="overflow-hidden border border-[#1E1E1E]/10 bg-[#E1DDD3]/55 sm:col-span-7">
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
																		sizes="400px"
																		className="object-cover"
																	/>
																</div>
															</ZoomableFrame>
															{crew.caption ? (
																<figcaption className="bg-[#F4F3EF] px-3.5 py-2.5 text-[0.74rem] text-[#6E6D68]">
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
						) : project.kind === "diy" && project.diyItems ? (
							<article className="mx-auto max-w-[46rem] px-6 py-10 sm:px-10 sm:py-12">
								<div className="flex items-center gap-2.5 text-[0.62rem] font-bold uppercase tracking-[0.22em] text-[#6E6D68]">
									<span className="h-[2px] w-5 bg-[#D5C7EA]" />
									<span>{project.section}</span>
								</div>
								<h3 className="mt-4 text-[1.7rem] font-extrabold leading-tight tracking-[-0.025em] text-[#1E1E1E] sm:text-[1.95rem]">
									{project.label}
								</h3>
								<p className="mt-3 text-[0.92rem] leading-7 text-[#5C5B56]">
									{t("core.diy.lede")}
								</p>
								<div className="mt-7">
									<DiyGrid items={project.diyItems} onOpen={onInspectDiy} />
								</div>
							</article>
						) : null}

						{/* Seamless Editorial Next / Previous Sign-Off at Bottom of Brief */}
						{prevProject && nextProject ? (
							<nav
								aria-label={
									locale === "zh" ? "项目切换导航" : "Project navigation"
								}
								className="grid grid-cols-2 border-t border-[#1E1E1E]/10 bg-[#E1DDD3]/45"
							>
								<button
									type="button"
									onClick={() => onSelect(prevProject)}
									className="group flex cursor-pointer flex-col items-start gap-1 border-r border-[#1E1E1E]/10 px-5 py-5 text-left transition-colors hover:bg-[#E1DDD3]/80 sm:px-8 sm:py-6"
								>
									<span className="text-[0.58rem] font-bold uppercase tracking-[0.22em] text-[#6E6D68]">
										{t("cssda.grid.prev")}
									</span>
									<span className="line-clamp-1 text-[0.82rem] font-bold text-[#1E1E1E] transition-transform duration-200 group-hover:-translate-x-0.5">
										{prevProject.label}
									</span>
								</button>

								<button
									type="button"
									onClick={() => onSelect(nextProject)}
									className="group flex cursor-pointer flex-col items-end gap-1 px-5 py-5 text-right transition-colors hover:bg-[#E1DDD3]/80 sm:px-8 sm:py-6"
								>
									<span className="text-[0.58rem] font-bold uppercase tracking-[0.22em] text-[#6E6D68]">
										{t("cssda.grid.next")}
									</span>
									<span className="line-clamp-1 text-[0.82rem] font-bold text-[#1E1E1E] transition-transform duration-200 group-hover:translate-x-0.5">
										{nextProject.label}
									</span>
								</button>
							</nav>
						) : null}
					</div>
				</div>
			</div>
		</div>
	);
}
