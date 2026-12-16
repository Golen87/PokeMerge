import {
	team,
	title,
	applicationId,
	binaryName,
	version,
	neutralino,
} from "./app-config";
import neuTemplate from "./neu-template.json";
import { existsSync, writeFileSync } from "node:fs";

export function createNeuConfig(isProd = false) {
	const neuConf = structuredClone(neuTemplate);
	neuConf.applicationId = applicationId;
	neuConf.modes.window.title = `${title} by ${team}`;
	neuConf.cli.binaryName = binaryName;
	neuConf.version = version;
	neuConf.nativeAllowList = [
		...new Set([...neuConf.nativeAllowList, ...neutralino.allow]),
	];
	const windowOptions = (
		neutralino as {
			window?: Partial<typeof neuConf.modes.window>;
		}
	).window;
	neuConf.modes.window = { ...neuConf.modes.window, ...windowOptions };

	if (isProd) {
		neuConf.documentRoot = "/web/";
		neuConf.cli.resourcesPath = "/";
		neuConf.modes.window.icon = "/web/icon.png";
	} else {
		neuConf.tokenSecurity = "none";
	}
	return neuConf;
}

export default function writeNeuConfig() {
	writeFileSync(
		"neutralino.config.json",
		JSON.stringify(createNeuConfig(), null, 2) + "\n",
	);
	if (!existsSync("src/public/__neutralino_globals.js")) {
		writeFileSync("src/public/__neutralino_globals.js", "// Browser preview\n");
	}
}
