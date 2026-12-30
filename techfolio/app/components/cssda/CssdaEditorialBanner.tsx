"use client";

import { useLocale } from "../../lib/i18n";
import { CircuitRuleSvg } from "./CssdaSvgs";
import { KineticFieldInstrument } from "./KineticFieldInstrument";
import { Reveal } from "./Reveal";

export function CssdaEditorialBanner({
	onOpenTerminal,
}: {
	onOpenTerminal: () => void;
}) {
	const { t } = useLocale();

	return (
		<>
			{/* Embedded SVG Circuit Divider */}
			<div className="mx-auto w-full max-w-[1260px] px-5 sm:px-8 lg:px-10">
				<CircuitRuleSvg />
			</div>

			{/* BOARD TO FIELD — Button-Free Autonomous Kinetic Art Installation */}
			<section
				id="about"
				className="scroll-mt-24 mx-auto w-full max-w-[1260px] px-5 pb-20 pt-14 sm:px-8 lg:px-10 lg:pb-24"
			>
				<Reveal>
					<div className="mx-auto max-w-[1060px]">
						<div className="mb-8 flex min-h-[34px] flex-wrap items-center justify-between gap-4">
							<h2 className="cssda-section-heading">
								<span>{t("cssda.banner.title")}</span>
								<span
									aria-hidden
									className="text-[0.95rem] font-normal tracking-normal"
								>
									→
								</span>
							</h2>

							<button
								type="button"
								onClick={onOpenTerminal}
								className="cssda-lilac-tag min-w-[7.5rem] cursor-pointer justify-center px-1.5 py-0.5 text-[0.66rem] font-extrabold uppercase tracking-[0.24em] text-[#1E1E1E]"
							>
								<span>{t("cssda.banner.cli")}</span>
								<span aria-hidden>→</span>
							</button>
						</div>

						<KineticFieldInstrument />
					</div>
				</Reveal>
			</section>
		</>
	);
}
