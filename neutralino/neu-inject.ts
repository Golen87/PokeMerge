import type { PluginOption } from "vite";
import { readFileSync } from "node:fs";

export default function neuInject(): PluginOption {
	let development = false;
	return {
		name: "neu-inject",
		configResolved: (config) => {
			development = config.command === "serve";
		},
		transformIndexHtml() {
			let source = "__neutralino_globals.js";
			if (development && process.env.NEUTRALINO_DEV === "1") {
				try {
					const auth = JSON.parse(readFileSync(".tmp/auth_info.json", "utf8"));
					if (auth.nlPort) source = `http://localhost:${auth.nlPort}/${source}`;
				} catch {
					// Neutralino may not have written its authentication info yet.
				}
			}
			return [
				{ tag: "script", injectTo: "head-prepend", attrs: { src: source } },
			];
		},
	};
}
