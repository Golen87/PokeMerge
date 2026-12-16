import { PluginOption } from "vite";
import { writeFileSync } from "fs";
import { gitCount, gitShort, gitVersion, title, team } from "./app-config";

const WriteGitVersion = () => {
	writeFileSync(
		"./src/version.json",
		JSON.stringify({
			title,
			team,
			count: gitCount,
			short: gitShort,
			version: gitVersion,
		}),
	);
};

export default function writeGitVersion() {
	return {
		name: "write-version-json",
		buildStart: WriteGitVersion,
	} as PluginOption;
}
