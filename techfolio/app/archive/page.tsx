"use client";

import Image from "next/image";
import Link from "next/link";
import { JourneyHub } from "../components/JourneyHub";
import { LocaleToggle } from "../components/cssda/LocaleToggle";
import { useLocale } from "../lib/i18n";

export default function ArchivePage() {
	const { t } = useLocale();

	return (
		<main className="cssda-page min-h-screen bg-[#F4F3EF] text-[#1E1E1E]">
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
							<p className="text-[0.58rem] font-bold uppercase tracking-[0.22em] text-[#6E6D68]">
								{t("archive.kicker")}
							</p>
							<h1 className="mt-0.5 truncate text-[1.05rem] font-extrabold tracking-[-0.02em] text-[#1E1E1E]">
								{t("archive.title")}
							</h1>
						</div>
					</div>

					<div className="flex shrink-0 items-center gap-3 sm:gap-4">
						<LocaleToggle />
						<Link
							href="/"
							className="cssda-lilac-tag whitespace-nowrap px-1.5 py-0.5 text-[0.66rem] font-extrabold uppercase tracking-[0.22em] text-[#1E1E1E]"
						>
							<span>← {t("archive.back")}</span>
						</Link>
					</div>
				</div>
			</header>

			<div className="mx-auto w-full max-w-[1260px] px-5 py-10 sm:px-8 lg:px-10">
				<p className="mb-8 max-w-[38rem] border-l-2 border-[#D5C7EA] pl-4 text-[0.88rem] leading-7 text-[#5C5B56]">
					{t("archive.page.blurb")}
				</p>
				<JourneyHub />
			</div>

			<footer className="border-t border-[#1E1E1E]/10 bg-[#F4F3EF] py-8 text-center text-[0.64rem] font-bold uppercase tracking-[0.22em] text-[#6E6D68]">
				JASON CHEN © 2026
			</footer>
		</main>
	);
}
