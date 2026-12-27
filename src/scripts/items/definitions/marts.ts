import type Atlas from "@/scripts/assets/Atlas";
import type ItemData from "@/scripts/items/ItemData";
import { sellPrices } from "@/scripts/items/sellPrices";

import martImage from "@/assets/items/marts/marts.png";
import martAtlasData from "@/assets/items/marts/marts.atlas.json";

export const martAtlas: Atlas = {
	key: "marts",
	path: martImage,
	data: martAtlasData,
};

const martDefinitions: ItemData[] = [
	{
		// Tier 1
		key: "trainerTips",
		name: "Trainer Tips",
		scale: 0.9,
	},

	{
		// Tier 2
		key: "pokeMartSign",
		name: "Poké Mart Sign",
		scale: 1.1,
	},

	{
		// Tier 3
		key: "pokeMartShelves",
		name: "Poké Mart Shelves",
		scale: 1.15,
	},

	{
		// Tier 4
		key: "pokeMartDP",
		name: "Poké Mart (DP)",
		scale: 1.1,
		generator: {
			maxCharges: 20,
			rechargeCount: 6,
			rechargeTime: 150 * 60 * 1000,
			items: [{ category: "vending", tier: 1 }],
		},
	},

	{
		// Tier 5
		key: "pokeMartHGSS",
		name: "Poké Mart (HGSS)",
		scale: 1.4,
		generator: {
			maxCharges: 30,
			rechargeCount: 8,
			rechargeTime: 110 * 60 * 1000,
			items: [{ category: "vending", tier: 1 }],
		},
	},

	{
		// Tier 6
		key: "kantoPokemonGyms",
		name: "Kanto Pokémon Gyms",
		scale: 1.1,
		generator: {
			maxCharges: 40,
			rechargeCount: 10,
			rechargeTime: 75 * 60 * 1000,
			items: [{ category: "vending", tier: 1 }],
		},
	},

	{
		// Tier 7
		key: "celadonStore",
		name: "Celadon Department Store",
		scale: 1.15,
		generator: {
			maxCharges: 50,
			rechargeCount: 12,
			rechargeTime: 55 * 60 * 1000,
			items: [{ category: "vending", tier: 1 }],
		},
	},

	{
		// Tier 8
		key: "goldenrodStore",
		name: "Goldenrod Department Store",
		scale: 1.1,
		generator: {
			maxCharges: 60,
			rechargeCount: 12,
			rechargeTime: 40 * 60 * 1000,
			items: [{ category: "vending", tier: 1 }],
		},
	},

	{
		// Tier 9
		key: "silphCo",
		name: "Silph Co.",
		scale: 1.15,
		generator: {
			maxCharges: 70,
			rechargeCount: 14,
			rechargeTime: 28 * 60 * 1000,
			items: [
				{ category: "vending", tier: 1 },
				{ category: "vending", tier: 1 },
				{ category: "vending", tier: 1 },
				{ category: "vending", tier: 1 },
				{ category: "vending", tier: 2 },
				{ category: "vending", tier: 1 },
				{ category: "vending", tier: 1 },
				{ category: "vending", tier: 2 },
				{ category: "vending", tier: 1 },
				{ category: "vending", tier: 2 },
			],
		},
	},

	{
		// Tier 10
		key: "foreignBuilding",
		name: "Foreign Building",
		scale: 1.2,
		generator: {
			maxCharges: 80,
			rechargeCount: 16,
			rechargeTime: 20 * 60 * 1000,
			items: [
				{ category: "vending", tier: 1 },
				{ category: "vending", tier: 1 },
				{ category: "vending", tier: 2 },
				{ category: "vending", tier: 1 },
				{ category: "vending", tier: 1 },
				{ category: "vending", tier: 2 },
				{ category: "vending", tier: 3 },
				{ category: "vending", tier: 1 },
				{ category: "vending", tier: 2 },
				{ category: "vending", tier: 3 },
			],
		},
	},
];

export const martItems: ItemData[] = martDefinitions.map((data, index) => ({
	...data,
	sellValue: sellPrices.generators[index],
	textureKey: martAtlas.key,
	frame: data.key,
}));
