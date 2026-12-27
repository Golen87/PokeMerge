import type Atlas from "@/scripts/assets/Atlas";
import type ItemData from "@/scripts/items/ItemData";
import { sellPrices } from "@/scripts/items/sellPrices";

import shellImage from "@/assets/items/shells/shells.png";
import shellAtlasData from "@/assets/items/shells/shells.atlas.json";

export const shellAtlas: Atlas = {
	key: "shells",
	path: shellImage,
	data: shellAtlasData,
};

const shellDefinitions: ItemData[] = [
	{
		// Tier 1
		key: "shellBell",
		name: "Shell Bell",
		scale: 1.07,
	},

	{
		// Tier 2
		key: "shoalShell",
		name: "Shoal Shell",
		scale: 1.02,
	},

	{
		// Tier 3
		key: "heartScale",
		name: "Heart Scale",
		scale: 1.14,
	},

	{
		// Tier 4
		key: "dragonScale",
		name: "Dragon Scale",
		scale: 1.28,
	},

	{
		// Tier 5
		key: "prismScale",
		name: "Prism Scale",
		scale: 1.07,
	},

	{
		// Tier 6
		key: "deepSeaScale",
		name: "Deep Sea Scale",
		scale: 1.21,
	},

	{
		// Tier 7
		key: "deepSeaTooth",
		name: "Deep Sea Tooth",
		scale: 1.21,
	},

	{
		// Tier 8
		key: "miracleSeed",
		name: "Miracle Seed",
		scale: 1.18,
	},

	{
		// Tier 9
		key: "kingsRock",
		name: "King's Rock",
		scale: 1.42,
	},
];

export const shellItems: ItemData[] = shellDefinitions.map((data, index) => ({
	...data,
	sellValue: sellPrices.rare[index],
	textureKey: shellAtlas.key,
	frame: data.key,
}));

export const filledShellItems: ItemData[] = [
	{
		key: "filledShell",
		name: "Filled Shell",
		scale: 1.07,
		sellValue: sellPrices.epic[0],
		categoryAlias: "shell",
		generator: {
			depletable: true,
			depleteDrop: { category: "shell", tier: 1 },
			maxCharges: 1,
			rechargeTime: 10 * 1000,
			items: [
				{ category: "pearl", tier: 1 },
				{ category: "pearl", tier: 1 },
				{ category: "pearl", tier: 1 },
				{ category: "pearl", tier: 1 },
				{ category: "pearl", tier: 1 },
				{ category: "pearl", tier: 1 },
				{ category: "pearl", tier: 1 },
				{ category: "pearl", tier: 1 },
				{ category: "pearl", tier: 1 },
				{ category: "pearl", tier: 2 }, // 10%
			],
			shuffleItems: true,
		},
	},
];
