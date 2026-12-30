"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import briefsStore from "../../../content/briefs.json";
import type { BriefStore } from "../../lib/brief-types";
import { useLocale } from "../../lib/i18n";
import type { MakeDiyItem } from "../../projects/make-essay";
import { GatePrompt } from "../GatePrompt";
import { TerminalSection } from "../terminal/TerminalSection";
import {
	buildCssdaCatalog,
	matchesProjectQuery,
	type CssdaProjectItem,
} from "./catalog";
import { CssdaEditorialBanner } from "./CssdaEditorialBanner";
import { CssdaFooter } from "./CssdaFooter";
import { CssdaHeader } from "./CssdaHeader";
import { CssdaHero } from "./CssdaHero";
import { CssdaProjectGrid } from "./CssdaProjectGrid";

const BRIEF_SEED = briefsStore as BriefStore;

export function CssdaHome() {
	const { locale, t } = useLocale();
	const router = useRouter();
	const [briefs, setBriefs] = useState<BriefStore>(() => BRIEF_SEED);
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedProject, setSelectedProject] =
		useState<CssdaProjectItem | null>(null);
	const [diyFocus, setDiyFocus] = useState<MakeDiyItem | null>(null);
	const [terminalOpen, setTerminalOpen] = useState(false);
	const [pendingGateHref, setPendingGateHref] = useState<string | null>(null);

	// Live-refresh Studio edits only in dev (production static export bundles briefs.json directly)
	const refreshBriefs = useCallback(() => {
		if (process.env.NODE_ENV !== "development") return;
		fetch("/api/briefs/", { cache: "no-store" })
			.then((r) => (r.ok ? r.json() : null))
			.then((data) => {
				if (data && typeof data === "object" && !Array.isArray(data)) {
					setBriefs(data as BriefStore);
				}
			})
			.catch(() => {});
	}, []);

	useEffect(() => {
		refreshBriefs();
	}, [refreshBriefs]);

	useEffect(() => {
		if (selectedProject) refreshBriefs();
	}, [selectedProject, refreshBriefs]);

	// Single unified Escape + body scroll-lock controller for all modals
	const anyModalOpen = Boolean(selectedProject || diyFocus || terminalOpen);
	useEffect(() => {
		if (!anyModalOpen) return;
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		const onKey = (e: KeyboardEvent) => {
			if (e.key !== "Escape") return;
			if (diyFocus) setDiyFocus(null);
			else if (selectedProject) setSelectedProject(null);
			else if (terminalOpen) setTerminalOpen(false);
		};
		window.addEventListener("keydown", onKey);
		return () => {
			document.body.style.overflow = prevOverflow;
			window.removeEventListener("keydown", onKey);
		};
	}, [anyModalOpen, diyFocus, selectedProject, terminalOpen]);

	const catalog = useMemo(
		() => buildCssdaCatalog(t, briefs, locale),
		[t, briefs, locale],
	);

	const searchMatchCount = useMemo(
		() => catalog.filter((item) => matchesProjectQuery(item, searchQuery)).length,
		[catalog, searchQuery],
	);

	return (
		<div className="cssda-page min-h-screen">
			<CssdaHeader
				searchQuery={searchQuery}
				matchCount={searchMatchCount}
				onSearchChange={setSearchQuery}
				onRequestGate={setPendingGateHref}
				onOpenTerminal={() => setTerminalOpen(true)}
			/>

			<main>
				<CssdaHero
					onFilterCapability={(query) => {
						setSearchQuery(query);
						window.requestAnimationFrame(() => {
							document
								.getElementById("projects")
								?.scrollIntoView({ behavior: "smooth", block: "start" });
						});
					}}
				/>

				<CssdaProjectGrid
					catalog={catalog}
					briefs={briefs}
					searchQuery={searchQuery}
					selectedProject={selectedProject}
					onSelectProject={setSelectedProject}
					onInspectDiy={setDiyFocus}
					onClearSearch={() => setSearchQuery("")}
				/>

				<CssdaEditorialBanner
					onOpenTerminal={() => setTerminalOpen(true)}
				/>
			</main>

			<CssdaFooter />

			{/* Single shared DIY Lightbox Modal */}
			{diyFocus ? (
				<div className="cssda-modal-backdrop fixed inset-0 z-[60] flex items-end justify-center bg-[#1E1E1E]/60 p-0 backdrop-blur-[4px] sm:items-center sm:p-6">
					<button
						type="button"
						aria-label={t("journey.close")}
						className="absolute inset-0 cursor-pointer border-0 bg-transparent"
						onClick={() => setDiyFocus(null)}
					/>
					<div
						role="dialog"
						aria-modal="true"
						className="cssda-modal-sheet relative z-10 w-full max-w-[30rem] overflow-hidden border border-[#1E1E1E]/12 bg-[#F4F3EF] shadow-[0_28px_80px_rgba(30,30,30,0.28)]"
					>
						<div className="flex items-center justify-between border-b border-[#1E1E1E]/10 px-5 py-3.5">
							<p className="text-[0.65rem] font-bold uppercase tracking-[0.22em] text-[#6E6D68]">
								{t("cssda.grid.workbench")} · {diyFocus.year}
							</p>
							<button
								type="button"
								onClick={() => setDiyFocus(null)}
								aria-label={t("journey.close")}
								className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#1E1E1E] text-[0.76rem] font-bold text-[#F4F3EF] transition hover:opacity-80"
							>
								×
							</button>
						</div>
						<div className="relative aspect-square bg-[#E1DDD3]">
							<Image
								src={diyFocus.image.src}
								alt={diyFocus.image.alt}
								fill
								sizes="480px"
								className="object-cover"
							/>
						</div>
						<div className="px-6 py-5">
							<h4 className="text-[1rem] font-extrabold uppercase tracking-[0.06em] text-[#1E1E1E]">
								{diyFocus.title}
							</h4>
							{diyFocus.image.caption ? (
								<p className="mt-2 text-[0.86rem] leading-6 text-[#3A3936]">
									{diyFocus.image.caption}
								</p>
							) : null}
						</div>
					</div>
				</div>
			) : null}

			{/* Self-contained Interactive Terminal Modal */}
			{terminalOpen ? (
				<div className="cssda-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#1E1E1E]/60 p-3 backdrop-blur-[4px] sm:p-6">
					<button
						type="button"
						aria-label="Close terminal"
						onClick={() => setTerminalOpen(false)}
						className="absolute inset-0 cursor-pointer border-0 bg-transparent"
					/>
					<div
						role="dialog"
						aria-modal="true"
						aria-label="Interactive Portfolio Terminal"
						className="cssda-modal-sheet relative z-10 flex h-[min(86vh,680px)] w-full max-w-[1040px] flex-col overflow-hidden border border-[#1E1E1E]/12 bg-[#F4F3EF] shadow-[0_28px_80px_rgba(30,30,30,0.28)]"
					>
						<div className="flex shrink-0 items-center justify-between border-b border-[#1E1E1E]/10 bg-[#F4F3EF] px-5 py-3">
							<span className="font-mono text-[0.72rem] font-semibold tracking-[0.08em] text-[#1E1E1E]">
								jason@portfolio:~$
							</span>
							<button
								type="button"
								onClick={() => setTerminalOpen(false)}
								aria-label={t("journey.close")}
								className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-[#1E1E1E] text-[0.76rem] font-bold text-[#F4F3EF] transition hover:opacity-80"
							>
								×
							</button>
						</div>
						<div className="min-h-0 flex-1 overflow-hidden [&_.story-slide]:h-full [&_.story-slide]:max-h-full">
							<TerminalSection />
						</div>
					</div>
				</div>
			) : null}

			<GatePrompt
				open={pendingGateHref !== null}
				onClose={() => setPendingGateHref(null)}
				onSuccess={() => {
					const href = pendingGateHref;
					setPendingGateHref(null);
					if (!href) return;
					if (href.endsWith(".html")) {
						window.location.assign(href);
					} else {
						router.push(href);
					}
				}}
			/>
		</div>
	);
}
