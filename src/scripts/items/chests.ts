import type Atlas from "../assets/Atlas";
import type ItemData from "./ItemData";

import chestImage from "../../assets/items/chests/chests.png";
import chestAtlasData from "../../assets/items/chests/chests.atlas.json";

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

const route1Chest: ChestDefinition = {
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

export const chestDefinitions = {
	chestStart: startChest,
	chestRoute1: route1Chest,

	// levelUpRewardChest: [
	// 	{ key: "chest_1",	scale: 0.96,	name: "Reward chest",
	// 		charges: 7,
	// 		generates: [
	// 			{ category: "potion",	tier: 1 },
	// 			{ category: "mart",		tier: 1 },
	// 			{ category: "pokeball",	tier: 1 },
	// 			{ category: "mart",		tier: 2 },
	// 			{ category: "pokeball",	tier: 1 },
	// 			{ category: "pokeball",	tier: 2 },
	// 			{ category: "potion",	tier: 2 },
	// 		]
	// 	},
	// ],
	// martChest: [
	// 	{ key: "chest_1",	scale: 0.96,	name: "Mart chest",
	// 		charges: 7,
	// 		generates: [
	// 			{ category: "pokeball",	tier: 1 },
	// 			{ category: "pokeball",	tier: 1 },
	// 			{ category: "mart",		tier: 1 },
	// 			{ category: "potion",	tier: 1 },
	// 			{ category: "pokeball",	tier: 2 },
	// 			{ category: "mart",		tier: 2 },
	// 			{ category: "potion",	tier: 2 },
	// 		]
	// 	},
	// ],
	// ruinChest: [
	// 	{ key: "chest_2",	scale: 0.96,	name: "Ruin chest",
	// 		charges: 7,
	// 		generates: [
	// 			{ category: "stone",	tier: 1 },
	// 			{ category: "ruin",		tier: 1 },
	// 			{ category: "fossil",	tier: 1 },
	// 			{ category: "ruin",		tier: 2 },
	// 			{ category: "fossil",	tier: 1 },
	// 			{ category: "fossil",	tier: 2 },
	// 			{ category: "stone",	tier: 2 },
	// 		]
	// 	},
	// ],
	// constructionChest: [
	// 	{ key: "chest_3",	scale: 0.96,	name: "Construction chest",
	// 		charges: 7,
	// 		generates: [
	// 			{ category: "drink",		tier: 1 },
	// 			{ category: "construction",	tier: 1 },
	// 			{ category: "vending",		tier: 1 },
	// 			{ category: "construction",	tier: 2 },
	// 			{ category: "vending",		tier: 1 },
	// 			{ category: "vending",		tier: 2 },
	// 			{ category: "drink",		tier: 2 },
	// 		]
	// 	},
	// ],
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
