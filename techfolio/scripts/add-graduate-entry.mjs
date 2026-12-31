#!/usr/bin/env node
/**
 * Graduate Log Ingestion & Maintenance CLI (`techfolio/scripts/add-graduate-entry.mjs`)
 *
 * Automates managing private graduate-school event cards (competition, talk,
 * research experiment, milestone):
 *   1. Auto-orients (EXIF), resizes (<=1600px), and converts raw photos to WebP.
 *   2. Saves optimized assets to `techfolio/public/experience/graduate/<id>/`
 *      and cleans up stale `NN.webp` files if gallery size shrinks on update.
 *   3. Validates schema, verifies on-disk asset integrity, and keeps
 *      `techfolio/content/graduate-log.json` sorted newest-first.
 *
 * Usage:
 *   node techfolio/scripts/add-graduate-entry.mjs --manifest <path-to-manifest.json>
 *   node techfolio/scripts/add-graduate-entry.mjs --list
 *   node techfolio/scripts/add-graduate-entry.mjs --set-date <entry-id> <YYYY-MM[-DD]>
 *   node techfolio/scripts/add-graduate-entry.mjs --validate
 *   node techfolio/scripts/add-graduate-entry.mjs --remove <entry-id>
 */
import {
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TECHFOLIO_ROOT = path.resolve(__dirname, "..");
const LOG_FILE = path.join(TECHFOLIO_ROOT, "content", "graduate-log.json");
const PUBLIC_DIR = path.join(TECHFOLIO_ROOT, "public");
const PUBLIC_GRAD_DIR = path.join(PUBLIC_DIR, "experience", "graduate");

const DATE_RE = /^\d{4}-\d{2}(-\d{2})?$/;
const VALID_CATEGORIES = new Set([
	"competition",
	"talk",
	"research",
	"milestone",
]);

function compareEntries(a, b) {
	return (
		String(b.date ?? "").localeCompare(String(a.date ?? "")) ||
		String(a.id ?? "").localeCompare(String(b.id ?? ""))
	);
}

function readLog() {
	if (!existsSync(LOG_FILE)) return [];
	const raw = readFileSync(LOG_FILE, "utf8");
	const parsed = JSON.parse(raw);
	return Array.isArray(parsed) ? parsed : [];
}

function writeLog(entries) {
	const sorted = [...entries].sort(compareEntries);
	writeFileSync(LOG_FILE, `${JSON.stringify(sorted, null, 2)}\n`, "utf8");
}

function slugifyId(raw) {
	return String(raw || "")
		.trim()
		.toLowerCase()
		.replace(/[^a-z0-9-]+/g, "-")
		.replace(/^-+|-+$/g, "");
}

async function processPhoto(sourcePath, outFile, publicSrc, meta) {
	if (!existsSync(sourcePath)) {
		throw new Error(`Photo not found: ${sourcePath}`);
	}
	mkdirSync(path.dirname(outFile), { recursive: true });
	const info = await sharp(sourcePath)
		.rotate()
		.resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
		.webp({ quality: 86, effort: 5 })
		.toFile(outFile);

	return {
		src: publicSrc,
		alt: meta.alt || "Graduate school photo",
		...(meta.altZh ? { altZh: meta.altZh } : {}),
		...(meta.caption ? { caption: meta.caption } : {}),
		...(meta.captionZh ? { captionZh: meta.captionZh } : {}),
		width: info.width,
		height: info.height,
	};
}

function cleanupStaleGalleryFiles(entryDir, keepFileNames) {
	if (!existsSync(entryDir)) return;
	for (const file of readdirSync(entryDir)) {
		if (!keepFileNames.has(file)) {
			rmSync(path.join(entryDir, file), { force: true });
		}
	}
}

function validateLog() {
	const entries = readLog();
	const errors = [];
	const warnings = [];
	const seenIds = new Set();
	const referencedFiles = new Set();

	for (let i = 0; i < entries.length; i++) {
		const e = entries[i];
		const label = e?.id || `entry[${i}]`;

		if (!e?.id || slugifyId(e.id) !== e.id) {
			errors.push(`${label}: invalid id "${e?.id}"`);
		} else if (seenIds.has(e.id)) {
			errors.push(`${label}: duplicate id`);
		} else {
			seenIds.add(e.id);
		}

		if (!DATE_RE.test(String(e?.date || ""))) {
			errors.push(`${label}: invalid date "${e?.date}"`);
		}
		if (!VALID_CATEGORIES.has(e?.category)) {
			errors.push(`${label}: invalid category "${e?.category}"`);
		}
		if (!e?.title || !e?.titleZh) {
			errors.push(`${label}: missing bilingual title/titleZh`);
		}
		if (!Array.isArray(e?.badges) || e.badges.length !== 3) {
			errors.push(`${label}: badges must have exactly 3 items`);
		}

		const photos = [e?.cover, ...(Array.isArray(e?.gallery) ? e.gallery : [])];
		for (const photo of photos) {
			if (!photo?.src) {
				errors.push(`${label}: missing photo src`);
				continue;
			}
			const rel = photo.src.replace(/^\/+/, "");
			const diskPath = path.join(PUBLIC_DIR, rel);
			referencedFiles.add(path.resolve(diskPath));
			if (!existsSync(diskPath)) {
				errors.push(`${label}: missing file on disk -> ${photo.src}`);
			}
		}

		if (i > 0 && compareEntries(entries[i - 1], e) > 0) {
			warnings.push(`${label}: out of newest-first sort order`);
		}
	}

	// Detect orphaned files/directories under public/experience/graduate
	if (existsSync(PUBLIC_GRAD_DIR)) {
		for (const dirName of readdirSync(PUBLIC_GRAD_DIR)) {
			const dirPath = path.join(PUBLIC_GRAD_DIR, dirName);
			if (!seenIds.has(dirName)) {
				warnings.push(`Orphan asset directory: public/experience/graduate/${dirName}`);
				continue;
			}
			for (const fileName of readdirSync(dirPath)) {
				const full = path.resolve(dirPath, fileName);
				if (!referencedFiles.has(full)) {
					warnings.push(
						`Orphan asset file: public/experience/graduate/${dirName}/${fileName}`,
					);
				}
			}
		}
	}

	if (warnings.length) {
		for (const w of warnings) console.warn(`[graduate-log] WARN: ${w}`);
	}
	if (errors.length) {
		for (const err of errors) console.error(`[graduate-log] ERROR: ${err}`);
		process.exitCode = 1;
		return;
	}

	console.log(
		`[graduate-log] OK — ${entries.length} entries & ${referencedFiles.size} WebP asset(s) verified.`,
	);
}

function parseArgs(argv) {
	const args = {};
	for (let i = 0; i < argv.length; i++) {
		const token = argv[i];
		if (token === "--list") args.list = true;
		else if (token === "--validate") args.validate = true;
		else if (token === "--manifest" && argv[i + 1]) args.manifest = argv[++i];
		else if (token === "--remove" && argv[i + 1]) args.remove = argv[++i];
		else if (token === "--set-date" && argv[i + 1] && argv[i + 2]) {
			args.setDate = { id: argv[++i], date: argv[++i] };
		}
	}
	return args;
}

async function main() {
	const args = parseArgs(process.argv.slice(2));

	if (args.list) {
		const entries = readLog();
		if (entries.length === 0) {
			console.log("[graduate-log] 0 entries recorded yet.");
			return;
		}
		for (const e of entries) {
			const photoCount = 1 + (Array.isArray(e.gallery) ? e.gallery.length : 0);
			console.log(
				`- ${e.date} | ${e.id} [${e.category}, ${photoCount}p] ${e.titleZh} / ${e.title}`,
			);
		}
		return;
	}

	if (args.validate) {
		validateLog();
		return;
	}

	if (args.setDate) {
		const { id, date } = args.setDate;
		if (!DATE_RE.test(date)) {
			throw new Error(`Invalid date "${date}". Expected YYYY-MM or YYYY-MM-DD.`);
		}
		const entries = readLog();
		const target = entries.find((e) => e.id === id);
		if (!target) {
			console.error(`[graduate-log] Entry not found: ${id}`);
			process.exitCode = 1;
			return;
		}
		const prev = target.date;
		target.date = date;
		writeLog(entries);
		console.log(`[graduate-log] Updated date for "${id}": ${prev} -> ${date}`);
		return;
	}

	if (args.remove) {
		const entries = readLog();
		const next = entries.filter((e) => e.id !== args.remove);
		if (next.length === entries.length) {
			console.error(`[graduate-log] Entry not found: ${args.remove}`);
			process.exitCode = 1;
			return;
		}
		writeLog(next);
		const assetDir = path.join(PUBLIC_GRAD_DIR, args.remove);
		if (existsSync(assetDir)) {
			rmSync(assetDir, { recursive: true, force: true });
		}
		console.log(
			`[graduate-log] Removed "${args.remove}" (${next.length} remaining).`,
		);
		return;
	}

	if (!args.manifest) {
		console.error(
			"Usage:\n" +
				"  node techfolio/scripts/add-graduate-entry.mjs --manifest <manifest.json>\n" +
				"  node techfolio/scripts/add-graduate-entry.mjs --list\n" +
				"  node techfolio/scripts/add-graduate-entry.mjs --set-date <id> <YYYY-MM[-DD]>\n" +
				"  node techfolio/scripts/add-graduate-entry.mjs --validate\n" +
				"  node techfolio/scripts/add-graduate-entry.mjs --remove <id>",
		);
		process.exitCode = 1;
		return;
	}

	const manifestPath = path.resolve(args.manifest);
	const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));

	const id = slugifyId(manifest.id);
	if (!id) throw new Error("Manifest requires a valid URL-safe `id`.");
	if (!DATE_RE.test(String(manifest.date || ""))) {
		throw new Error("Manifest `date` must be YYYY-MM or YYYY-MM-DD.");
	}
	if (!VALID_CATEGORIES.has(manifest.category)) {
		throw new Error(
			`Invalid category "${manifest.category}". Must be one of: ${[...VALID_CATEGORIES].join(", ")}`,
		);
	}
	if (!manifest.title || !manifest.titleZh) {
		throw new Error("Manifest requires both `title` (EN) and `titleZh` (ZH).");
	}
	if (!manifest.cover?.source) {
		throw new Error("Manifest requires `cover.source` (absolute path to cover photo).");
	}

	const badges = Array.isArray(manifest.badges)
		? manifest.badges.slice(0, 3).map((b) => String(b).toUpperCase())
		: [];
	while (badges.length < 3) badges.push("GRAD");

	const entryDir = path.join(PUBLIC_GRAD_DIR, id);
	const keepFiles = new Set(["cover.webp"]);
	const cover = await processPhoto(
		manifest.cover.source,
		path.join(entryDir, "cover.webp"),
		`/experience/graduate/${id}/cover.webp`,
		manifest.cover,
	);

	const gallery = [];
	if (Array.isArray(manifest.gallery)) {
		for (let i = 0; i < manifest.gallery.length; i++) {
			const item = manifest.gallery[i];
			if (!item?.source) continue;
			const fileName = `${String(i + 1).padStart(2, "0")}.webp`;
			keepFiles.add(fileName);
			const photo = await processPhoto(
				item.source,
				path.join(entryDir, fileName),
				`/experience/graduate/${id}/${fileName}`,
				item,
			);
			gallery.push(photo);
		}
	}
	cleanupStaleGalleryFiles(entryDir, keepFiles);

	const entry = {
		id,
		date: String(manifest.date),
		category: manifest.category,
		title: String(manifest.title).trim(),
		titleZh: String(manifest.titleZh).trim(),
		...(manifest.subtitle ? { subtitle: String(manifest.subtitle).trim() } : {}),
		...(manifest.subtitleZh
			? { subtitleZh: String(manifest.subtitleZh).trim() }
			: {}),
		...(manifest.location ? { location: String(manifest.location).trim() } : {}),
		...(manifest.locationZh
			? { locationZh: String(manifest.locationZh).trim() }
			: {}),
		badges,
		...(manifest.starred ? { starred: true } : {}),
		cover,
		story: Array.isArray(manifest.story) ? manifest.story : [],
		storyZh: Array.isArray(manifest.storyZh) ? manifest.storyZh : [],
		...(Array.isArray(manifest.highlights) && manifest.highlights.length
			? { highlights: manifest.highlights }
			: {}),
		...(Array.isArray(manifest.highlightsZh) && manifest.highlightsZh.length
			? { highlightsZh: manifest.highlightsZh }
			: {}),
		...(gallery.length ? { gallery } : {}),
	};

	const existing = readLog().filter((e) => e.id !== id);
	existing.unshift(entry);
	writeLog(existing);

	console.log(`[graduate-log] Saved entry "${id}" (${entry.date})`);
	console.log(`  Cover:   ${cover.src} (${cover.width}x${cover.height})`);
	console.log(`  Gallery: ${gallery.length} extra photo(s)`);
	console.log(
		`  Total:   ${existing.length} graduate entry(ies) in content/graduate-log.json`,
	);
}

main().catch((err) => {
	console.error("[graduate-log] Failed:", err instanceof Error ? err.message : err);
	process.exitCode = 1;
});
