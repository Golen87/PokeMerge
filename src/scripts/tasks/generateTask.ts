import { itemData, type ItemCategory } from "../items";
import type { NodeData } from "@/scripts/map/MapPathsData";
import { readTaskItems } from "@/scripts/tasks/taskItems";
import type { TaskDefinition, TaskItem } from "@/scripts/tasks";
import {
	getTaskRewardChoices,
	getAvailableGeneratorLevelsError,
	TASK_DIFFICULTIES,
	TASK_MIN_REQUIREMENT_TIER,
	TASK_GENERATOR_CATEGORIES,
	TASK_GENERATOR_TIER_CAPS,
	type TaskDifficulty,
	type AvailableGeneratorLevels,
} from "./generationConfig";

export interface TaskGenerationOptions {
	availableGeneratorLevels: Partial<AvailableGeneratorLevels>;
	difficulty: TaskDifficulty;
	random?: () => number;
	replaceItems?: boolean;
}

export interface GeneratedTaskContent {
	items: TaskItem[];
	reward: TaskItem[];
	generatedReward: boolean;
}

export type TaskGenerationResult<T> =
	| { success: true; value: T }
	| { success: false; message: string };

function getCategoryChoices(
	availableGeneratorLevels: Partial<AvailableGeneratorLevels>,
	difficulty: TaskDifficulty,
) {
	const caps = new Map<ItemCategory, number>();
	for (const category of TASK_GENERATOR_CATEGORIES) {
		const level = availableGeneratorLevels[category] ?? 0;
		if (!level) {
			continue;
		}
		const limits = TASK_GENERATOR_TIER_CAPS[category];
		for (const category of Object.keys(limits) as ItemCategory[]) {
			const cap = limits[category]![level - 4] ?? 0;
			caps.set(category, Math.max(caps.get(category) ?? 0, cap));
		}
	}
	return [...caps].flatMap(([category, cap]) => {
		if (cap < TASK_MIN_REQUIREMENT_TIER) {
			return [];
		}
		const maxTier = Math.min(
			itemData[category].length,
			Math.max(
				TASK_MIN_REQUIREMENT_TIER,
				cap + TASK_DIFFICULTIES[difficulty].tierOffset,
			),
		);
		const minTier = Math.max(TASK_MIN_REQUIREMENT_TIER, maxTier - 1);
		const tiers = Array.from(
			{ length: maxTier - minTier + 1 },
			(_, index) => minTier + index,
		);
		return [{ category, tiers }];
	});
}

// Generate lists for undefined items and rewards
export function generateTask(
	options: TaskGenerationOptions,
	retained: Pick<TaskDefinition, "items" | "reward"> = {},
): TaskGenerationResult<GeneratedTaskContent> {
	const generatorLevelsError = getAvailableGeneratorLevelsError(options.availableGeneratorLevels, !retained.items?.length);
	if (generatorLevelsError) {
		return { success: false, message: generatorLevelsError };
	}
	if (!Object.hasOwn(TASK_DIFFICULTIES, options.difficulty)) {
		return {
			success: false,
			message: `Unknown task difficulty: ${options.difficulty}.`,
		};
	}
	try {
		const pickIndex = (length: number) => {
			const roll = (options.random ?? Math.random)();
			if (!Number.isFinite(roll) || roll < 0 || roll >= 1) {
				throw new Error(
					"Task randomness must be a number from 0 up to, but excluding, 1.",
				);
			}
			return Math.floor(roll * length);
		};
		const items = readTaskItems(retained.items ?? []);
		let reward = readTaskItems(retained.reward ?? [], true);
		if (!items.length) {
			const choices = getCategoryChoices(
				options.availableGeneratorLevels,
				options.difficulty,
			);
			const available = choices.reduce((sum, choice) => sum + choice.tiers.length, 0);
			if (!available) {
				return {
					success: false,
					message:
						"The available generators have no task items within the configured tier limits.",
				};
			}
			const maxItems = Math.min(TASK_DIFFICULTIES[options.difficulty].maxItems, available);
			const count = 1 + pickIndex(maxItems);
			for (let index = 0; index < count; index++) {
				// Pick a category first so long chains do not get extra weight.
				const categoryIndex = pickIndex(choices.length);
				const choice = choices[categoryIndex];
				const [tier] = choice.tiers.splice(pickIndex(choice.tiers.length), 1);
				items.push({ category: choice.category, tier });
				if (!choice.tiers.length) {
					choices.splice(categoryIndex, 1);
				}
			}
		}
		const generatedReward = reward.length === 0;
		if (generatedReward) {
			const choices = getTaskRewardChoices(options.difficulty);
			reward = readTaskItems(Phaser.Math.RND.pick(choices), true);
		}
		return {
			success: true,
			value: { items: readTaskItems(items), reward, generatedReward },
		};
	} catch (error) {
		return {
			success: false,
			message: error instanceof Error ? error.message : String(error),
		};
	}
}

// Create task for node, optionally preserving its items or rewards
export function createNodeTask(
	node: NodeData,
	options: TaskGenerationOptions,
): TaskGenerationResult<GeneratedTaskContent> {
	if (!node.primary) {
		return {
			success: false,
			message: "Task generation requires a selected primary node.",
		};
	}
	return generateTask(options, {
		items: options.replaceItems ? undefined : node.items,
		reward: node.generatedReward ? undefined : node.reward,
	});
}
