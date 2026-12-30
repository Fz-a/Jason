"use client";

/**
 * Bespoke inline SVG graphics crafted to match the warm stone / charcoal / pastel lilac
 * Swiss editorial gallery aesthetic — replacing verbose prose with crisp visual structure.
 */

export function HeroDraftingChromeSvg() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 760 475"
			fill="none"
			className="pointer-events-none absolute inset-0 h-full w-full"
			preserveAspectRatio="none"
		>
			{/* Subtle architectural corner registration crosshairs */}
			<g stroke="#1E1E1E" strokeOpacity="0.32" strokeWidth="1">
				<path d="M18 10v16M10 18h16" />
				<path d="M742 10v16M734 18h16" />
				<path d="M18 449v16M10 457h16" />
				<path d="M742 449v16M734 457h16" />
			</g>
			{/* Fine bottom-left drafting scale ticks */}
			<g stroke="#1E1E1E" strokeOpacity="0.22" strokeWidth="1">
				<path d="M44 457h64" />
				<path d="M44 453v4M60 454v3M76 453v4M92 454v3M108 453v4" />
			</g>
			{/* Lilac accent drafting marker at top-right */}
			<rect x="708" y="15" width="16" height="6" fill="#D5C7EA" />
		</svg>
	);
}

export function CircuitRuleSvg() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 1200 18"
			fill="none"
			preserveAspectRatio="none"
			className="h-[18px] w-full"
		>
			<line
				x1="0"
				y1="9"
				x2="560"
				y2="9"
				stroke="#1E1E1E"
				strokeOpacity="0.12"
				strokeWidth="1"
			/>
			<path
				d="M560 9h16l8-6h32l8 6h16"
				stroke="#1E1E1E"
				strokeOpacity="0.32"
				strokeWidth="1.2"
			/>
			<rect x="596" y="6" width="8" height="6" fill="#D5C7EA" />
			<line
				x1="640"
				y1="9"
				x2="1200"
				y2="9"
				stroke="#1E1E1E"
				strokeOpacity="0.12"
				strokeWidth="1"
			/>
		</svg>
	);
}

export function ContactEditorialStampSvg({
	badge = "OPEN",
	title = "OPEN TO BUILD",
	sub = "HW · EMB · ROBOTICS · AI",
}: {
	badge?: string;
	title?: string;
	sub?: string;
}) {
	return (
		<svg
			viewBox="0 0 220 96"
			fill="none"
			aria-hidden="true"
			className="h-[74px] w-[170px] shrink-0 text-[#1E1E1E]"
		>
			<rect
				x="1"
				y="1"
				width="218"
				height="94"
				stroke="currentColor"
				strokeOpacity="0.22"
				strokeWidth="1.2"
			/>
			<rect x="12" y="12" width="44" height="14" fill="#D5C7EA" />
			<text
				x="34"
				y="22"
				textAnchor="middle"
				fill="#1E1E1E"
				fontSize="8.5"
				fontWeight="800"
				letterSpacing="1.6"
			>
				{badge}
			</text>
			<text
				x="14"
				y="50"
				fill="#1E1E1E"
				fontSize="11"
				fontWeight="800"
				letterSpacing="2.2"
			>
				{title}
			</text>
			<line
				x1="14"
				y1="62"
				x2="206"
				y2="62"
				stroke="currentColor"
				strokeOpacity="0.16"
			/>
			<text
				x="14"
				y="79"
				fill="#6E6D68"
				fontSize="8.5"
				fontWeight="700"
				letterSpacing="1.6"
			>
				{sub}
			</text>
			<circle cx="196" cy="19" r="4" fill="#1E1E1E" />
		</svg>
	);
}
