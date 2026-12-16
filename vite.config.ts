import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

import checker from "vite-plugin-checker";
import getGitVersion from "./neutralino/git-version";
import preImageOptimizer from "./neutralino/pre-image-optimizer";
import neuInject from "./neutralino/neu-inject";

import path from "path";

import { title, team, description } from "./neutralino/app-config";
import pwaMode from "./neutralino/pwa-mode";
import hmrScenes from "./neutralino/hmr-scenes";
import mapEditor from "./neutralino/map-editor";

export default defineConfig(({ mode }) => {
	process.env.VITE_GAME_TITLE = title;
	process.env.VITE_GAME_TEAM = team;
	process.env.VITE_GAME_DESCRIPTION = description;

	return {
		base: mode === "production" ? "./" : "/",
		root: "src",
		plugins: [
			vue(),
			mapEditor(),
			hmrScenes(),
			pwaMode(mode),
			getGitVersion(),
			checker({
				typescript: {
					tsconfigPath: path.resolve(__dirname, "tsconfig.json"),
				},
			}),
			preImageOptimizer(),
			neuInject(),
		],
		resolve: {
			tsconfigPaths: true,
		},
		build: {
			outDir: "../dist/web",
			emptyOutDir: true,
			chunkSizeWarningLimit: 4096,
			assetsInlineLimit: 0,
			target: "es2022",
			cssTarget: "esnext",
			minify: "terser",
			terserOptions: {
				format: {
					comments: false,
				},
			},
		},
		server: {
			host: "localhost",
		},
	};
});
