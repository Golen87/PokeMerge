/**
 * Run: npm run generate-atlas -- [path/to/example.config.json ...]
 * Without arguments, recursively discover *.config.json under src/assets/items/.
 *
 * Config paths and outputs are relative to the config file. `images` maps frame
 * names to source paths. Optional settings: trim.enabled (true),
 * trim.alphaThreshold (0), padding (2), and extrude (1).
 *
 * Extrusion repeats the cropped edge pixels on every side; padding adds empty
 * pixels outside that extrusion, also on every side. Neither changes frame size.
 * Images are never scaled or rotated. Outputs use Phaser's multi-atlas format,
 * with one PNG per config and metadata preserving the original image bounds.
 */
import { glob, readFile, writeFile } from "node:fs/promises";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const MAX_DIMENSION = 4096;
const CHANNELS = 4;

interface Rect {
	x: number;
	y: number;
	w: number;
	h: number;
}

interface Config {
	name: string;
	trim: { enabled: boolean; alphaThreshold: number };
	padding: number;
	extrude: number;
	images: Record<string, string>;
}

interface Sprite {
	name: string;
	sourceSize: { w: number; h: number };
	bounds: Rect;
	pixels: Buffer;
	w: number;
	h: number;
}

interface Placement extends Rect {
	sprite: Sprite;
}

function object(value: unknown, label: string): Record<string, unknown> {
	if (!value || typeof value !== "object" || Array.isArray(value)) {
		throw new Error(`${label} must be an object.`);
	}
	return value as Record<string, unknown>;
}

function checkKeys(
	value: Record<string, unknown>,
	keys: string[],
	label: string,
) {
	for (const key of Object.keys(value)) {
		if (!keys.includes(key))
			throw new Error(`Unknown ${label} setting: ${key}`);
	}
}

function integer(
	value: unknown,
	fallback: number,
	label: string,
	maximum: number,
): number {
	if (value === undefined) return fallback;
	if (
		typeof value !== "number" ||
		!Number.isInteger(value) ||
		value < 0 ||
		value > maximum
	) {
		throw new Error(`${label} must be an integer between 0 and ${maximum}.`);
	}
	return value;
}

async function readConfig(path: string): Promise<Config> {
	const data = object(JSON.parse(await readFile(path, "utf8")), "Config");
	checkKeys(data, ["name", "trim", "padding", "extrude", "images"], "config");
	if (
		typeof data.name !== "string" ||
		!/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(data.name)
	) {
		throw new Error(
			"name must contain only letters, numbers, underscores, or hyphens.",
		);
	}
	const trim = object(data.trim ?? {}, "trim");
	checkKeys(trim, ["enabled", "alphaThreshold"], "trim");
	if (trim.enabled !== undefined && typeof trim.enabled !== "boolean") {
		throw new Error("trim.enabled must be a boolean.");
	}
	const images = object(data.images, "images");
	if (!Object.keys(images).length)
		throw new Error("images must include at least one source image.");
	for (const [name, path] of Object.entries(images)) {
		if (!name.trim() || name === "__BASE")
			throw new Error(`Invalid frame name: ${name}`);
		if (typeof path !== "string" || !path.trim()) {
			throw new Error(`Image path for ${name} must be a non-empty string.`);
		}
	}
	return {
		name: data.name,
		trim: {
			enabled: trim.enabled ?? true,
			alphaThreshold: integer(
				trim.alphaThreshold,
				0,
				"trim.alphaThreshold",
				255,
			),
		},
		padding: integer(data.padding, 2, "padding", MAX_DIMENSION),
		extrude: integer(data.extrude, 1, "extrude", MAX_DIMENSION),
		images: images as Record<string, string>,
	};
}

function alphaBounds(
	pixels: Buffer,
	width: number,
	height: number,
	threshold: number,
): Rect {
	let left = width,
		top = height,
		right = -1,
		bottom = -1;
	for (let y = 0; y < height; y++) {
		for (let x = 0; x < width; x++) {
			if (pixels[(y * width + x) * CHANNELS + 3] <= threshold) continue;
			left = Math.min(left, x);
			top = Math.min(top, y);
			right = Math.max(right, x);
			bottom = Math.max(bottom, y);
		}
	}
	if (right < left)
		throw new Error(
			`No pixels have alpha above ${threshold}; disable trim to keep an empty image.`,
		);
	return { x: left, y: top, w: right - left + 1, h: bottom - top + 1 };
}

async function readSprite(
	name: string,
	path: string,
	config: Config,
): Promise<Sprite> {
	try {
		const { data, info } = await sharp(path)
			.toColourspace("srgb")
			.ensureAlpha()
			.raw()
			.toBuffer({ resolveWithObject: true });
		const bounds = config.trim.enabled
			? alphaBounds(data, info.width, info.height, config.trim.alphaThreshold)
			: { x: 0, y: 0, w: info.width, h: info.height };
		const border = config.padding + config.extrude;
		const w = bounds.w + 2 * border;
		const h = bounds.h + 2 * border;
		if (w > MAX_DIMENSION || h > MAX_DIMENSION) {
			throw new Error(
				`Padded size ${w}x${h} exceeds the ${MAX_DIMENSION}x${MAX_DIMENSION} safety limit.`,
			);
		}
		const pixels = Buffer.alloc(bounds.w * bounds.h * CHANNELS);
		for (let y = 0; y < bounds.h; y++) {
			const start = ((bounds.y + y) * info.width + bounds.x) * CHANNELS;
			data.copy(
				pixels,
				y * bounds.w * CHANNELS,
				start,
				start + bounds.w * CHANNELS,
			);
		}
		return {
			name,
			bounds,
			pixels,
			sourceSize: { w: info.width, h: info.height },
			w,
			h,
		};
	} catch (error) {
		throw new Error(
			`Image ${name} (${path}): ${error instanceof Error ? error.message : String(error)}`,
		);
	}
}

function contains(outer: Rect, inner: Rect): boolean {
	return (
		inner.x >= outer.x &&
		inner.y >= outer.y &&
		inner.x + inner.w <= outer.x + outer.w &&
		inner.y + inner.h <= outer.y + outer.h
	);
}

// MaxRects: split every free rectangle intersecting a placement, then remove
// contained free rectangles. Free rectangles may overlap; placed sprites cannot.
function split(free: Rect, used: Rect): Rect[] {
	const right = free.x + free.w;
	const bottom = free.y + free.h;
	const usedRight = used.x + used.w;
	const usedBottom = used.y + used.h;
	if (
		used.x >= right ||
		used.y >= bottom ||
		usedRight <= free.x ||
		usedBottom <= free.y
	)
		return [free];
	const result: Rect[] = [];
	if (used.x > free.x)
		result.push({ x: free.x, y: free.y, w: used.x - free.x, h: free.h });
	if (usedRight < right)
		result.push({ x: usedRight, y: free.y, w: right - usedRight, h: free.h });
	if (used.y > free.y)
		result.push({ x: free.x, y: free.y, w: free.w, h: used.y - free.y });
	if (usedBottom < bottom)
		result.push({
			x: free.x,
			y: usedBottom,
			w: free.w,
			h: bottom - usedBottom,
		});
	return result;
}

function tryPack(
	sprites: Sprite[],
	width: number,
	height: number,
): Placement[] | undefined {
	let free: Rect[] = [{ x: 0, y: 0, w: width, h: height }];
	const placements: Placement[] = [];
	for (const sprite of sprites) {
		let best: Rect | undefined;
		let shortSide = Infinity,
			longSide = Infinity;
		for (const rect of free) {
			if (sprite.w > rect.w || sprite.h > rect.h) continue;
			const short = Math.min(rect.w - sprite.w, rect.h - sprite.h);
			const long = Math.max(rect.w - sprite.w, rect.h - sprite.h);
			if (short < shortSide || (short === shortSide && long < longSide)) {
				best = rect;
				shortSide = short;
				longSide = long;
			}
		}
		if (!best) return undefined;
		const placed = { sprite, x: best.x, y: best.y, w: sprite.w, h: sprite.h };
		placements.push(placed);
		const candidates = free.flatMap((rect) => split(rect, placed));
		free = candidates.filter(
			(rect, index) =>
				!candidates.some(
					(other, otherIndex) =>
						otherIndex !== index &&
						contains(other, rect) &&
						(!contains(rect, other) || otherIndex < index),
				),
		);
	}
	return placements;
}

function powerOfTwo(value: number): number {
	return 2 ** Math.ceil(Math.log2(value));
}

function pack(sprites: Sprite[]) {
	// Largest sprites first; lexical tie-breaking keeps layouts reproducible.
	const sorted = [...sprites].sort(
		(a, b) =>
			Math.max(b.w, b.h) - Math.max(a.w, a.h) ||
			b.w * b.h - a.w * a.h ||
			(a.name < b.name ? -1 : a.name > b.name ? 1 : 0),
	);
	let width = powerOfTwo(Math.max(...sprites.map((sprite) => sprite.w)));
	let height = powerOfTwo(Math.max(...sprites.map((sprite) => sprite.h)));
	const area = sprites.reduce((sum, sprite) => sum + sprite.w * sprite.h, 0);
	while (true) {
		const placements =
			width * height >= area ? tryPack(sorted, width, height) : undefined;
		if (placements) return { width, height, placements };
		if (width === MAX_DIMENSION && height === MAX_DIMENSION) {
			throw new Error(
				`Cannot pack this dataset within ${MAX_DIMENSION}x${MAX_DIMENSION}; split its config into smaller datasets.`,
			);
		}
		// Double one dimension (and therefore the working area) on every retry.
		if ((width <= height && width < MAX_DIMENSION) || height === MAX_DIMENSION)
			width *= 2;
		else height *= 2;
	}
}

function render(
	width: number,
	height: number,
	placements: Placement[],
	config: Config,
): Buffer {
	const pixels = Buffer.alloc(width * height * CHANNELS);
	const border = config.padding + config.extrude;
	for (const placed of placements) {
		const { sprite } = placed;
		const { w, h } = sprite.bounds;
		const frameX = placed.x + border;
		const frameY = placed.y + border;
		for (let y = -config.extrude; y < h + config.extrude; y++) {
			const source = Math.max(0, Math.min(h - 1, y)) * w * CHANNELS;
			const target = ((frameY + y) * width + frameX) * CHANNELS;
			// Raw row copies preserve partially transparent pixels without compositing.
			sprite.pixels.copy(pixels, target, source, source + w * CHANNELS);
			for (let x = 1; x <= config.extrude; x++) {
				sprite.pixels.copy(
					pixels,
					target - x * CHANNELS,
					source,
					source + CHANNELS,
				);
				const last = source + (w - 1) * CHANNELS;
				sprite.pixels.copy(
					pixels,
					target + (w - 1 + x) * CHANNELS,
					last,
					last + CHANNELS,
				);
			}
		}
	}
	return pixels;
}

async function generateAtlas(configPath: string) {
	const path = resolve(configPath);
	const directory = dirname(path);
	const config = await readConfig(path);
	const imagePath = join(directory, `${config.name}.png`);
	const atlasPath = join(directory, `${config.name}.atlas.json`);
	const sources = Object.entries(config.images).sort(([a], [b]) =>
		a < b ? -1 : a > b ? 1 : 0,
	);
	const sprites: Sprite[] = [];
	for (const [name, source] of sources) {
		const inputPath = resolve(directory, source);
		if (
			[path, inputPath].some(
				(input) => input === imagePath || input === atlasPath,
			)
		) {
			throw new Error(
				"Output filenames must not overwrite the config or a source image.",
			);
		}
		sprites.push(await readSprite(name, inputPath, config));
	}
	const { width, height, placements } = pack(sprites);
	const border = config.padding + config.extrude;
	const frames = placements
		.map(({ sprite, x, y }) => ({
			filename: sprite.name,
			frame: {
				x: x + border,
				y: y + border,
				w: sprite.bounds.w,
				h: sprite.bounds.h,
			},
			rotated: false,
			trimmed:
				sprite.bounds.w !== sprite.sourceSize.w ||
				sprite.bounds.h !== sprite.sourceSize.h,
			spriteSourceSize: sprite.bounds,
			sourceSize: sprite.sourceSize,
		}))
		.sort((a, b) =>
			a.filename < b.filename ? -1 : a.filename > b.filename ? 1 : 0,
		);
	const atlas = {
		textures: [
			{
				image: basename(imagePath),
				format: "RGBA8888",
				size: { w: width, h: height },
				scale: 1,
				frames,
			},
		],
		meta: { app: "PokeMerge atlas generator", version: "1", name: config.name },
	};
	const png = await sharp(render(width, height, placements, config), {
		raw: { width, height, channels: CHANNELS },
	})
		.png({ compressionLevel: 9 })
		.toBuffer();
	await writeFile(imagePath, png);
	await writeFile(atlasPath, JSON.stringify(atlas, null, "\t") + "\n");
	const contentArea = sprites.reduce(
		(sum, sprite) => sum + sprite.bounds.w * sprite.bounds.h,
		0,
	);
	console.log(
		`${config.name}: ${sprites.length} frames, ${width}x${height}, ${((100 * contentArea) / (width * height)).toFixed(1)}% content occupancy -> ${imagePath}`,
	);
}

async function main() {
	const args = process.argv.slice(2);
	if (args.includes("--help")) {
		console.log(
			"Usage: npm run generate-atlas -- [path/to/example.config.json ...]\nWithout arguments, searches src/assets/items/**/*.config.json recursively.\nOutputs: <name>.png and <name>.atlas.json beside each config.\nCanvas dimensions double as needed, up to 4096x4096; split larger datasets manually.\nSee the script header for config settings and padding semantics.",
		);
		return;
	}
	const configs = [...args];
	if (!configs.length) {
		const directory = resolve(
			dirname(fileURLToPath(import.meta.url)),
			"../items",
		);
		for await (const path of glob("**/*.config.json", { cwd: directory })) {
			configs.push(join(directory, path));
		}
		configs.sort();
	}
	if (!configs.length) throw new Error("No atlas configs found.");
	for (const config of configs) {
		try {
			await generateAtlas(config);
		} catch (error) {
			console.error(
				`${config}: ${error instanceof Error ? error.message : String(error)}`,
			);
			process.exitCode = 1;
		}
	}
}

await main();
