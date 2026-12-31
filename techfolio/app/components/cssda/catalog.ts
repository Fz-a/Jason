import graduateLogRaw from "../../../content/graduate-log.json";
import type { BriefStore } from "../../lib/brief-types";
import type {
	GraduateCategory,
	GraduateEntry,
} from "../../lib/graduate-types";
import type { Locale } from "../../lib/i18n";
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

export type CssdaCatalogGroup = ProjectCatalogGroup | "graduate";

export type CssdaProjectItem = {
	key: string;
	id: string;
	label: string;
	searchAliases: string;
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
	graduateEntry?: GraduateEntry;
	kind: "showcase" | "company" | "helmet" | "diy" | "graduate";
	group: CssdaCatalogGroup;
	starred: boolean;
	badges: readonly [string, string, string];
	tagLabel: string;
};

export const GRADUATE_CATEGORY_META: Record<
	GraduateCategory,
	{
		en: string;
		zh: string;
		tabEn: string;
		tabZh: string;
		tagEn: string;
		tagZh: string;
	}
> = {
	competition: {
		en: "Graduate · Competition",
		zh: "研途 · 比赛",
		tabEn: "COMPETITIONS",
		tabZh: "比赛",
		tagEn: "COMPETITION",
		tagZh: "竞赛",
	},
	talk: {
		en: "Graduate · Talk",
		zh: "研途 · 讲解",
		tabEn: "TALKS",
		tabZh: "课程讲解",
		tagEn: "LECTURE",
		tagZh: "课程讲解",
	},
	research: {
		en: "Graduate · Research",
		zh: "研途 · 科研",
		tabEn: "RESEARCH",
		tabZh: "科研实验",
		tagEn: "RESEARCH",
		tagZh: "科研实验",
	},
	milestone: {
		en: "Graduate · Log",
		zh: "研途 · 纪事",
		tabEn: "MILESTONES",
		tabZh: "阶段纪事",
		tagEn: "MILESTONE",
		tagZh: "阶段节点",
	},
};

const GRADUATE_ENTRIES: GraduateEntry[] = Array.isArray(graduateLogRaw)
	? [...(graduateLogRaw as unknown as GraduateEntry[])].sort(
			(a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id),
		)
	: [];

const PROJECT_META: Record<
	string,
	{
		badges: readonly [string, string, string];
		tagLabel: string;
		tagLabelZh: string;
	}
> = {
	"zongheng-robot": {
		badges: ["HW", "ROS", "AI"],
		tagLabel: "ROBOTICS",
		tagLabelZh: "机器人",
	},
	"shixun-car": {
		badges: ["EMB", "CTL", "IOT"],
		tagLabel: "CHASSIS",
		tagLabelZh: "底盘控制",
	},
	"vxs-100": {
		badges: ["UAV", "PCB", "RF"],
		tagLabel: "LOW-ALT",
		tagLabelZh: "低空终端",
	},
	rtk: {
		badges: ["RTK", "GNSS", "EMB"],
		tagLabel: "PRECISION",
		tagLabelZh: "精准定位",
	},
	agv: {
		badges: ["AGV", "NAV", "PCB"],
		tagLabel: "INDUSTRY",
		tagLabelZh: "工业应用",
	},
	techmore: {
		badges: ["INTER", "SENS", "UI"],
		tagLabel: "MEDIA",
		tagLabelZh: "交互媒体",
	},
	zongheng: {
		badges: ["HW", "PCB", "SYS"],
		tagLabel: "FULL-TIME",
		tagLabelZh: "全职经历",
	},
	cvte: {
		badges: ["PCB", "EMC", "SMT"],
		tagLabel: "HARDWARE",
		tagLabelZh: "硬件工程",
	},
	moore: {
		badges: ["INTER", "SENS", "DEMO"],
		tagLabel: "INTERN",
		tagLabelZh: "实习经历",
	},
	"smart-clothes": {
		badges: ["IOT", "BLE", "SENS"],
		tagLabel: "WEARABLE",
		tagLabelZh: "智能穿戴",
	},
	"fire-warning": {
		badges: ["CV", "JETSON", "AI"],
		tagLabel: "EDGE AI",
		tagLabelZh: "边缘视觉",
	},
	robotman: {
		badges: ["ROS", "MCU", "MECH"],
		tagLabel: "CAMPUS",
		tagLabelZh: "校园战队",
	},
	"defense-education": {
		badges: ["TEAM", "LEAD", "EDU"],
		tagLabel: "CAMPUS",
		tagLabelZh: "校园实践",
	},
	"safe-campus-service": {
		badges: ["SYS", "IOT", "WEB"],
		tagLabel: "SERVICE",
		tagLabelZh: "校园服务",
	},
	"drone-workstation": {
		badges: ["UAV", "DOCK", "AUTO"],
		tagLabel: "UAV HUB",
		tagLabelZh: "无人机站",
	},
	"smart-helmet": {
		badges: ["MAKE", "HW", "PROD"],
		tagLabel: "MAKE",
		tagLabelZh: "硬件造物",
	},
	"diy-wall": {
		badges: ["DIY", "LAB", "3DP"],
		tagLabel: "9 BUILDS",
		tagLabelZh: "九件作品",
	},
	volunteering: {
		badges: ["COMM", "TEAM", "ACT"],
		tagLabel: "SOCIETY",
		tagLabelZh: "志愿服务",
	},
	xinghuo: {
		badges: ["LEAD", "CLUB", "TECH"],
		tagLabel: "SOCIETY",
		tagLabelZh: "科技社区",
	},
	"maker-meetings": {
		badges: ["TALK", "DEMO", "MAKE"],
		tagLabel: "MAKER",
		tagLabelZh: "创客交流",
	},
	exhibitions: {
		badges: ["EXPO", "LIVE", "DEMO"],
		tagLabel: "EXHIBITION",
		tagLabelZh: "展会路演",
	},
};

const PROJECT_ZH_LABEL: Record<string, string> = {
	"zongheng-robot": "纵横教育机器人",
	"shixun-car": "实训智能小车",
	"vxs-100": "VXS-100 手持终端",
	rtk: "农机 RTK 精准定位",
	agv: "工业 AGV 与遥控器",
	techmore: "TechMore 交互装置",
	zongheng: "广州纵横智能",
	cvte: "广州视源股份 CVTE",
	moore: "深圳摩尔创意",
	"smart-clothes": "适老智能穿戴服饰",
	"fire-warning": "边缘 AI 火灾早期预警",
	robotman: "Robotman 机器人战队",
	"defense-education": "国防教育实践团",
	"safe-campus-service": "平安校园服务队",
	"drone-workstation": "无人机智能工作站",
	"smart-helmet": "智能安全头盔",
	"diy-wall": "工作台造物墙",
	volunteering: "校园志愿服务",
	xinghuo: "星火 HUBDAY",
	"maker-meetings": "柴火创客交流",
	exhibitions: "科技展会与演示",
};

const GROUP_SECTION_LABEL: Record<
	Locale,
	Record<ProjectCatalogGroup, string>
> = {
	en: {
		work: "Work",
		companies: "Companies",
		university: "University",
		diy: "Make",
		society: "Society",
	},
	zh: {
		work: "工作项目",
		companies: "企业履历",
		university: "校园科研",
		diy: "个人造物",
		society: "社区实践",
	},
};

const ROLE_ZH: Record<string, string> = {
	"Full-time": "全职工程师",
	Internship: "实习经历",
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

const DISCIPLINE_MATCHERS: Record<string, readonly string[]> = {
	hardware: ["hw", "pcb", "smt", "emc", "make", "diy", "3dp"],
	硬件系统: ["hw", "pcb", "smt", "emc", "make", "diy", "3dp"],
	硬件: ["hw", "pcb", "smt", "emc", "make", "diy", "3dp"],
	embedded: ["emb", "mcu", "rtk", "gnss", "ble", "iot", "ctl", "sens", "rf"],
	嵌入式: ["emb", "mcu", "rtk", "gnss", "ble", "iot", "ctl", "sens", "rf"],
	robotics: ["ros", "agv", "uav", "nav", "dock", "chassis", "mech", "auto"],
	机器人: ["ros", "agv", "uav", "nav", "dock", "chassis", "mech", "auto"],
	"edge ai": ["ai", "cv", "jetson", "inter", "smart"],
	边缘智能: ["ai", "cv", "jetson", "inter", "smart"],
};

export function matchesProjectQuery(
	item: CssdaProjectItem,
	rawQuery: string,
): boolean {
	const q = rawQuery.trim().toLowerCase();
	if (!q) return true;
	const haystack = [
		item.label,
		item.searchAliases,
		item.section,
		item.subtitle ?? "",
		item.summary ?? "",
		item.tagLabel,
		...item.badges,
	]
		.join(" ")
		.toLowerCase();
	if (haystack.includes(q)) return true;

	const tokens = DISCIPLINE_MATCHERS[q];
	if (tokens) {
		return tokens.some((tok) => haystack.includes(tok));
	}
	return false;
}

export function buildGraduateCatalog(locale: Locale = "en"): CssdaProjectItem[] {
	return GRADUATE_ENTRIES.map((g) => {
		const catMeta =
			GRADUATE_CATEGORY_META[g.category] ?? GRADUATE_CATEGORY_META.milestone;
		return {
			key: g.id,
			id: g.id,
			label: locale === "zh" ? g.titleZh || g.title : g.title,
			searchAliases: [
				g.title,
				g.titleZh,
				g.subtitle ?? "",
				g.subtitleZh ?? "",
				g.location ?? "",
				g.locationZh ?? "",
				g.date,
				g.category,
				catMeta.en,
				catMeta.zh,
				"graduate 研途 研究生",
			].join(" "),
			section: `${g.date} · ${locale === "zh" ? catMeta.zh : catMeta.en}`,
			imageSrc: g.cover.src,
			imageAlt: locale === "zh" ? g.cover.altZh || g.cover.alt : g.cover.alt,
			subtitle: locale === "zh" ? g.subtitleZh || g.subtitle : g.subtitle,
			summary:
				locale === "zh"
					? g.storyZh[0] || g.story[0]
					: g.story[0] || g.storyZh[0],
			graduateEntry: g,
			kind: "graduate" as const,
			group: "graduate" as const,
			starred: Boolean(g.starred),
			badges: g.badges,
			tagLabel: locale === "zh" ? catMeta.tagZh : catMeta.tagEn,
		};
	});
}

export function buildCssdaCatalog(
	t: (k: string) => string,
	overrides: BriefStore,
	locale: Locale = "en",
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
		const rawMeta = PROJECT_META[entry.id] ?? {
			badges: ["HW", "EMB", "SYS"] as const,
			tagLabel: entry.group.toUpperCase(),
			tagLabelZh: GROUP_SECTION_LABEL.zh[entry.group],
		};
		const meta = {
			badges: rawMeta.badges,
			tagLabel: locale === "zh" ? rawMeta.tagLabelZh : rawMeta.tagLabel,
		};

		if (entry.kind === "showcase") {
			const s = showcaseById.get(entry.id);
			if (!s) continue;
			const ov = overrides[entry.id];
			const enLabel = ov?.title || s.title;
			const zhLabel = PROJECT_ZH_LABEL[s.id] ?? enLabel;
			items.push({
				key: s.id,
				id: s.id,
				label: locale === "zh" ? zhLabel : enLabel,
				searchAliases: `${enLabel} ${zhLabel}`,
				section: GROUP_SECTION_LABEL[locale][entry.group],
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
			const enLabel = ov?.title || c.company;
			const zhLabel = PROJECT_ZH_LABEL[c.id] ?? enLabel;
			items.push({
				key: c.id,
				id: c.id,
				label: locale === "zh" ? zhLabel : enLabel,
				searchAliases: `${enLabel} ${zhLabel}`,
				section: locale === "zh" ? (ROLE_ZH[c.role] ?? c.role) : c.role,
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
			const enLabel = helmet.title;
			const zhLabel = PROJECT_ZH_LABEL["smart-helmet"] ?? enLabel;
			items.push({
				key: "smart-helmet",
				id: "smart-helmet",
				label: locale === "zh" ? zhLabel : enLabel,
				searchAliases: `${enLabel} ${zhLabel}`,
				section: locale === "zh" ? "个人造物" : "Make",
				imageSrc:
					hCover?.src ??
					helmet.images[0]?.src ??
					"/experience/make/helmet-product.webp",
				imageAlt: hCover?.alt || helmet.images[0]?.alt || helmet.title,
				imageScale: hCover?.scale,
				imageTx: hCover?.tx,
				imageTy: hCover?.ty,
				subtitle: locale === "zh" ? zhLabel : helmet.title,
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
			const enLabel = diyWall.title;
			const zhLabel = PROJECT_ZH_LABEL["diy-wall"] ?? enLabel;
			items.push({
				key: "diy-wall",
				id: "diy-wall",
				label: locale === "zh" ? zhLabel : enLabel,
				searchAliases: `${enLabel} ${zhLabel}`,
				section: locale === "zh" ? "造物 · DIY" : "Make · DIY",
				imageSrc:
					dCover?.src ??
					diyWall.items[4]?.image.src ??
					diyWall.items[0]?.image.src ??
					"",
				imageAlt: dCover?.alt || diyWall.items[0]?.image.alt || diyWall.title,
				imageScale: dCover?.scale,
				imageTx: dCover?.tx,
				imageTy: dCover?.ty,
				subtitle: locale === "zh" ? zhLabel : diyWall.title,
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
