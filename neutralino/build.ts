import { build } from "vite";
import { createPackage } from "@electron/asar";
import {
	cpSync,
	existsSync,
	mkdirSync,
	mkdtempSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { titleSlug } from "./app-config";
import archive from "./archive";
import { createNeuConfig } from "./write-neu-config";
import packageWindows from "./package-windows";
import packageLinux from "./package-linux";
import packageMac from "./package-mac";

const binaries = [
	"neutralino-win_x64.exe",
	"neutralino-linux_x64",
	"neutralino-linux_arm64",
	"neutralino-linux_armhf",
	"neutralino-mac_universal",
];
for (const binary of binaries) {
	if (!existsSync(join("bin", binary))) {
		throw new Error(
			`Missing bin/${binary}. Run npm run postinstall to download Neutralino binaries.`,
		);
	}
}

rmSync("dist", { recursive: true, force: true });

// Vite finishes image optimization and PWA generation before anything is packaged.
process.env.NODE_ENV = "production";
await build();
writeFileSync("dist/meta.json", JSON.stringify({ title: titleSlug }) + "\n");
await archive("dist/web", `dist/${titleSlug}-web.zip`);

const temporary = mkdtempSync(join(tmpdir(), "poke-merge-build-"));
try {
	const resourcesDirectory = join(temporary, "resources");
	mkdirSync(resourcesDirectory);
	cpSync("dist/web", join(resourcesDirectory, "web"), { recursive: true });
	writeFileSync(
		join(resourcesDirectory, "neutralino.config.json"),
		JSON.stringify(createNeuConfig(true), null, 2) + "\n",
	);
	const resources = join(temporary, "resources.neu");
	await createPackage(resourcesDirectory, resources);

	await packageWindows(resources);
	await packageLinux(resources);
	await packageMac(resources);
} finally {
	rmSync(temporary, { recursive: true, force: true });
}
