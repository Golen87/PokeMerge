import { chmodSync, copyFileSync, mkdirSync } from "node:fs";
import { titleSlug } from "./app-config";
import archive from "./archive";

export default async function packageLinux(resources: string) {
	console.log("Packaging Linux app...");
	const directory = `dist/linux/${titleSlug}`;
	mkdirSync(directory, { recursive: true });
	copyFileSync(resources, `${directory}/resources.neu`);

	const executables: string[] = [];
	for (const architecture of ["x64", "arm64", "armhf"]) {
		const executable = `${titleSlug}/${titleSlug}-${architecture}`;
		copyFileSync(
			`bin/neutralino-linux_${architecture}`,
			`dist/linux/${executable}`,
		);
		chmodSync(`dist/linux/${executable}`, 0o755);
		executables.push(executable);
	}
	await archive("dist/linux", `dist/${titleSlug}-linux.zip`, executables);
}
