import type Atlas from "@/scripts/assets/Atlas";
import type ItemData from "@/scripts/items/ItemData";
import { sellPrices } from "@/scripts/items/sellPrices";

import driveImage from "@/assets/items/drives/drives.png";
import driveAtlasData from "@/assets/items/drives/drives.atlas.json";

export const driveAtlas: Atlas = {
	key: "drives",
	path: driveImage,
	data: driveAtlasData,
};

const driveDefinitions: ItemData[] = [
	{
		// Tier 1
		key: "shockDrive",
		name: "Shock Drive",
		scale: 1.39,
	},
	{
		// Tier 2
		key: "electirizer",
		name: "Electirizer",
		scale: 1.02,
	},
	{
		// Tier 3
		key: "upGrade",
		name: "Up-Grade",
		scale: 1.15,
		generator: {
			depletable: true,
			depleteDrop: { category: "metal", tier: 1 },
			maxCharges: 6,
			rechargeCount: 6,
			items: [{ category: "tech", tier: 1 }],
		},
	},
];

export const driveItems: ItemData[] = driveDefinitions.map((data, index) => ({
	...data,
	sellValue: sellPrices.uncommon[index],
	textureKey: driveAtlas.key,
	frame: data.key,
}));
