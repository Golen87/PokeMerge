import { execFileSync } from "node:child_process";
import { team, title, description, neutralino } from "../game.config.json";

export { team, title, description, neutralino };

function readGit(args: string[], fallback: string) {
	try {
		return (
			execFileSync("git", args, {
				encoding: "utf8",
				stdio: ["ignore", "pipe", "ignore"],
			}).trim() || fallback
		);
	} catch {
		return fallback;
	}
}

export const gitCount = readGit(["rev-list", "--count", "HEAD"], "0");
export const gitShort = readGit(["rev-parse", "--short", "HEAD"], "no-git");
export const gitVersion = `v${gitCount}.${gitShort}`;
export const version = `0.0.${gitCount}`;

export const titleSlug = title.toLowerCase().replace(/\s/gi, "-");
const teamSlug = team.toLowerCase().replace(/\s/gi, "-");
export const applicationId = `${teamSlug}.${titleSlug}`;
export const binaryName = `${teamSlug}-${titleSlug}`;

const currentYear = String(new Date().getFullYear());
const initialYear = readGit(
	["log", "--reverse", "--format=%ad", "--date=format:%Y"],
	currentYear,
).split("\n")[0];
export const copyright = `${team} ${initialYear === currentYear ? currentYear : `${initialYear} - ${currentYear}`}`;
