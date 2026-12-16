import { execFileSync, spawn } from "node:child_process";
import { resolve } from "node:path";
import { createServer } from "vite";
import writeNeuConfig from "./write-neu-config";

writeNeuConfig();
const cli = resolve("node_modules/@neutralinojs/neu/bin/neu.js");

if (process.argv.includes("--setup")) {
	execFileSync(process.execPath, [cli, "update"], { stdio: "inherit" });
} else {
	const native = process.argv.includes("--native");
	if (native) process.env.NEUTRALINO_DEV = "1";
	const vite = await createServer();
	await vite.listen();
	vite.printUrls();

	if (native) {
		const neu = spawn(
			process.execPath,
			[cli, "run", "--", "--window-enable-inspector=true"],
			{
				stdio: "inherit",
				detached: process.platform !== "win32",
			},
		);
		let stopping = false;
		async function stop(code = 0) {
			if (stopping) return;
			stopping = true;
			if (neu.pid) {
				try {
					if (process.platform === "win32") {
						execFileSync("taskkill", ["/PID", String(neu.pid), "/T", "/F"], {
							stdio: "ignore",
						});
					} else {
						process.kill(-neu.pid, "SIGTERM");
					}
				} catch {
					// The native process may already have exited.
				}
			}
			await vite.close();
			process.exit(code);
		}
		neu.on("error", (error) => {
			console.error(error);
			void stop(1);
		});
		neu.on("close", (code) => void stop(code ?? 1));
		process.on("SIGINT", () => void stop());
		process.on("SIGTERM", () => void stop());
	}
}
