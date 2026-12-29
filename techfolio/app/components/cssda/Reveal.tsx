"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Restrained editorial scroll reveal — fades & glides up 16px once on enter.
 */
export function Reveal({
	children,
	delayMs = 0,
	className = "",
}: {
	children: ReactNode;
	delayMs?: number;
	className?: string;
}) {
	const ref = useRef<HTMLDivElement>(null);
	const [visible, setVisible] = useState(false);

	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const io = new IntersectionObserver(
			(entries) => {
				if (entries.some((e) => e.isIntersecting)) {
					setVisible(true);
					io.disconnect();
				}
			},
			{ threshold: 0.08, rootMargin: "0px 0px -36px 0px" },
		);
		io.observe(el);
		return () => io.disconnect();
	}, []);

	return (
		<div
			ref={ref}
			className={`cssda-reveal ${visible ? "is-visible" : ""} ${className}`}
			style={delayMs ? { transitionDelay: `${delayMs}ms` } : undefined}
		>
			{children}
		</div>
	);
}
