import type Atlas from "@/scripts/assets/Atlas";
import type ItemData from "@/scripts/items/ItemData";
import { sellPrices } from "@/scripts/items/sellPrices";

import nintendoImage from "@/assets/items/nintendo/nintendo.png";
import nintendoAtlasData from "@/assets/items/nintendo/nintendo.atlas.json";

export const nintendoAtlas: Atlas = {
	key: "nintendo",
	path: nintendoImage,
	data: nintendoAtlasData,
};

const nintendoDefinitions: ItemData[] = [
	{
		// Tier 1
		key: "nes",
		name: "NES",
		scale: 0.85,
	},

	{
		// Tier 2
		key: "snes",
		name: "SNES",
		scale: 0.85,
	},

	{
		// Tier 3
		key: "n64",
		name: "Nintendo 64",
		scale: 0.9,
	},

	{
		// Tier 4
		key: "gameboy",
		name: "Game Boy",
		scale: 0.9,
		generator: {
			maxCharges: 2,
			rechargeCount: 2,
			rechargeTime: 24 * 60 * 60 * 1000,
			unlockedOnly: true,
			items: [
				{ category: "mart", tier: 1 },
				{ category: "center", tier: 1 },
				{ category: "ruin", tier: 1 },
				{ category: "construction", tier: 1 },
				{ category: "boat", tier: 1 },
				{ category: "tree", tier: 1 },
			],
		},
	},

	{
		// Tier 5
		key: "threeds",
		name: "3DS",
		scale: 0.95,
		generator: {
			maxCharges: 3,
			rechargeCount: 3,
			rechargeTime: 18 * 60 * 60 * 1000,
			unlockedOnly: true,
			items: [
				{ category: "mart", tier: 1 },
				{ category: "center", tier: 1 },
				{ category: "ruin", tier: 1 },
				{ category: "construction", tier: 1 },
				{ category: "boat", tier: 1 },
				{ category: "tree", tier: 1 },
			],
		},
	},

	{
		// Tier 6
		key: "wii_u",
		name: "Wii U",
		scale: 1.05,
		generator: {
			maxCharges: 4,
			rechargeCount: 4,
			rechargeTime: 12 * 60 * 60 * 1000,
			unlockedOnly: true,
			items: [
				{ category: "mart", tier: 1 },
				{ category: "center", tier: 1 },
				{ category: "ruin", tier: 1 },
				{ category: "construction", tier: 1 },
				{ category: "boat", tier: 1 },
				{ category: "tree", tier: 1 },
			],
		},
	},

	{
		// Tier 7
		key: "switch",
		name: "Switch",
		scale: 1.15,
		generator: {
			maxCharges: 6,
			rechargeCount: 6,
			rechargeTime: 8 * 60 * 60 * 1000,
			unlockedOnly: true,
			items: [
				{ category: "mart", tier: 1 },
				{ category: "center", tier: 1 },
				{ category: "ruin", tier: 1 },
				{ category: "construction", tier: 1 },
				{ category: "boat", tier: 1 },
				{ category: "tree", tier: 1 },
				{ category: "nintendo", tier: 1 },
			],
		},
	},
];

export const nintendoItems: ItemData[] = nintendoDefinitions.map((data, index) => ({
	...data,
	sellValue: sellPrices.nintendo[index],
	textureKey: nintendoAtlas.key,
	frame: data.key,
}));
