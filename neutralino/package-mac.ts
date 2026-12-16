import {
	chmodSync,
	copyFileSync,
	mkdirSync,
	readFileSync,
	writeFileSync,
} from "node:fs";
import { createICNS, HERMITE } from "png2icons";
import {
	applicationId,
	copyright,
	title,
	titleSlug,
	version,
} from "./app-config";
import archive from "./archive";

function escapeXml(value: string) {
	return value
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&apos;");
}

export default async function packageMac(resources: string) {
	console.log("Packaging macOS app...");
	const app = `${title}.app`;
	const bundleIdentifier = applicationId
		.normalize("NFKD")
		.replace(/[\u0300-\u036f]/g, "");
	const contents = `dist/mac/${app}/Contents`;
	mkdirSync(`${contents}/MacOS`, { recursive: true });
	mkdirSync(`${contents}/Resources`, { recursive: true });

	const bootstrapper = `#!/bin/sh
MACOS="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
exec "$MACOS/game" --path="$MACOS/../Resources" "$@"
`;
	writeFileSync(`${contents}/MacOS/bootstrapper`, bootstrapper);
	copyFileSync("bin/neutralino-mac_universal", `${contents}/MacOS/game`);
	chmodSync(`${contents}/MacOS/bootstrapper`, 0o755);
	chmodSync(`${contents}/MacOS/game`, 0o755);
	copyFileSync(resources, `${contents}/Resources/resources.neu`);

	const icon = createICNS(readFileSync("src/public/icon.png"), HERMITE, 0);
	if (!icon)
		throw new Error(
			"Could not generate the macOS icon from src/public/icon.png.",
		);
	writeFileSync(`${contents}/Resources/icon.icns`, icon);

	const plist = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple Computer//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleExecutable</key>
  <string>bootstrapper</string>
  <key>CFBundleIdentifier</key>
  <string>${escapeXml(bundleIdentifier)}</string>
  <key>CFBundleName</key>
  <string>${escapeXml(title)}</string>
  <key>CFBundleIconFile</key>
  <string>icon.icns</string>
  <key>CFBundleShortVersionString</key>
  <string>${version}</string>
  <key>CFBundleVersion</key>
  <string>${version}</string>
  <key>CFBundleInfoDictionaryVersion</key>
  <string>6.0</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>NSHighResolutionCapable</key>
  <true/>
  <key>NSHumanReadableCopyright</key>
  <string>${escapeXml(copyright)}</string>
</dict>
</plist>
`;
	writeFileSync(`${contents}/Info.plist`, plist);
	await archive("dist/mac", `dist/${titleSlug}-mac.zip`, [
		`${app}/Contents/MacOS/bootstrapper`,
		`${app}/Contents/MacOS/game`,
	]);
}
