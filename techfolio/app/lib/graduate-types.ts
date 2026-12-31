export type GraduateCategory =
	| "competition"
	| "talk"
	| "research"
	| "milestone";

export type GraduatePhoto = {
	src: string;
	alt: string;
	altZh?: string;
	caption?: string;
	captionZh?: string;
	width?: number;
	height?: number;
};

export type GraduateEntry = {
	/** Stable URL-safe slug, e.g. "grad-2026-10-uav-competition" */
	id: string;
	/** ISO-like date string: "YYYY-MM" or "YYYY-MM-DD" (used for newest-first sorting) */
	date: string;
	category: GraduateCategory;
	title: string;
	titleZh: string;
	subtitle?: string;
	subtitleZh?: string;
	location?: string;
	locationZh?: string;
	/** Three short uppercase tags shown on cards and overlays */
	badges: [string, string, string];
	starred?: boolean;
	cover: GraduatePhoto;
	story: string[];
	storyZh: string[];
	highlights?: string[];
	highlightsZh?: string[];
	gallery?: GraduatePhoto[];
};
