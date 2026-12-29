"use client";

import { CONTACT_EMAIL, SOCIAL_LINKS } from "../ContactSection";
import { useLocale } from "../../lib/i18n";

function SocialSvg({ label }: { label: string }) {
	switch (label) {
		case "GitHub":
			return (
				<svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
					<path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-1.04-.01-1.88-2.78.62-3.37-1.2-3.37-1.2-.45-1.19-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.35 1.12 2.92.86.09-.67.35-1.12.64-1.38-2.22-.26-4.56-1.14-4.56-5.09 0-1.12.39-2.03 1.03-2.74-.1-.26-.45-1.31.1-2.73 0 0 .84-.27 2.75 1.05A9.3 9.3 0 0 1 12 6.84c.85 0 1.71.12 2.51.36 1.91-1.32 2.75-1.05 2.75-1.05.55 1.42.2 2.47.1 2.73.64.71 1.03 1.62 1.03 2.74 0 3.96-2.34 4.82-4.57 5.08.36.32.69.95.69 1.92 0 1.39-.01 2.5-.01 2.84 0 .27.18.6.69.49A10.25 10.25 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z" />
				</svg>
			);
		case "Gitee":
			return (
				<svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
					<path d="M11.984 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.016 0zm6.09 5.333c.328 0 .593.266.592.593v1.482a.594.594 0 0 1-.593.592H9.777c-.982 0-1.778.796-1.778 1.778v5.63c0 .327.266.592.593.592h5.63c.982 0 1.778-.796 1.778-1.778v-.296a.593.593 0 0 0-.592-.593h-4.15a.592.592 0 0 1-.592-.592v-1.482a.593.593 0 0 1 .593-.592h6.815c.327 0 .593.265.593.592v3.408a4 4 0 0 1-4 4H5.926a.593.593 0 0 1-.593-.593V9.778a4.444 4.444 0 0 1 4.445-4.444h8.296Z" />
				</svg>
			);
		default:
			return (
				<svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
					<text
						x="12"
						y="16.5"
						textAnchor="middle"
						fontSize="13"
						fontWeight="800"
						fontFamily="Arial, sans-serif"
						fill="currentColor"
					>
						C
					</text>
				</svg>
			);
	}
}

export function CssdaFooter() {
	const { t } = useLocale();

	return (
		<>
			{/* Editorial Contact Section */}
			<section
				id="contact"
				className="mx-auto w-full max-w-[1260px] border-t border-[#1E1E1E]/10 px-5 pb-16 pt-20 sm:px-8 lg:px-10"
			>
				<div className="grid grid-cols-1 gap-10 md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] md:items-end">
					<div>
						<h2 className="cssda-section-heading">
							<span>GET IN TOUCH</span>
							<span aria-hidden className="text-[0.95rem] font-normal tracking-normal">
								→
							</span>
						</h2>
						<p className="mt-6 max-w-[34rem] text-[1.45rem] font-extrabold leading-snug tracking-[-0.02em] text-[#1E1E1E] sm:text-[1.8rem]">
							{t("contact.title")}
						</p>
						<p className="mt-3 max-w-[32rem] text-[0.88rem] italic leading-7 text-[#6E6D68]">
							{t("contact.body")}
						</p>
					</div>

					<div className="flex flex-col items-start gap-4 md:items-end">
						<a
							href={`mailto:${CONTACT_EMAIL}`}
							className="text-[1rem] font-extrabold tracking-[0.02em] text-[#1E1E1E] underline decoration-[#1E1E1E]/30 underline-offset-4 transition hover:decoration-[#1E1E1E]"
						>
							{CONTACT_EMAIL}
						</a>
						<p className="text-[0.68rem] font-bold uppercase tracking-[0.22em] text-[#6E6D68]">
							{t("contact.location")}
						</p>
						<a
							href={`mailto:${CONTACT_EMAIL}`}
							className="cssda-lilac-tag mt-2 px-2 py-1 text-[0.72rem] font-extrabold uppercase tracking-[0.28em] text-[#1E1E1E]"
						>
							<span>EMAIL ME</span>
							<span aria-hidden>→</span>
						</a>
					</div>
				</div>

				{/* Back-to-top square thin-bordered button (CSSDA bottom-right detail) */}
				<div className="mt-14 flex justify-end">
					<button
						type="button"
						aria-label="Back to top"
						onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
						className="flex h-10 w-10 cursor-pointer items-center justify-center border border-[#1E1E1E]/25 text-[#1E1E1E] transition hover:border-[#1E1E1E] hover:bg-[#1E1E1E] hover:text-[#F4F3EF]"
					>
						↑
					</button>
				</div>
			</section>

			{/* CSSDA Signature 3-Column Minimal Footer */}
			<footer className="border-t border-[#1E1E1E]/10 bg-[#F4F3EF]">
				<div className="mx-auto flex min-h-[92px] w-full max-w-[1440px] flex-col items-center justify-between gap-4 px-5 py-6 sm:flex-row sm:px-8 lg:px-12">
					<p className="text-[0.64rem] font-bold uppercase tracking-[0.22em] text-[#6E6D68]">
						JASON CHEN © 2026
					</p>

					<div className="flex items-center gap-6">
						{SOCIAL_LINKS.map((link) => (
							<a
								key={link.label}
								href={link.href}
								target="_blank"
								rel="noreferrer"
								aria-label={link.label}
								title={link.label}
								className="text-[#1E1E1E]/75 transition hover:text-[#1E1E1E]"
							>
								<SocialSvg label={link.label} />
							</a>
						))}
						<a
							href={`mailto:${CONTACT_EMAIL}`}
							aria-label="Email"
							title="Email"
							className="text-[#1E1E1E]/75 transition hover:text-[#1E1E1E]"
						>
							<svg
								aria-hidden="true"
								viewBox="0 0 24 24"
								className="h-4 w-4"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								strokeLinecap="round"
								strokeLinejoin="round"
							>
								<path d="M4 6.5h16v11H4z" />
								<path d="m4.5 7 7.5 6 7.5-6" />
							</svg>
						</a>
					</div>

					<p className="text-[0.64rem] font-bold uppercase tracking-[0.22em] text-[#6E6D68]">
						BUILD USEFUL. STAY CURIOUS.
					</p>
				</div>
			</footer>
		</>
	);
}
