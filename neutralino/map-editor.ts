import { randomUUID } from "node:crypto";
import { rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import type { PluginOption } from "vite";
import { MAP_PATHS_SAVE_URL } from "../src/scripts/constants";
import {
	normalizeNodeData,
	stringifyPaths,
	type EdgeData,
	type SaveState,
} from "../src/scripts/components/MapPathsData";
import type { TaskItem } from "../src/scripts/tasks";

const MAX_BODY_BYTES = 1024 * 1024;

export function parsePaths(
	value: unknown,
	readItems: (items: unknown, reward?: boolean) => TaskItem[],
): SaveState {
	const data = value as SaveState | null;
	if (
		!data ||
		!Array.isArray(data.nodes) ||
		!data.nodes.length ||
		!Array.isArray(data.edges) ||
		!Array.isArray(data.requires)
	) {
		throw new Error(
			"Path data must contain nodes, edges, and requirements, with at least one node.",
		);
	}
	const ids = new Set<number>();
	for (const node of data.nodes) {
		if (
			!node ||
			!Number.isSafeInteger(node.id) ||
			node.id < 1 ||
			ids.has(node.id) ||
			!Number.isFinite(node.x) ||
			!Number.isFinite(node.y) ||
			(node.primary !== undefined && typeof node.primary !== "boolean")
		) {
			throw new Error(
				"Nodes need unique positive integer IDs, finite coordinates, and an optional primary flag.",
			);
		}
		for (const field of ["title", "location"] as const) {
			if (node[field] !== undefined && typeof node[field] !== "string") {
				throw new Error(`Node ${field} must be a string.`);
			}
		}
		if (node.generatedReward !== undefined && typeof node.generatedReward !== "boolean") {
			throw new Error("Node generatedReward must be a boolean.");
		}
		if (node.items !== undefined) {
			node.items = readItems(node.items);
		}
		if (node.reward !== undefined) {
			node.reward = readItems(node.reward, true);
		}
		ids.add(node.id);
	}
	const children = new Map<number, number[]>();
	for (const edge of data.edges) {
		if (
			!edge ||
			!ids.has(edge.source) ||
			!ids.has(edge.target) ||
			edge.source === edge.target
		) {
			throw new Error("Edges must connect two different existing nodes.");
		}
		const targets = children.get(edge.source) ?? [];
		targets.push(edge.target);
		children.set(edge.source, targets);
	}
	const visited = new Set<number>();
	const pending = [data.nodes[0].id];
	while (pending.length) {
		const id = pending.pop()!;
		if (visited.has(id)) {
			throw new Error(
				"Paths must form a tree without cycles or repeated connections.",
			);
		}
		visited.add(id);
		pending.push(...(children.get(id) ?? []));
	}
	if (visited.size !== ids.size) {
		throw new Error("Every node must be reachable from the first node.");
	}
	const requiredPairs = new Set<string>();
	const requirements = new Map<number, EdgeData[]>();
	for (const connection of data.requires) {
		if (
			!connection ||
			!ids.has(connection.source) ||
			!ids.has(connection.target) ||
			connection.source === connection.target
		) {
			throw new Error(
				"Requirements must connect two different existing nodes.",
			);
		}
		const pair = [connection.source, connection.target]
			.sort((a, b) => a - b)
			.join(":");
		if (requiredPairs.has(pair)) {
			throw new Error(
				"Requirements must not repeat a pair of nodes in either direction.",
			);
		}
		requiredPairs.add(pair);
		const sources = requirements.get(connection.target) ?? [];
		sources.push(connection);
		requirements.set(connection.target, sources);
	}

	const nodes = new Map(data.nodes.map((node) => [node.id, node]));
	// Complete reachable tasks, retrying branches as their prerequisites are met.
	const completed = new Set<number>();
	let previousCount = -1;
	let blockedRequirement: EdgeData | undefined;
	while (previousCount !== completed.size) {
		previousCount = completed.size;
		blockedRequirement = undefined;
		const pending = [data.nodes[0].id];
		while (pending.length) {
			const id = pending.pop()!;
			const node = nodes.get(id)!;
			if (node.primary) {
				const requirement = requirements.get(id)?.find(({ source }) => !completed.has(source));
				if (requirement) {
					blockedRequirement ??= requirement;
					continue;
				}
				completed.add(id);
			}
			pending.push(...(children.get(id) ?? []));
		}
	}
	if (blockedRequirement) {
		throw new Error(`Blocked requirement: ${blockedRequirement.source} → ${blockedRequirement.target}.`);
	}
	return {
		nodes: data.nodes.map((node) => normalizeNodeData(node)),
		edges: data.edges.map(({ source, target }) => ({ source, target })),
		requires: data.requires.map(({ source, target }) => ({ source, target })),
	};
}

export default function mapEditor(): PluginOption {
	let pathsFile: string;
	let editorSavedContent: string | undefined;

	return {
		name: "map-editor",
		apply: "serve",
		configureServer(server) {
			pathsFile = path.resolve(server.config.root, "scripts/assets/paths.json");
			server.middlewares.use(async (req, res, next) => {
				if (req.url?.split("?")[0] !== MAP_PATHS_SAVE_URL) {
					return next();
				}
				res.setHeader("Content-Type", "text/plain; charset=utf-8");
				res.setHeader("Cache-Control", "no-store");
				if (req.method !== "POST") {
					res.setHeader("Allow", "POST");
					res.writeHead(405).end("Use POST to save paths.");
					return;
				}
				if (
					req.headers.origin &&
					req.headers.origin !== `http://${req.headers.host}` &&
					req.headers.origin !== `https://${req.headers.host}`
				) {
					res.writeHead(403).end("Save paths from the development app.");
					return;
				}
				if (req.headers["content-type"]?.split(";")[0] !== "application/json") {
					res.writeHead(415).end("Path data must be JSON.");
					return;
				}

				let data: SaveState;
				try {
					req.setEncoding("utf8");
					let body = "";
					let bytes = 0;
					for await (const chunk of req) {
						bytes += Buffer.byteLength(chunk);
						if (bytes <= MAX_BODY_BYTES) {
							body += chunk;
						}
					}
					if (bytes > MAX_BODY_BYTES) {
						res.writeHead(413).end("Path data exceeds 1 MB.");
						return;
					}
					// Load through Vite so the item registry's image imports resolve on the server.
					const { readTaskItems } = await server.ssrLoadModule(
						"/scripts/taskItems.ts",
					);
					data = parsePaths(JSON.parse(body), readTaskItems);
				} catch (error) {
					res
						.writeHead(400)
						.end(error instanceof Error ? error.message : "Invalid path data.");
					return;
				}

				// Replace the fixed asset atomically so an interrupted save cannot truncate it.
				const temporaryFile = `${pathsFile}.${randomUUID()}.tmp`;
				try {
					const content = stringifyPaths(data);
					await writeFile(temporaryFile, content, { flag: "wx" });
					editorSavedContent = content;
					await rename(temporaryFile, pathsFile);
					res.writeHead(204).end();
				} catch (error) {
					editorSavedContent = undefined;
					server.config.logger.error(
						`Could not save map paths: ${String(error)}`,
					);
					res
						.writeHead(500)
						.end(
							"Could not write paths.json. Check the development server console.",
						);
				} finally {
					await unlink(temporaryFile).catch(() => {});
				}
			});
		},
		async handleHotUpdate(context) {
			if (context.file !== pathsFile || editorSavedContent === undefined)
				return;
			if ((await context.read()) !== editorSavedContent) {
				editorSavedContent = undefined;
				return;
			}
			// Refresh Vite's cache while keeping the current editor, camera, and undo history.
			for (const module of context.modules) {
				context.server.moduleGraph.invalidateModule(
					module,
					undefined,
					context.timestamp,
					true,
				);
			}
			return [];
		},
	};
}
