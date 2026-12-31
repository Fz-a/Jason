"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { isGateUnlocked } from "../../lib/gate";
import { useLocale } from "../../lib/i18n";
import { LocaleToggle } from "./LocaleToggle";

const DESKTOP_NAV = [
	{ key: "cssda.nav.featured", href: "#featured" },
	{ key: "cssda.nav.projects", href: "#projects" },
	{ key: "cssda.nav.about", href: "#about" },
	{ key: "cssda.nav.archive", href: "/archive/" },
] as const;

const DRAWER_NAV = [
	{ key: "cssda.drawer.home", href: "#top" },
	{ key: "cssda.drawer.featured", href: "#featured" },
	{ key: "cssda.drawer.projects", href: "#projects" },
	{ key: "cssda.drawer.about", href: "#about" },
	{ key: "cssda.drawer.cli", href: "#terminal" },
	{ key: "cssda.drawer.archive", href: "/archive/" },
	{ key: "cssda.drawer.contact", href: "#contact" },
] as const;

const GATED_NAV = [
	{ key: "cssda.drawer.graduate", href: "/graduate/" },
	{ key: "cssda.drawer.introduce", href: "/Introduce/" },
	{ key: "cssda.drawer.jupyter", href: "/py/" },
	{ key: "cssda.drawer.lowAltitude", href: "/low-altitude/index.html" },
	{ key: "cssda.drawer.studio", href: "/studio/" },
] as const;

function LockIcon() {
	return (
		<svg
			width="11"
			height="11"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
			className="opacity-55"
		>
			<rect x="4" y="11" width="16" height="10" rx="1.5" />
			<path d="M8 11V7a4 4 0 0 1 8 0v4" />
		</svg>
	);
}

export function CssdaHeader({
	searchQuery,
	matchCount,
	onSearchChange,
	onRequestGate,
	onOpenTerminal,
}: {
	searchQuery: string;
	matchCount: number;
	onSearchChange: (q: string) => void;
	onRequestGate: (href: string) => void;
	onOpenTerminal: () => void;
}) {
	const router = useRouter();
	const { locale, t } = useLocale();
	const [menuOpen, setMenuOpen] = useState(false);
	const [searchOpen, setSearchOpen] = useState(false);
	const [scrolled, setScrolled] = useState(false);
	const [scrollProgress, setScrollProgress] = useState(0);
	const [activeSection, setActiveSection] = useState<string>("");
	const searchInputRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		const trackedIds = ["featured", "projects", "about", "contact"];
		const onScroll = () => {
			setScrolled(window.scrollY > 18);
			const max =
				document.documentElement.scrollHeight - window.innerHeight;
			setScrollProgress(
				max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0,
			);

			// Scroll Spy: detect which top-level section is currently in view
			let current = "";
			if (window.scrollY > 160) {
				for (const id of trackedIds) {
					const el = document.getElementById(id);
					if (!el) continue;
					if (el.getBoundingClientRect().top <= 160) {
						current = `#${id}`;
					}
				}
			}
			setActiveSection(current);
		};
		onScroll();
		window.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("resize", onScroll);
		return () => {
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("resize", onScroll);
		};
	}, []);

	useEffect(() => {
		if (searchOpen) {
			const timer = window.setTimeout(() => searchInputRef.current?.focus(), 60);
			return () => window.clearTimeout(timer);
		}
	}, [searchOpen]);

	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			if (e.key === "Escape") {
				setMenuOpen(false);
				setSearchOpen(false);
			}
		};
		if (menuOpen) {
			document.body.style.overflow = "hidden";
			window.addEventListener("keydown", onKey);
		} else {
			document.body.style.overflow = "";
		}
		return () => {
			document.body.style.overflow = "";
			window.removeEventListener("keydown", onKey);
		};
	}, [menuOpen]);

	const handleAnchor = (href: string) => {
		setMenuOpen(false);
		if (href === "#terminal") {
			onOpenTerminal();
			return;
		}
		if (href.startsWith("#")) {
			if (href === "#top") {
				window.scrollTo({ top: 0, behavior: "smooth" });
				return;
			}
			const el = document.getElementById(href.slice(1));
			if (el) {
				el.scrollIntoView({ behavior: "smooth", block: "start" });
			}
			return;
		}
		router.push(href);
	};

	const handleGated = (href: string) => {
		setMenuOpen(false);
		if (isGateUnlocked()) {
			if (href.endsWith(".html")) {
				window.location.assign(href);
			} else {
				router.push(href);
			}
		} else {
			onRequestGate(href);
		}
	};

	const scrollToProjects = () => {
		document
			.getElementById("projects")
			?.scrollIntoView({ behavior: "smooth", block: "start" });
	};

	return (
		<>
			<header
				className={`sticky top-0 z-40 w-full transition-colors duration-300 ${
					scrolled
						? "border-b border-[#1E1E1E]/8 bg-[#F4F3EF]/94 backdrop-blur-md"
						: "bg-[#F4F3EF]/88 backdrop-blur-sm"
				}`}
			>
				{/* Ultra-restrained 2px reading progress hairline */}
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-transparent"
				>
					<div
						className="h-full bg-[#1E1E1E]/75 transition-[width] duration-150 ease-out"
						style={{ width: `${scrollProgress * 100}%` }}
					/>
				</div>

				{/* Locked 3-Column Header Grid: keeps center navigation dead-center across EN <-> ZH */}
				<div className="mx-auto flex h-[76px] w-full max-w-[1440px] items-center justify-between px-5 sm:px-8 md:grid md:grid-cols-[1fr_auto_1fr] lg:px-12">
					{/* Left: Unified Z studio monogram + JasonChen wordmark */}
					<a
						href="#top"
						onClick={(e) => {
							e.preventDefault();
							window.scrollTo({ top: 0, behavior: "smooth" });
						}}
						className="group flex w-fit shrink-0 items-center gap-2.5 text-[#1E1E1E]"
					>
						<span className="relative block h-[24px] w-[24px] shrink-0 transition-transform duration-300 group-hover:scale-105">
							<Image
								src="/art/jason-logo.webp"
								alt="Jason Chen logo"
								fill
								priority
								sizes="24px"
								className="object-contain"
							/>
						</span>
						<span className="whitespace-nowrap text-[0.95rem] tracking-[-0.02em] text-[#1E1E1E]">
							<strong className="font-extrabold">Jason</strong>
							<span className="font-normal text-[#1E1E1E]/80">Chen</span>
						</span>
					</a>

					{/* Center: Width-constrained desktop navigation with Scroll Spy indicator */}
					<nav
						aria-label="Primary navigation"
						className="hidden items-center justify-center gap-6 md:flex lg:gap-8"
					>
						{DESKTOP_NAV.map((item) => {
							const isActive =
								item.href.startsWith("#") && activeSection === item.href;
							const cls = `cssda-nav-link relative min-w-[4.6rem] whitespace-nowrap py-1 text-center text-[0.64rem] font-bold uppercase tracking-[0.24em] transition-colors ${
								isActive
									? "text-[#1E1E1E]"
									: "text-[#1E1E1E]/65 hover:text-[#1E1E1E]"
							}`;
							return item.href.startsWith("#") ? (
								<a
									key={item.key}
									href={item.href}
									onClick={(e) => {
										e.preventDefault();
										handleAnchor(item.href);
									}}
									className={cls}
								>
									{t(item.key)}
									<span
										aria-hidden="true"
										className={`absolute bottom-0 left-1/2 h-[1.5px] w-5 -translate-x-1/2 bg-[#1E1E1E] transition-all duration-300 ${
											isActive ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0"
										}`}
									/>
								</a>
							) : (
								<Link key={item.key} href={item.href} className={cls}>
									{t(item.key)}
								</Link>
							);
						})}
					</nav>

					{/* Right: Fixed-slot Search + EN/中 Switch + Menu + Lilac CONTACT button */}
					<div className="flex shrink-0 items-center justify-end gap-3 sm:gap-5">
						<button
							type="button"
							aria-label={locale === "zh" ? "搜索项目" : "Search projects"}
							aria-expanded={searchOpen}
							onClick={() => {
								setSearchOpen((prev) => {
									if (prev) onSearchChange("");
									return !prev;
								});
							}}
							className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center transition-opacity hover:opacity-65 ${
								searchOpen || searchQuery
									? "text-[#1E1E1E]"
									: "text-[#1E1E1E]/80"
							}`}
						>
							<svg
								width="16"
								height="16"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2.1"
								strokeLinecap="round"
								strokeLinejoin="round"
							>
								<circle cx="11" cy="11" r="7.5" />
								<path d="m20 20-3.8-3.8" />
							</svg>
						</button>

						{/* Minimal Fixed-Width EN / 中 Language Switcher */}
						<LocaleToggle />

						<button
							type="button"
							aria-label={
								locale === "zh" ? "打开完整导航菜单" : "Open full navigation menu"
							}
							aria-expanded={menuOpen}
							onClick={() => setMenuOpen(true)}
							className="flex h-8 w-8 shrink-0 cursor-pointer flex-col items-center justify-center gap-[5px] text-[#1E1E1E] transition-opacity hover:opacity-65"
						>
							<span className="block h-[1.8px] w-5 bg-[#1E1E1E]" />
							<span className="block h-[1.8px] w-5 bg-[#1E1E1E]" />
							<span className="block h-[1.8px] w-5 bg-[#1E1E1E]" />
						</button>

						<Link
							href="#contact"
							onClick={(e) => {
								e.preventDefault();
								handleAnchor("#contact");
							}}
							className="cssda-lilac-tag min-w-[4.8rem] justify-center px-1 py-0.5 text-[0.68rem] font-extrabold uppercase tracking-[0.26em] text-[#1E1E1E]"
						>
							{t("cssda.nav.contact")}
						</Link>
					</div>
				</div>

				{/* Non-intrusive inline search bar */}
				{searchOpen ? (
					<div className="border-t border-[#1E1E1E]/8 bg-[#F4F3EF] px-5 py-3 sm:px-8 lg:px-12">
						<div className="mx-auto flex max-w-[1260px] items-center gap-3">
							<span className="shrink-0 whitespace-nowrap text-[0.62rem] font-bold uppercase tracking-[0.22em] text-[#6E6D68]">
								{t("cssda.search.label")}
							</span>
							<input
								ref={searchInputRef}
								type="text"
								value={searchQuery}
								onChange={(e) => onSearchChange(e.target.value)}
								onKeyDown={(e) => {
									if (e.key === "Enter" && searchQuery.trim()) {
										scrollToProjects();
									}
								}}
								placeholder={t("cssda.search.placeholder")}
								className="w-full border-b border-[#1E1E1E]/25 bg-transparent py-1 text-[0.88rem] text-[#1E1E1E] placeholder:text-[#6E6D68]/65 focus:border-[#1E1E1E] focus:outline-none"
							/>
							{searchQuery.trim() ? (
								<button
									type="button"
									onClick={scrollToProjects}
									className="shrink-0 cursor-pointer whitespace-nowrap bg-[#1E1E1E] px-3 py-1 text-[0.6rem] font-bold uppercase tracking-[0.18em] text-[#F4F3EF] transition hover:opacity-85"
								>
									{matchCount} {t("cssda.search.found")}
								</button>
							) : null}
							{searchQuery ? (
								<button
									type="button"
									onClick={() => onSearchChange("")}
									className="shrink-0 cursor-pointer whitespace-nowrap text-[0.62rem] font-bold uppercase tracking-[0.18em] text-[#6E6D68] hover:text-[#1E1E1E]"
								>
									{t("cssda.search.clear")}
								</button>
							) : null}
							<button
								type="button"
								onClick={() => {
									onSearchChange("");
									setSearchOpen(false);
								}}
								className="shrink-0 cursor-pointer whitespace-nowrap text-[0.62rem] font-bold uppercase tracking-[0.18em] text-[#1E1E1E]/70 hover:text-[#1E1E1E]"
							>
								{t("cssda.search.close")}
							</button>
						</div>
					</div>
				) : null}
			</header>

			{/* Full-Screen Frosted Warm Off-White Navigation Overlay */}
			{menuOpen ? (
				<div
					role="dialog"
					aria-modal="true"
					aria-label="Site navigation"
					className="fixed inset-0 z-50 flex items-center justify-center bg-[#F4F3EF]/95 backdrop-blur-md"
				>
					<div className="mx-auto w-full max-w-[300px] px-6 py-10">
						<div className="mb-10 flex items-center justify-between">
							<button
								type="button"
								aria-label="Close navigation menu"
								onClick={() => setMenuOpen(false)}
								className="block cursor-pointer text-[#6E6D68] transition-colors hover:text-[#1E1E1E]"
							>
								<svg
									width="20"
									height="20"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth="1.8"
								>
									<path d="M18 6 6 18" />
									<path d="m6 6 12 12" />
								</svg>
							</button>

							<LocaleToggle />
						</div>

						<nav className="flex flex-col gap-5">
							{DRAWER_NAV.map((item) => (
								<button
									key={item.key}
									type="button"
									onClick={() => handleAnchor(item.href)}
									className="w-fit cursor-pointer whitespace-nowrap text-left text-[0.86rem] font-bold uppercase tracking-[0.26em] text-[#1E1E1E]/75 transition-colors hover:text-[#1E1E1E]"
								>
									{t(item.key)}
								</button>
							))}
						</nav>

						<div className="mt-9 border-t border-[#1E1E1E]/10 pt-7">
							<p className="mb-4 text-[0.58rem] font-semibold uppercase tracking-[0.24em] text-[#6E6D68]/75">
								{t("cssda.drawer.private")}
							</p>
							<div className="flex flex-col gap-3.5">
								{GATED_NAV.map((item) => (
									<button
										key={item.key}
										type="button"
										onClick={() => handleGated(item.href)}
										className="inline-flex w-fit cursor-pointer items-center gap-2 whitespace-nowrap text-left text-[0.74rem] font-normal uppercase tracking-[0.24em] text-[#6E6D68] transition-colors hover:text-[#1E1E1E]"
									>
										<LockIcon />
										<span>{t(item.key)}</span>
									</button>
								))}
							</div>
						</div>
					</div>
				</div>
			) : null}
		</>
	);
}
