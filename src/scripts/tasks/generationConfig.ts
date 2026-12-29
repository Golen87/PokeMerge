import { itemData, type ItemCategory } from "../items";
import type { TaskItem } from "@/scripts/tasks";

// Generators that may be used for tasks
export const TASK_GENERATOR_CATEGORIES = [
	"center",
	"ruin",
	"construction",
	"mart",
	"boat",
	"tree",
] as const;
export type TaskGeneratorCategory = (typeof TASK_GENERATOR_CATEGORIES)[number];
export type AvailableGeneratorLevels = Record<TaskGeneratorCategory, number>;

// Editor default values
export const DEFAULT_EDITOR_GENERATOR_LEVELS: AvailableGeneratorLevels = {
	center: 4,
	ruin: 0,
	construction: 0,
	mart: 0,
	boat: 0,
	tree: 0,
};

// Max request tiers for each generator tier
export const TASK_GENERATOR_TIER_CAPS: Record<
	TaskGeneratorCategory,
	Partial<Record<ItemCategory, number[]>>
> = {
	center: {
		pokeball: [5, 5, 6, 6, 7, 7, 8], // Max 12
		potion: [2, 2, 3, 3, 4, 4, 5], // Max 7
	},
	ruin: {
		fossil: [5, 5, 6, 6, 7, 7, 8], // Max 12
		stone: [2, 2, 3, 3, 4, 4, 5], // Max 10
	},
	construction: {
		drive: [2, 2, 3, 3, 3, 3, 3], // Max 3
		tech: [4, 4, 5, 5, 6, 6, 7], // Max 8
		metal: [2, 2, 3, 3, 4, 4, 5], // Max 6
	},
	mart: {
		drink: [4, 4, 5, 5, 6, 6, 7], // Max 8
	},
	boat: {
		shell: [5, 5, 6, 6, 7, 7, 8], // Max 9
		pearl: [3, 3, 4, 4, 5, 5, 6], // Max 6
	},
	tree: {
		berry: [5, 5, 6, 6, 7], // Max 10
		edible: [3, 3, 4, 4, 5], // Max 9
		herb: [2, 2, 3, 3, 4], // Max 9
	},
};

export const TASK_DIFFICULTIES = {
	easy: {
		tierOffset: -1,
		maxItems: 2,
	},
	medium: {
		tierOffset: 0,
		maxItems: 3,
	},
	hard: {
		tierOffset: 1,
		maxItems: 3,
	},
};
export type TaskDifficulty = keyof typeof TASK_DIFFICULTIES;

export const RUNTIME_TASK_DIFFICULTIES: readonly TaskDifficulty[] = [
	"easy", "easy", "easy", "medium", "medium", "hard",
];
export const TASK_MIN_REQUIREMENT_TIER = 3;

export function getTaskRewardChoices(difficulty: TaskDifficulty): TaskItem[][] {
	switch (difficulty) {
		case "easy":
			return [
				[
					{ category: "rewardChest1", tier: 1 },
				],
				[
					{ category: "coinChest", tier: 1 },
				],
				[
					{ category: "rewardChest1", tier: 1 },
					{ category: "coinChest", tier: 1 },
				],
			];

		case "medium":
			return [
				[
					{ category: "rewardChest2", tier: 1 },
				],
				[
					{ category: "coinChest", tier: 2 },
				],
				[
					{ category: "rewardChest2", tier: 1 },
					{ category: "coinChest", tier: 1 },
				],
			];

		case "hard":
			return [
				[
					{ category: "rewardChest3", tier: 1 },
					{ category: "coinChest", tier: 2 },
				],
			];
			break;
	}
}

export function getValidGeneratorLevels(
	category: TaskGeneratorCategory,
): number[] {
	const levels: number[] = [];
	for (const [index, item] of itemData[category].entries()) {
		if (item.generator || item.dispenser) {
			levels.push(index + 1);
		}
	}
	return levels;
}

// Returns message displayed as error message in the map editor
export function getAvailableGeneratorLevelsError(value: unknown, requireGenerator = true): string | undefined {
	if (!value || typeof value !== "object" || Array.isArray(value)) {
		return "Available generator levels must be an object.";
	}
	for (const category of Object.keys(value)) {
		if (!TASK_GENERATOR_CATEGORIES.some((allowed) => allowed === category)) {
			return `Unsupported task generator category: ${category}.`;
		}
	}
	const levels = value as Partial<AvailableGeneratorLevels>;
	for (const category of TASK_GENERATOR_CATEGORIES) {
		const level = levels[category] === undefined ? 0 : levels[category]!;
		if (
			!Number.isSafeInteger(level) ||
			(level !== 0 && !getValidGeneratorLevels(category).includes(level))
		) {
			return `Unavailable ${category} level: ${level}. Use 0 or a productive level.`;
		}
	}
	if (requireGenerator && TASK_GENERATOR_CATEGORIES.every((category) => !levels[category])) {
		return "Enable at least one productive generator.";
	}
}
