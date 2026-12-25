import { itemData, type ItemCategory } from "../items";
import type { TaskItem } from "@/scripts/tasks";

export const TASK_SOURCE_CATEGORIES = [
	"center",
	"ruin",
	"construction",
	"mart",
	"boat",
	"tree",
] as const;
export type TaskSourceCategory = (typeof TASK_SOURCE_CATEGORIES)[number];
export type TaskSourceLevels = Record<TaskSourceCategory, number>;

// Editor default values
export const DEFAULT_EDITOR_TASK_LEVELS: TaskSourceLevels = {
	center: 4,
	ruin: 0,
	construction: 0,
	mart: 0,
	boat: 0,
	tree: 0,
};

// Max request tiers for each generator tier
export const TASK_SOURCE_TIER_CAPS: Record<
	TaskSourceCategory,
	Partial<Record<ItemCategory, number[]>>
> = {
	center: {
		pokeball: [5, 5, 6, 6, 7, 7, 8],
		potion: [2, 2, 3, 3, 4, 4, 5],
	},
	ruin: {
		fossil: [5, 5, 6, 6, 7, 7, 8],
		stone: [2, 2, 3, 3, 4, 4, 5],
	},
	construction: {
		drive: [2, 2, 3, 3, 3, 3, 3],
		tech: [4, 4, 5, 5, 6, 6, 7],
		metal: [2, 2, 3, 3, 4, 4, 5],
	},
	mart: {
		drink: [4, 4, 5, 5, 6, 6, 7],
	},
	boat: {
		shell: [5, 5, 6, 6, 7, 7, 8],
		pearl: [3, 3, 4, 4, 5, 5, 6],
	},
	tree: {
		berry: [5, 5, 6, 6, 7],
		edible: [3, 3, 4, 4, 5],
		herb: [2, 2, 3, 3, 4],
	},
};

export const TASK_DIFFICULTIES = {
	easy: { tierOffset: -2, maxItems: 2, rewardTier: 1 },
	medium: { tierOffset: -1, maxItems: 3, rewardTier: 2 },
	hard: { tierOffset: 0, maxItems: 3, rewardTier: 3 },
};
export type TaskDifficulty = keyof typeof TASK_DIFFICULTIES;

export const TASK_MIN_REQUIREMENT_TIER = 3;

export function getTaskRewardChoices(difficulty: TaskDifficulty): TaskItem[][] {
	const tier = TASK_DIFFICULTIES[difficulty].rewardTier;

	// TODO: Add more specific chest rewards
	return [
		[{ category: "coinChest", tier }],
		[{ category: "experience", tier: tier + 1 }],
	];
}

export function getValidGeneratorLevels(
	category: TaskSourceCategory,
): number[] {
	const levels: number[] = [];
	for (const [index, item] of itemData[category].entries()) {
		if (item.generator) {
			levels.push(index + 1);
			break;
		}
	}
	return levels;
}

// Returns message displayed as error message in the map editor
export function getTaskSourceError(value: unknown): string | undefined {
	if (!value || typeof value !== "object" || Array.isArray(value)) {
		return "Available source levels must be an object.";
	}
	for (const category of Object.keys(value)) {
		if (!TASK_SOURCE_CATEGORIES.some((allowed) => allowed === category)) {
			return `Unsupported task source category: ${category}.`;
		}
	}
	const levels = value as Partial<TaskSourceLevels>;
	for (const category of TASK_SOURCE_CATEGORIES) {
		const level = levels[category] === undefined ? 0 : levels[category]!;
		if (
			!Number.isSafeInteger(level) ||
			(level !== 0 && !getValidGeneratorLevels(category).includes(level))
		) {
			return `Unavailable ${category} level: ${level}. Use 0 or a productive level.`;
		}
	}
	if (TASK_SOURCE_CATEGORIES.every((category) => !levels[category])) {
		return "Enable at least one productive source.";
	}
}
