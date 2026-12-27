import type Atlas from "@/scripts/assets/Atlas";
import type ItemData from "@/scripts/items/ItemData";
import { sellPrices } from "@/scripts/items/sellPrices";

import vendingImage from "@/assets/items/vending/vending.png";
import vendingAtlasData from "@/assets/items/vending/vending.atlas.json";

export const vendingAtlas: Atlas = {
	key: "vending",
	path: vendingImage,
	data: vendingAtlasData,
};

const vendingDefinitions: ItemData[] = [
	{
		// Tier 1
		key: "vendingBW",
		name: "Vending Machine (BW)",
		scale: 0.8,
	},

	{
		// Tier 2
		key: "vendingDP",
		name: "Vending Machine (DP)",
		scale: 0.95,
	},

	{
		// Tier 3
		key: "vendingORAS",
		name: "Vending Machine (ORAS)",
		scale: 0.9,
		generator: {
			depletable: true,
			maxCharges: 6,
			rechargeCount: 6,
			items: [{ category: "drink", tier: 1 }],
		},
	},
];

export const vendingItems: ItemData[] = vendingDefinitions.map((data, index) => ({
	...data,
	sellValue: sellPrices.uncommon[index],
	textureKey: vendingAtlas.key,
	frame: data.key,
}));
