import { itemData, type ItemCategory } from "@/scripts/items";
import { chests } from "@/scripts/items/definitions/chests";
import { pokemonGroups } from "@/scripts/items/definitions/pokemons";
import type { TaskItem } from "@/scripts/tasks";

// Allowed categories for task items
export const taskItemCategories: ItemCategory[] = [
	"pokeball",
	"potion",
	"drink",
	"fossil",
	"stone",
	"drive",
	"tech",
	"metal",
	"berry",
	"edible",
	"herb",
	"shell",
	"pearl",
];

// Allowed categories for task rewards
const allPokemon = Object.keys(pokemonGroups) as ItemCategory[];
const allChests = Object.keys(chests) as ItemCategory[];
export const taskRewardCategories: ItemCategory[] = [
	// Chests
	"coinChest",
	...allChests,
	// Collectibles
	"coin",
	"experience",
	// Generators
	"nintendo",
	"center",
	"mart",
	"vending",
	"ruin",
	"construction",
	"tree",
	"boat",
	// Pokemon
	...allPokemon
];

export function validateTaskItems(
	items: unknown,
	reward = false,
): asserts items is TaskItem[] {
	const categories = reward ? taskRewardCategories : taskItemCategories;
	if (!Array.isArray(items)) {
		throw new Error("Task items and rewards must be lists.");
	}
	for (const item of items) {
		if (
			!item ||
			!categories.includes(item.category) ||
			!Object.hasOwn(itemData, item.category)
		) {
			throw new Error(
				`Invalid task ${reward ? "reward" : "item"} category: ${item?.category}`,
			);
		}
		if (item.tier === undefined) {
			item.tier = 1;
		}
		if (
			!Number.isSafeInteger(item.tier) ||
			item.tier < 1 ||
			item.tier > itemData[item.category].length
		) {
			throw new Error(`Invalid tier for ${item.category}: ${item.tier}`);
		}
		if (
			item.amount !== undefined &&
			(!Number.isSafeInteger(item.amount) || item.amount < 1)
		) {
			throw new Error("Task item amounts must be positive integers.");
		}
	}
}

export function readTaskItems(value: unknown, reward = false): TaskItem[] {
	if (!Array.isArray(value)) {
		throw new Error("Task items and rewards must be lists.");
	}
	const items = value.map((item) => ({ ...item }));
	validateTaskItems(items, reward);
	return items;
}
