"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import type { BriefBlock, BriefDoc, BriefImage } from "../lib/brief-types";
import { imageFocusStyle } from "../lib/image-focus";
import { ZoomableFrame } from "./ImageLightbox";

function Figure({ image }: { image: BriefImage }) {
	const contain = image.fit === "contain";
	return (
		<figure className="group overflow-hidden border border-[#1E1E1E]/10 bg-[#E1DDD3]/55 shadow-[0_2px_10px_rgba(30,30,30,0.04)] transition-shadow duration-500 hover:shadow-[0_18px_40px_-18px_rgba(30,30,30,0.28)]">
			<ZoomableFrame
				image={{ src: image.src, alt: image.alt || "", caption: image.caption }}
				className="block w-full"
			>
				<div className="relative aspect-[4/3] overflow-hidden bg-[#E1DDD3]/40">
					<Image
						src={image.src}
						alt={image.alt || ""}
						fill
						sizes="700px"
						className={
							contain
								? "object-contain transition-transform duration-700 group-hover:scale-[1.02]"
								: "object-cover transition-transform duration-700 group-hover:scale-[1.03]"
						}
						style={contain ? undefined : imageFocusStyle(image)}
					/>
				</div>
			</ZoomableFrame>
			{image.caption ? (
				<figcaption className="flex items-baseline gap-2.5 bg-[#F4F3EF] px-4 py-3 text-[0.74rem] text-[#6E6D68]">
					<span className="h-[2px] w-3.5 shrink-0 translate-y-[-0.2em] bg-[#D5C7EA]" />
					<span>{image.caption}</span>
				</figcaption>
			) : null}
		</figure>
	);
}

function Blocks({ blocks }: { blocks: BriefBlock[] }) {
	const out: ReactNode[] = [];
	let i = 0;
	let flip = false;

	const isTextLike = (b: BriefBlock) => b.type === "text" || b.type === "list";
	const isImage = (b: BriefBlock) => b.type === "image";

	while (i < blocks.length) {
		const block = blocks[i];

		// pull immediately followed by a single image → full-width hero
		if (
			block.type === "pull" &&
			i + 1 < blocks.length &&
			isImage(blocks[i + 1])
		) {
			const pull = block;
			const img = blocks[i + 1] as Extract<BriefBlock, { type: "image" }>;
			out.push(<Hero key={block.id} pull={pull.text} image={img.image} />);
			i += 2;
			continue;
		}

		// text/list + image → side-by-side split, alternating sides
		if (
			isTextLike(block) &&
			i + 1 < blocks.length &&
			isImage(blocks[i + 1])
		) {
			const text = block;
			const img = blocks[i + 1] as Extract<BriefBlock, { type: "image" }>;
			out.push(
				<Split key={block.id} text={text} image={img.image} flip={flip} />,
			);
			flip = !flip;
			i += 2;
			continue;
		}

		// image + text/list → side-by-side split, alternating sides
		if (
			isImage(block) &&
			i + 1 < blocks.length &&
			isTextLike(blocks[i + 1])
		) {
			const img = block as Extract<BriefBlock, { type: "image" }>;
			const text = blocks[i + 1];
			out.push(
				<Split key={block.id} text={text} image={img.image} flip={!flip} />,
			);
			flip = !flip;
			i += 2;
			continue;
		}

		// a lone pull (not followed by an image) → centered statement band
		if (block.type === "pull") {
			out.push(<Statement key={block.id} text={block.text} />);
			i += 1;
			continue;
		}

		// single image not fused with text → full-width feature image
		if (isImage(block)) {
			const img = block as Extract<BriefBlock, { type: "image" }>;
			out.push(<Feature key={block.id} image={img.image} />);
			i += 1;
			continue;
		}

		out.push(<Block key={block.id} block={block} />);
		i += 1;
	}

	return <>{out}</>;
}

// Full-width hero: image with the pull quote overlaid on a soft charcoal gradient base.
function Hero({ pull, image }: { pull: string; image: BriefImage }) {
	return (
		<figure className="mt-8 overflow-hidden border border-[#1E1E1E]/10 shadow-[0_4px_16px_rgba(30,30,30,0.06)]">
			<ZoomableFrame
				image={{ src: image.src, alt: image.alt || "", caption: image.caption }}
				className="block w-full"
			>
				<div className="relative aspect-[16/10] overflow-hidden bg-[#E1DDD3]">
					<Image
						src={image.src}
						alt={image.alt || ""}
						fill
						sizes="720px"
						className="object-cover"
						style={imageFocusStyle(image)}
					/>
					<div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1E1E1E]/86 via-[#1E1E1E]/42 to-transparent p-5 pt-16 sm:p-7 sm:pt-20">
						<p className="max-w-xl text-[1.05rem] font-medium leading-snug text-[#F4F3EF] sm:text-[1.18rem]">
							{pull}
						</p>
					</div>
				</div>
			</ZoomableFrame>
		</figure>
	);
}

// Centered statement band for a lone pull quote.
function Statement({ text }: { text: string }) {
	return (
		<div className="mt-9 px-2 py-3 text-center">
			<p className="mx-auto max-w-lg text-[1.3rem] font-bold leading-[1.5] tracking-[-0.02em] text-[#1E1E1E] sm:text-[1.45rem]">
				{text}
			</p>
			<span className="mx-auto mt-4 block h-[3px] w-10 bg-[#D5C7EA]" />
		</div>
	);
}

function Feature({ image }: { image: BriefImage }) {
	return (
		<div className="mt-8">
			<Figure image={image} />
		</div>
	);
}

function Split({
	text,
	image,
	flip,
}: {
	text: BriefBlock;
	image: BriefImage;
	flip: boolean;
}) {
	return (
		<div className="mt-8 grid items-center gap-5 sm:grid-cols-12">
			<div className={flip ? "sm:order-2 sm:col-span-5" : "sm:col-span-5"}>
				<div className="[&>*:first-child]:mt-0">
					<Block block={text} />
				</div>
			</div>
			<div className={flip ? "sm:order-1 sm:col-span-7" : "sm:col-span-7"}>
				<Figure image={image} />
			</div>
		</div>
	);
}

function Block({ block }: { block: BriefBlock }) {
	switch (block.type) {
		case "kicker":
			return (
				<div className="mt-10 flex items-center gap-3">
					<span className="h-[2px] w-6 bg-[#D5C7EA]" />
					<p className="text-[0.64rem] font-bold uppercase tracking-[0.26em] text-[#6E6D68]">
						{block.text}
					</p>
				</div>
			);
		case "heading":
			return (
				<h3 className="mt-5 text-[1.65rem] font-extrabold leading-tight tracking-[-0.02em] text-[#1E1E1E] sm:text-[1.85rem]">
					{block.text}
				</h3>
			);
		case "subheading":
			return (
				<p className="mt-2 text-[0.96rem] leading-relaxed text-[#6E6D68]">
					{block.text}
				</p>
			);
		case "pull":
			return (
				<blockquote className="mt-6 border-l-2 border-[#1E1E1E] bg-[#E1DDD3]/45 py-3 pl-5 pr-4">
					<p className="text-[1.12rem] font-medium leading-[1.7] text-[#1E1E1E] sm:text-[1.22rem]">
						{block.text}
					</p>
				</blockquote>
			);
		case "text":
			return (
				<p className="mt-4 text-[0.96rem] leading-[1.85] text-[#3A3936]">
					{block.text}
				</p>
			);
		case "list":
			return (
				<ul className="mt-5 space-y-2.5">
					{block.items.map((item) => (
						<li
							key={item}
							className="flex gap-3 text-[0.96rem] leading-[1.75] text-[#3A3936]"
						>
							<span className="mt-[0.65em] h-1.5 w-1.5 shrink-0 bg-[#1E1E1E]" />
							<span>{item}</span>
						</li>
					))}
				</ul>
			);
		case "image":
			return (
				<div className="mt-8">
					<Figure image={block.image} />
				</div>
			);
		case "duo":
			return (
				<div className="mt-8 grid items-start gap-4 sm:grid-cols-12">
					<div className="sm:col-span-7">
						<Figure image={block.images[0]} />
					</div>
					<div className="sm:col-span-5 sm:mt-12">
						<Figure image={block.images[1]} />
					</div>
				</div>
			);
		case "tabs":
			return <TabsBlock block={block} />;
	}
}

function TabsBlock({
	block,
}: {
	block: Extract<BriefBlock, { type: "tabs" }>;
}) {
	const [tabId, setTabId] = useState(block.tabs[0]?.id ?? "");
	const active = block.tabs.find((tab) => tab.id === tabId) ?? block.tabs[0];
	if (!active) return null;

	return (
		<div className="mt-10">
			<div
				role="tablist"
				aria-label="Sections"
				className="flex flex-wrap gap-1 border-b border-[#1E1E1E]/12"
			>
				{block.tabs.map((tab) => {
					const selected = tab.id === active.id;
					return (
						<button
							key={tab.id}
							type="button"
							role="tab"
							aria-selected={selected}
							onClick={() => setTabId(tab.id)}
							className={`relative -mb-px cursor-pointer px-3.5 py-2.5 text-left transition-colors duration-300 ${
								selected
									? "text-[#1E1E1E]"
									: "text-[#6E6D68] hover:text-[#1E1E1E]"
							}`}
						>
							<span className="block text-[0.84rem] font-bold tracking-tight">
								{tab.label}
							</span>
							{tab.labelEn ? (
								<span className="mt-0.5 block font-mono text-[0.56rem] tracking-[0.18em] opacity-70">
									{tab.labelEn}
								</span>
							) : null}
							<span
								aria-hidden
								className={`absolute inset-x-2 bottom-0 h-[2px] origin-left bg-[#1E1E1E] transition-transform duration-300 ${
									selected ? "scale-x-100" : "scale-x-0"
								}`}
							/>
						</button>
					);
				})}
			</div>
			<div
				key={active.id}
				className="cssda-fade-glide mt-8 [&>*:first-child]:mt-0"
			>
				<Blocks blocks={active.blocks} />
			</div>
		</div>
	);
}

export function BriefDocument({ doc }: { doc: BriefDoc }) {
	const hasKicker = doc.blocks.some((block) => block.type === "kicker");
	const hasHeading = doc.blocks.some((block) => block.type === "heading");

	return (
		<article className="bg-[#F4F3EF] px-7 py-10 text-[#1E1E1E] [&>*:first-child]:mt-0 sm:px-11 sm:py-12">
			{doc.section && !hasKicker ? (
				<p className="text-[0.64rem] font-bold uppercase tracking-[0.26em] text-[#6E6D68]">
					{doc.section}
				</p>
			) : null}
			{!hasHeading ? (
				<>
					<h3 className="mt-4 text-[1.65rem] font-extrabold leading-tight tracking-[-0.02em] text-[#1E1E1E] sm:text-[1.85rem]">
						{doc.title}
					</h3>
					{doc.subtitle ? (
						<p className="mt-2 text-[0.96rem] leading-relaxed text-[#6E6D68]">
							{doc.subtitle}
						</p>
					) : null}
				</>
			) : null}
			<Blocks blocks={doc.blocks} />
		</article>
	);
}
