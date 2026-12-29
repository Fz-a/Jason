import type { BriefStore } from "../../lib/brief-types";
import {
	listProjectCatalog,
	type ProjectCatalogGroup,
} from "../../projects/project-catalog";
import {
	makeEssay,
	type MakeDiyItem,
	type MakeImage,
} from "../../projects/make-essay";
import { societyShowcases } from "../../projects/society-showcases";
import {
	universityProjectShowcases,
	type UniversityShowcase,
} from "../../projects/university-showcases";
import { workCompanies, workShowcases } from "../../projects/work-showcases";

export type CssdaProjectItem = {
	key: string;
	id: string;
	label: string;
	section: string;
	imageSrc: string;
	imageAlt: string;
	imageScale?: number;
	imageTx?: number;
	imageTy?: number;
	subtitle?: string;
	summary?: string;
	showcase?: UniversityShowcase;
	body?: string[];
	pull?: string;
	helmetImages?: MakeImage[];
	diyItems?: MakeDiyItem[];
	kind: "showcase" | "company" | "helmet" | "diy";
	group: ProjectCatalogGroup;
	starred: boolean;
	badges: readonly [string, string, string];
	tagLabel: string;
};

const PROJECT_META: Record<
	string,
	{ badges: readonly [string, string, string]; tagLabel: string }
> = {
	"zongheng-robot": { badges: ["HW", "ROS", "AI"], tagLabel: "ROBOTICS" },
	"shixun-car": { badges: ["EMB", "CTL", "IOT"], tagLabel: "CHASSIS" },
	"vxs-100": { badges: ["UAV", "PCB", "RF"], tagLabel: "LOW-ALT" },
	rtk: { badges: ["RTK", "GNSS", "EMB"], tagLabel: "PRECISION" },
	agv: { badges: ["AGV", "NAV", "PCB"], tagLabel: "INDUSTRY" },
	techmore: { badges: ["INTER", "SENS", "UI"], tagLabel: "MEDIA" },
	zongheng: { badges: ["HW", "PCB", "SYS"], tagLabel: "FULL-TIME" },
	cvte: { badges: ["PCB", "EMC", "SMT"], tagLabel: "HARDWARE" },
	"smart-clothes": { badges: ["IOT", "BLE", "SENS"], tagLabel: "WEARABLE" },
	"fire-warning": { badges: ["CV", "JETSON", "AI"], tagLabel: "EDGE AI" },
	robotman: { badges: ["ROS", "MCU", "MECH"], tagLabel: "CAMPUS" },
	"safe-campus-service": { badges: ["SYS", "IOT", "WEB"], tagLabel: "SERVICE" },
	"drone-workstation": { badges: ["UAV", "DOCK", "AUTO"], tagLabel: "UAV HUB" },
	"smart-helmet": { badges: ["MAKE", "HW", "PROD"], tagLabel: "MAKE" },
	"diy-wall": { badges: ["DIY", "LAB", "3DP"], tagLabel: "9 BUILDS" },
	volunteering: { badges: ["COMM", "TEAM", "ACT"], tagLabel: "SOCIETY" },
	xinghuo: { badges: ["LEAD", "CLUB", "TECH"], tagLabel: "SOCIETY" },
	"maker-meetings": { badges: ["TALK", "DEMO", "MAKE"], tagLabel: "MAKER" },
	exhibitions: { badges: ["EXPO", "LIVE", "DEMO"], tagLabel: "EXHIBITION" },
};

const GROUP_SECTION_LABEL: Record<ProjectCatalogGroup, string> = {
	work: "Work",
	companies: "Companies",
	university: "University",
	diy: "Make",
	society: "Society",
};

function firstSpreadBlurb(
	s: Pick<UniversityShowcase, "preview" | "spreads" | "subtitle">,
): string | undefined {
	const parts: string[] = [];
	const push = (line?: string) => {
		const trimmed = line?.trim();
		if (!trimmed || parts.includes(trimmed)) return;
		parts.push(trimmed);
	};

	for (const line of s.preview ?? []) push(line);

	for (const spread of s.spreads) {
		if (parts.length >= 2) break;
		if ("body" in spread && Array.isArray(spread.body)) {
			for (const line of spread.body) {
				push(line);
				if (parts.length >= 2) break;
			}
		}
		if (
			parts.length < 2 &&
			"subtitle" in spread &&
			typeof spread.subtitle === "string"
		) {
			push(spread.subtitle !== s.subtitle ? spread.subtitle : undefined);
		}
	}

	return parts.length ? parts.join(" ") : undefined;
}

export function matchesProjectQuery(
	item: CssdaProjectItem,
	rawQuery: string,
): boolean {
	const q = rawQuery.trim().toLowerCase();
	if (!q) return true;
	return [
		item.label,
		item.section,
		item.subtitle ?? "",
		item.summary ?? "",
		item.tagLabel,
		...item.badges,
	]
		.join(" ")
		.toLowerCase()
		.includes(q);
}

export function buildCssdaCatalog(
	t: (k: string) => string,
	overrides: BriefStore,
): CssdaProjectItem[] {
	const coverOf = (id: string) => {
		const img = overrides[id]?.cardImage;
		return img?.src ? img : undefined;
	};
	const showcaseById = new Map<string, UniversityShowcase>([
		...workShowcases.map((s) => [s.id, s] as const),
		...universityProjectShowcases.map((s) => [s.id, s] as const),
		...societyShowcases.map((s) => [s.id, s] as const),
	]);
	const companyById = new Map<string, (typeof workCompanies)[number]>(
		workCompanies.map((c) => [c.id, c]),
	);
	const helmet = makeEssay.find((b) => b.type === "helmet");
	const diyWall = makeEssay.find((b) => b.type === "diy-wall");

	const items: CssdaProjectItem[] = [];

	for (const entry of listProjectCatalog()) {
		const cover = coverOf(entry.id);
		const meta = PROJECT_META[entry.id] ?? {
			badges: ["HW", "EMB", "SYS"] as const,
			tagLabel: entry.group.toUpperCase(),
		};

		if (entry.kind === "showcase") {
			const s = showcaseById.get(entry.id);
			if (!s) continue;
			const ov = overrides[entry.id];
			items.push({
				key: s.id,
				id: s.id,
				label: ov?.title || s.title,
				section: GROUP_SECTION_LABEL[entry.group],
				imageSrc: cover?.src ?? s.cardImage.src,
				imageAlt: cover?.alt || s.cardImage.alt,
				imageScale: cover?.scale,
				imageTx: cover?.tx,
				imageTy: cover?.ty,
				subtitle: ov?.subtitle || s.subtitle,
				summary: firstSpreadBlurb(s),
				showcase: s,
				kind: "showcase",
				group: entry.group,
				starred: Boolean(entry.starred),
				...meta,
			});
			continue;
		}

		if (entry.kind === "company") {
			const c = companyById.get(entry.id);
			if (!c) continue;
			const ov = overrides[entry.id];
			items.push({
				key: c.id,
				id: c.id,
				label: ov?.title || c.company,
				section: c.role,
				imageSrc: cover?.src ?? c.image.src,
				imageAlt: cover?.alt || c.image.alt,
				imageScale: cover?.scale,
				imageTx: cover?.tx,
				imageTy: cover?.ty,
				subtitle: ov?.subtitle || c.company,
				summary: c.brief?.[0] ? `${c.summary} ${c.brief[0]}` : c.summary,
				body: [...c.brief],
				kind: "company",
				group: entry.group,
				starred: Boolean(entry.starred),
				...meta,
			});
			continue;
		}

		if (entry.kind === "helmet" && helmet && helmet.type === "helmet") {
			const hCover = cover ?? coverOf("smart-helmet");
			items.push({
				key: "smart-helmet",
				id: "smart-helmet",
				label: helmet.title,
				section: "Make",
				imageSrc:
					hCover?.src ??
					helmet.images[0]?.src ??
					"/experience/make/helmet-product.webp",
				imageAlt: hCover?.alt || helmet.images[0]?.alt || helmet.title,
				imageScale: hCover?.scale,
				imageTx: hCover?.tx,
				imageTy: hCover?.ty,
				subtitle: helmet.title,
				summary: helmet.pull,
				pull: helmet.pull,
				body: helmet.body,
				helmetImages: [...helmet.images],
				kind: "helmet",
				group: entry.group,
				starred: Boolean(entry.starred),
				...meta,
			});
			continue;
		}

		if (entry.kind === "diy" && diyWall && diyWall.type === "diy-wall") {
			const dCover = cover ?? coverOf("make-diy") ?? coverOf("diy-wall");
			items.push({
				key: "diy-wall",
				id: "diy-wall",
				label: diyWall.title,
				section: "Make · DIY",
				imageSrc:
					dCover?.src ??
					diyWall.items[4]?.image.src ??
					diyWall.items[0]?.image.src ??
					"",
				imageAlt: dCover?.alt || diyWall.items[0]?.image.alt || diyWall.title,
				imageScale: dCover?.scale,
				imageTx: dCover?.tx,
				imageTy: dCover?.ty,
				subtitle: diyWall.title,
				summary: t("core.diy.lede"),
				diyItems: [...diyWall.items],
				kind: "diy",
				group: entry.group,
				starred: Boolean(entry.starred),
				...meta,
			});
		}
	}

	return items;
}

export function getDiyCollageItems(): MakeDiyItem[] {
	const diyWall = makeEssay.find((b) => b.type === "diy-wall");
	return diyWall && diyWall.type === "diy-wall"
		? diyWall.items.slice(0, 9)
		: [];
}
