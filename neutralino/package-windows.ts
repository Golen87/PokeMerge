import { mkdirSync, copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { NtExecutable, NtExecutableResource, Data, Resource } from "resedit";
import { createICO, HERMITE } from "png2icons";
import {
	title,
	titleSlug,
	gitCount,
	description,
	gitVersion,
	team,
} from "./app-config";
import archive from "./archive";

export default async function packageWindows(resources: string) {
	console.log("Packaging Windows app...");
	const directory = `dist/win/${titleSlug}`;
	mkdirSync(directory, { recursive: true });
	copyFileSync(resources, `${directory}/resources.neu`);

	const exe = NtExecutable.from(readFileSync("bin/neutralino-win_x64.exe"));
	const resource = NtExecutableResource.from(exe);
	const icon = createICO(
		readFileSync("src/public/icon.png"),
		HERMITE,
		0,
		true,
		true,
	);
	if (!icon)
		throw new Error(
			"Could not generate the Windows icon from src/public/icon.png.",
		);
	Resource.IconGroupEntry.replaceIconsForResource(
		resource.entries,
		101,
		1033,
		Data.IconFile.from(icon).icons.map((item) => item.data),
	);

	const info = Resource.VersionInfo.createEmpty();
	info.setFileVersion(0, 0, Number(gitCount), 0, 1033);
	info.setProductVersion(0, 0, Number(gitCount), 0, 1033);
	info.setStringValues(
		{ lang: 1033, codepage: 1200 },
		{
			FileDescription: description,
			ProductName: `${title} by ${team}`,
			ProductVersion: gitVersion,
			CompanyName: team,
		},
	);
	info.outputToResourceEntries(resource.entries);
	resource.outputResource(exe);
	writeFileSync(`${directory}/${title}.exe`, Buffer.from(exe.generate()));
	await archive("dist/win", `dist/${titleSlug}-win.zip`);
}
