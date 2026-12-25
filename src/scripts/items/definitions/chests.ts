import type Atlas from "@/scripts/assets/Atlas";
import type ItemData from "@/scripts/items/ItemData";

import chestImage from "@/assets/items/chests/chests.png";
import chestAtlasData from "@/assets/items/chests/chests.atlas.json";

export const chestAtlas: Atlas = {
	key: "chests",
	path: chestImage,
	data: chestAtlasData,
};

type ChestDefinition = Omit<ItemData, "generator"> & {
	generator: Omit<NonNullable<ItemData["generator"]>, "depletable" | "depleteInSlot" | "maxCharges">;
};

const startChest: ChestDefinition = {
	key: "chest_1",
	name: "Chest",
	scale: 1.6,
	generator: {
		items: [
			{ category: "pokeball", tier: 1 },
			{ category: "pokeball", tier: 1 },
			{ category: "pokeball", tier: 1 },
			{ category: "pokeball", tier: 2 },
			{ category: "pokeball", tier: 1 },
			{ category: "pokeball", tier: 1 },
			{ category: "pokeball", tier: 2 },
			{ category: "center", tier: 1 },
		],
	},
};

const chestCenter: ChestDefinition = {
	key: "chest_1",
	name: "Chest",
	scale: 1.6,
	generator: {
		items: [
			{ category: "pokeball", tier: 1 },
			{ category: "pokeball", tier: 1 },
			{ category: "potion", tier: 1 },
			{ category: "center", tier: 1 },
			{ category: "pokeball", tier: 1 },
			{ category: "pokeball", tier: 2 },
			{ category: "center", tier: 1 },
			{ category: "pokeball", tier: 1 },
			{ category: "pokeball", tier: 2 },
			{ category: "center", tier: 1 },
			{ category: "pokeball", tier: 2 },
			{ category: "nintendo", tier: 1 },
		],
	},
};

const chestTree: ChestDefinition = {
	key: "chest_1",
	name: "Chest",
	scale: 1.6,
	generator: {
		items: [
			{ category: "berry", tier: 1 },
			{ category: "berry", tier: 1 },
			{ category: "tree", tier: 1 },
			{ category: "center", tier: 1 },
			{ category: "berry", tier: 1 },
			{ category: "tree", tier: 1 },
			{ category: "center", tier: 1 },
			{ category: "tree", tier: 1 },
			{ category: "berry", tier: 2 },
			{ category: "center", tier: 1 },
			{ category: "berry", tier: 2 },
			{ category: "nintendo", tier: 1 },
		],
	},
};

// TODO: Requires automation to better distribute generators player owns
const rewardChest1: ChestDefinition = {
	key: `chest_1`,
	name: "Chest",
	scale: 1.6,
	textureKey: chestAtlas.key,
	frame: `chest_1`,
	generator: {
		items: [
			{ category: "center", tier: 1 },
			{ category: "ruin", tier: 1 },
			{ category: "construction", tier: 1 },
			{ category: "mart", tier: 1 },
			{ category: "boat", tier: 1 },
			{ category: "tree", tier: 1 },
			{ category: "vending", tier: 1 },
			{ category: "nintendo", tier: 1 },
		],
		shuffleItems: true,
		unlockedOnly: true,
	},
};

export const chestDefinitions = {
	chestStart: startChest,
	chestCenter: chestCenter,
	chestTree: chestTree,
	rewardChest1: rewardChest1,
	// rewardChest2: rewardChest2,
	// rewardChest3: rewardChest3,
} satisfies Record<string, ChestDefinition>;

export type ChestType = keyof typeof chestDefinitions;

// Each chest type has one tier, so matching chests cannot merge.
export const chests = Object.fromEntries(
	Object.entries(chestDefinitions).map(([category, data]) => [
		category,
		[
			{
				...data,
				textureKey: chestAtlas.key,
				frame: data.key,
				generator: {
					...data.generator,
					depletable: true,
					depleteInSlot: false,
					maxCharges: data.generator.items.length,
				},
			} satisfies ItemData,
		],
	]),
) as Record<ChestType, ItemData[]>;
