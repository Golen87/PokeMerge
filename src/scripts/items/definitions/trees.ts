import type Atlas from "@/scripts/assets/Atlas";
import type ItemData from "@/scripts/items/ItemData";
import { sellPrices } from "@/scripts/items/sellPrices";

import treeImage from "@/assets/items/tree/tree.png";
import treeAtlasData from "@/assets/items/tree/tree.atlas.json";

export const treeAtlas: Atlas = {
	key: "tree",
	path: treeImage,
	data: treeAtlasData,
};

const treeDefinitions: ItemData[] = [
	{
		// Tier 1
		key: "richMulch",
		name: "Rich Mulch",
		scale: 0.72,
	},
	{
		// Tier 2
		key: "sprout",
		name: "Sprout",
		scale: 0.87,
	},
	{
		// Tier 3
		key: "sapling",
		name: "Sapling",
		scale: 0.92,
	},
	{
		// Tier 4
		key: "berryTree",
		name: "Berry Bush",
		scale: 1.0,
		generator: {
			maxCharges: 12,
			rechargeCount: 6,
			rechargeTime: 100 * 60 * 1000,
			items: [{ category: "berry", tier: 1 }],
		},
		dispenser: {
			maxCharges: 8,
			rechargeTime: 80 * 60 * 1000,
			item: { category: "herb", tier: 1 },
		},
	},
	{
		// Tier 5
		key: "bigPlant",
		name: "Berry Shrub",
		scale: 1.1,
		generator: {
			maxCharges: 15,
			rechargeCount: 9,
			rechargeTime: 70 * 60 * 1000,
			items: [
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 2 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 2 },
				{ category: "edible", tier: 2 },
			],
		},
		dispenser: {
			maxCharges: 8,
			rechargeTime: 30 * 60 * 1000,
			item: { category: "herb", tier: 1 },
		},
	},
	{
		// Tier 6
		key: "simsTree",
		name: "Berry Tree",
		scale: 1.1,
		generator: {
			maxCharges: 18,
			rechargeCount: 9,
			rechargeTime: 45 * 60 * 1000,
			items: [
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 2 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 2 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 2 },
				{ category: "edible", tier: 2 },
			],
		},
		dispenser: {
			maxCharges: 8,
			rechargeTime: 12 * 60 * 1000,
			item: { category: "herb", tier: 1 },
		},
	},
	{
		// Tier 7
		key: "fruitTree",
		name: "Fruit Tree",
		scale: 1.2,
		generator: {
			maxCharges: 24,
			rechargeCount: 9,
			rechargeTime: 30 * 60 * 1000,
			items: [
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 2 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 2 },
				{ category: "edible", tier: 2 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 2 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 2 },
				{ category: "edible", tier: 3 },
			],
		},
		dispenser: {
			maxCharges: 8,
			rechargeTime: 5 * 60 * 1000,
			item: { category: "herb", tier: 1 },
		},
	},
	{
		// Tier 8
		key: "grandTree",
		name: "Grand Tree",
		scale: 1.25,
		generator: {
			maxCharges: 30,
			rechargeCount: 9,
			rechargeTime: 20 * 60 * 1000,
			items: [
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 2 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 2 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "edible", tier: 3 },
				{ category: "berry", tier: 2 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 2 },
				{ category: "edible", tier: 2 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 1 },
				{ category: "berry", tier: 3 },
				{ category: "berry", tier: 1 },
				{ category: "edible", tier: 3 },
			],
		},
		dispenser: {
			maxCharges: 8,
			rechargeTime: 2 * 60 * 1000,
			item: { category: "herb", tier: 1 },
		},
	},
];

export const treeItems: ItemData[] = treeDefinitions.map((data, index) => ({
	...data,
	sellValue: sellPrices.generators[index],
	textureKey: treeAtlas.key,
	frame: data.key,
}));
