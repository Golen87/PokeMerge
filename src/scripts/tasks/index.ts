import type { ItemCategory } from "../items";

export type TaskId = number;

export interface TaskItem {
	category: ItemCategory;
	tier: number;
	amount?: number;
}

export interface TaskReward {
	category: ItemCategory;
	tier?: number;
	amount?: number;
}

export interface TaskDefinition {
	title?: string;
	location?: string;
	items?: TaskItem[];
	reward?: TaskItem[];
}

export interface Task {
	id: TaskId;
	title: string;
	location: string;
	requires?: TaskId[];
	items: TaskItem[];
	reward: TaskReward[];
}

export interface TaskCheckResult {
	success: boolean;
	count: number[];
}

export const DEFAULT_TASK_TITLE = "Explore the world";
