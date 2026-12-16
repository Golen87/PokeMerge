import { createWriteStream, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pipeline } from "node:stream/promises";
import JSZip from "jszip";

export default async function archive(
	directory: string,
	destination: string,
	executables: string[] = [],
) {
	const zip = new JSZip();

	function addDirectory(relative = "") {
		for (const entry of readdirSync(join(directory, relative), {
			withFileTypes: true,
		})) {
			const name = relative ? `${relative}/${entry.name}` : entry.name;
			if (entry.isDirectory()) {
				zip.file(`${name}/`, null, { dir: true, unixPermissions: 0o40755 });
				addDirectory(name);
			} else {
				zip.file(name, readFileSync(join(directory, name)), {
					unixPermissions: executables.includes(name) ? 0o100755 : 0o100644,
				});
			}
		}
	}

	addDirectory();
	await pipeline(
		zip.generateNodeStream({
			streamFiles: true,
			compression: "DEFLATE",
			platform: "UNIX",
		}),
		createWriteStream(destination),
	);
	console.log(`Created ${destination}`);
}
