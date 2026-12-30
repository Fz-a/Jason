"use client";

import { useLocale } from "../../lib/i18n";

/** Shared fixed-width EN / 中 language switcher pill — single source of truth across pages. */
export function LocaleToggle({ className = "" }: { className?: string }) {
	const { locale, toggleLocale } = useLocale();

	return (
		<button
			type="button"
			onClick={toggleLocale}
			aria-label={locale === "en" ? "切换到中文" : "Switch to English"}
			title={locale === "en" ? "切换到中文" : "Switch to English"}
			className={`inline-flex h-7 w-[58px] shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full border border-[#1E1E1E]/18 bg-[#F4F3EF] font-mono text-[0.6rem] font-bold tracking-[0.04em] text-[#1E1E1E] transition-colors hover:border-[#1E1E1E]/55 ${className}`}
		>
			<span
				className={locale === "en" ? "text-[#1E1E1E]" : "text-[#6E6D68]/50"}
			>
				EN
			</span>
			<span className="text-[#1E1E1E]/25">/</span>
			<span
				className={locale === "zh" ? "text-[#1E1E1E]" : "text-[#6E6D68]/50"}
			>
				中
			</span>
		</button>
	);
}
