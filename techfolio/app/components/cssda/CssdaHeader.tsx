"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { isGateUnlocked } from "../../lib/gate";

const DESKTOP_NAV = [
	{ label: "FEATURED", href: "#featured" },
	{ label: "PROJECTS", href: "#projects" },
	{ label: "ABOUT", href: "#about" },
	{ label: "ARCHIVE", href: "/archive/" },
] as const;

const DRAWER_NAV = [
	{ label: "HOME", href: "#top" },
	{ label: "FEATURED WORKS", href: "#featured" },
	{ label: "ALL PROJECTS", href: "#projects" },
	{ label: "ABOUT & RESEARCH", href: "#about" },
	{ label: "INTERACTIVE CLI", href: "#terminal" },
	{ label: "ARCHIVE", href: "/archive/" },
	{ label: "CONTACT", href: "#contact" },
] as const;

const GATED_NAV = [
	{ label: "INTRODUCE", href: "/Introduce/" },
	{ label: "JUPYTER", href: "/py/" },
	{ label: "LOW-ALTITUDE", href: "/low-altitude/index.html" },
	{ label: "STUDIO", href: "/studio/" },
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
	const [menuOpen, setMenuOpen] = useState(false);
	const [searchOpen, setSearchOpen] = useState(false);
	const [scrolled, setScrolled] = useState(false);
	const [scrollProgress, setScrollProgress] = useState(0);
	const searchInputRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		const onScroll = () => {
			setScrolled(window.scrollY > 18);
			const max =
				document.documentElement.scrollHeight - window.innerHeight;
			setScrollProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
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
				<div className="mx-auto flex h-[76px] w-full max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
					{/* Left: Geometric ribbon monogram + JasonChen wordmark */}
					<a
						href="#top"
						onClick={(e) => {
							e.preventDefault();
							window.scrollTo({ top: 0, behavior: "smooth" });
						}}
						className="group flex items-center gap-2.5 text-[#1E1E1E]"
					>
						<svg
							width="24"
							height="24"
							viewBox="0 0 28 28"
							fill="none"
							aria-hidden="true"
							className="transition-transform duration-300 group-hover:rotate-6"
						>
							<path d="M14 2L24 12L18 18L14 14L20 8L14 2Z" fill="#1E1E1E" />
							<path
								d="M14 26L4 16L10 10L14 14L8 20L14 26Z"
								fill="#1E1E1E"
								fillOpacity="0.72"
							/>
							<rect
								x="12"
								y="12"
								width="4"
								height="4"
								transform="rotate(45 14 14)"
								fill="#D5C7EA"
							/>
						</svg>
						<span className="text-[0.95rem] tracking-[-0.02em] text-[#1E1E1E]">
							<strong className="font-extrabold">Jason</strong>
							<span className="font-normal text-[#1E1E1E]/80">Chen</span>
						</span>
					</a>

					{/* Center: Direct, human-friendly desktop navigation */}
					<nav
						aria-label="Primary navigation"
						className="hidden items-center gap-8 md:flex"
					>
						{DESKTOP_NAV.map((item) =>
							item.href.startsWith("#") ? (
								<a
									key={item.label}
									href={item.href}
									onClick={(e) => {
										e.preventDefault();
										handleAnchor(item.href);
									}}
									className="text-[0.64rem] font-bold uppercase tracking-[0.26em] text-[#1E1E1E]/72 transition-colors hover:text-[#1E1E1E]"
								>
									{item.label}
								</a>
							) : (
								<Link
									key={item.label}
									href={item.href}
									className="text-[0.64rem] font-bold uppercase tracking-[0.26em] text-[#1E1E1E]/72 transition-colors hover:text-[#1E1E1E]"
								>
									{item.label}
								</Link>
							),
						)}
					</nav>

					{/* Right: Search + Menu + Lilac-accented CONTACT button */}
					<div className="flex items-center gap-4 sm:gap-6">
						<button
							type="button"
							aria-label="Search projects"
							aria-expanded={searchOpen}
							onClick={() => {
								setSearchOpen((prev) => {
									if (prev) onSearchChange("");
									return !prev;
								});
							}}
							className={`flex h-8 w-8 cursor-pointer items-center justify-center transition-opacity hover:opacity-65 ${
								searchOpen || searchQuery ? "text-[#1E1E1E]" : "text-[#1E1E1E]/80"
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

						<button
							type="button"
							aria-label="Open full navigation menu"
							aria-expanded={menuOpen}
							onClick={() => setMenuOpen(true)}
							className="flex h-8 w-8 cursor-pointer flex-col items-center justify-center gap-[5px] text-[#1E1E1E] transition-opacity hover:opacity-65"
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
							className="cssda-lilac-tag px-1 py-0.5 text-[0.68rem] font-extrabold uppercase tracking-[0.26em] text-[#1E1E1E]"
						>
							CONTACT
						</Link>
					</div>
				</div>

				{/* Non-intrusive inline search bar (no forced scroll hijack while typing) */}
				{searchOpen ? (
					<div className="border-t border-[#1E1E1E]/8 bg-[#F4F3EF] px-5 py-3 sm:px-8 lg:px-12">
						<div className="mx-auto flex max-w-[1260px] items-center gap-3">
							<span className="text-[0.62rem] font-bold uppercase tracking-[0.24em] text-[#6E6D68]">
								SEARCH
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
								placeholder="Type keyword (RTK, AGV, UAV, Jetson, CVTE, Smart Helmet) and press Enter..."
								className="w-full border-b border-[#1E1E1E]/25 bg-transparent py-1 text-[0.88rem] text-[#1E1E1E] placeholder:text-[#6E6D68]/65 focus:border-[#1E1E1E] focus:outline-none"
							/>
							{searchQuery.trim() ? (
								<button
									type="button"
									onClick={scrollToProjects}
									className="shrink-0 cursor-pointer bg-[#1E1E1E] px-3 py-1 text-[0.6rem] font-bold uppercase tracking-[0.2em] text-[#F4F3EF] transition hover:opacity-85"
								>
									{matchCount} FOUND ↓
								</button>
							) : null}
							{searchQuery ? (
								<button
									type="button"
									onClick={() => onSearchChange("")}
									className="shrink-0 cursor-pointer text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[#6E6D68] hover:text-[#1E1E1E]"
								>
									CLEAR
								</button>
							) : null}
							<button
								type="button"
								onClick={() => {
									onSearchChange("");
									setSearchOpen(false);
								}}
								className="shrink-0 cursor-pointer text-[0.62rem] font-bold uppercase tracking-[0.2em] text-[#1E1E1E]/70 hover:text-[#1E1E1E]"
							>
								CLOSE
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
						<button
							type="button"
							aria-label="Close navigation menu"
							onClick={() => setMenuOpen(false)}
							className="mb-10 block cursor-pointer text-[#6E6D68] transition-colors hover:text-[#1E1E1E]"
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

						<nav className="flex flex-col gap-5">
							{DRAWER_NAV.map((item) => (
								<button
									key={item.label}
									type="button"
									onClick={() => handleAnchor(item.href)}
									className="w-fit cursor-pointer text-left text-[0.86rem] font-bold uppercase tracking-[0.32em] text-[#1E1E1E]/75 transition-colors hover:text-[#1E1E1E]"
								>
									{item.label}
								</button>
							))}
						</nav>

						<div className="mt-9 border-t border-[#1E1E1E]/10 pt-7">
							<p className="mb-4 text-[0.58rem] font-semibold uppercase tracking-[0.28em] text-[#6E6D68]/75">
								PRIVATE SPACES (PASSWORD)
							</p>
							<div className="flex flex-col gap-3.5">
								{GATED_NAV.map((item) => (
									<button
										key={item.label}
										type="button"
										onClick={() => handleGated(item.href)}
										className="inline-flex w-fit cursor-pointer items-center gap-2 text-left text-[0.74rem] font-normal uppercase tracking-[0.28em] text-[#6E6D68] transition-colors hover:text-[#1E1E1E]"
									>
										<LockIcon />
										<span>{item.label}</span>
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
