"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useLocale } from "../lib/i18n";

type LightboxImage = {
	src: string;
	alt: string;
	/** Intrinsic size — omit when unknown; a plain <img> keeps natural ratio. */
	width?: number;
	height?: number;
	caption?: string;
};

export function ImageLightbox({
	image,
	open,
	onClose,
}: {
	image: LightboxImage | null;
	open: boolean;
	onClose: () => void;
}) {
	const { t } = useLocale();
	const [scale, setScale] = useState(1);
	const scaleRef = useRef(1);
	const rafRef = useRef(0);

	const applyScale = useCallback((next: number) => {
		const clamped = Math.min(4, Math.max(0.6, next));
		scaleRef.current = clamped;
		if (rafRef.current) cancelAnimationFrame(rafRef.current);
		rafRef.current = requestAnimationFrame(() => {
			setScale(clamped);
			rafRef.current = 0;
		});
	}, []);

	const handleClose = useCallback(() => {
		scaleRef.current = 1;
		setScale(1);
		onClose();
	}, [onClose]);

	useEffect(() => {
		if (!open) return;

		const onKey = (e: KeyboardEvent) => {
			if (e.key !== "Escape") return;
			e.preventDefault();
			e.stopImmediatePropagation();
			handleClose();
		};

		const onWheel = (e: WheelEvent) => {
			e.preventDefault();
			const step = e.deltaY > 0 ? -0.1 : 0.1;
			applyScale(scaleRef.current + step);
		};

		window.addEventListener("keydown", onKey, true);
		window.addEventListener("wheel", onWheel, { passive: false });
		return () => {
			window.removeEventListener("keydown", onKey, true);
			window.removeEventListener("wheel", onWheel);
			if (rafRef.current) cancelAnimationFrame(rafRef.current);
		};
	}, [open, handleClose, applyScale]);

	if (!open || !image) return null;

	return (
		<div
			className="cssda-modal-backdrop fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[#1E1E1E]/84 p-4 backdrop-blur-md sm:p-8"
			role="dialog"
			aria-modal="true"
			aria-label={image.alt || "Image preview"}
			onClick={handleClose}
		>
			{/* Minimal circular close control */}
			<button
				type="button"
				onClick={handleClose}
				aria-label={t("journey.close")}
				className="fixed right-5 top-5 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-[#1E1E1E]/60 text-white/90 backdrop-blur-sm transition hover:border-white/50 hover:bg-[#1E1E1E]"
			>
				<svg
					width="15"
					height="15"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
				>
					<path d="M18 6 6 18M6 6l12 12" />
				</svg>
			</button>

			<div
				className="cssda-modal-sheet relative max-h-[84svh] max-w-[92vw]"
				style={{
					transform: `scale(${scale})`,
					transformOrigin: "center center",
					transition: "transform 90ms ease-out",
					willChange: "transform",
				}}
				onClick={(e) => e.stopPropagation()}
			>
				{image.width && image.height ? (
					<Image
						src={image.src}
						alt={image.alt}
						width={image.width}
						height={image.height}
						quality={92}
						sizes="92vw"
						draggable={false}
						priority
						className="pointer-events-none h-auto max-h-[84svh] w-auto max-w-[92vw] select-none object-contain shadow-[0_24px_80px_rgba(0,0,0,0.45)]"
					/>
				) : (
					/* eslint-disable-next-line @next/next/no-img-element -- intrinsic size unknown */
					<img
						src={image.src}
						alt={image.alt}
						draggable={false}
						className="pointer-events-none h-auto max-h-[84svh] w-auto max-w-[92vw] select-none object-contain shadow-[0_24px_80px_rgba(0,0,0,0.45)]"
					/>
				)}
			</div>

			{/* Quiet caption + zoom whisper */}
			<div className="pointer-events-none fixed inset-x-4 bottom-5 flex flex-col items-center gap-1 text-center">
				{image.caption ? (
					<p className="max-w-xl text-[0.76rem] font-medium text-white/90">
						{image.caption}
					</p>
				) : null}
				<p className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-white/55">
					{t("journey.lightbox.hint")}
				</p>
			</div>
		</div>
	);
}

export function ZoomableFrame({
	image,
	children,
	className = "",
	enabled = true,
}: {
	image: LightboxImage;
	children: ReactNode;
	className?: string;
	/** When false, render as a plain figure — no lightbox click. */
	enabled?: boolean;
}) {
	const [open, setOpen] = useState(false);

	if (!enabled) {
		return <div className={className}>{children}</div>;
	}

	return (
		<>
			<button
				type="button"
				onClick={() => setOpen(true)}
				className={`group/zoom cursor-zoom-in border-0 bg-transparent p-0 text-left ${className}`}
				aria-label={`Enlarge ${image.alt || "image"}`}
			>
				{children}
			</button>
			<ImageLightbox
				image={image}
				open={open}
				onClose={() => setOpen(false)}
			/>
		</>
	);
}
