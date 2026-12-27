import type Atlas from "@/scripts/assets/Atlas";
import type ItemData from "@/scripts/items/ItemData";
import { sellPrices } from "@/scripts/items/sellPrices";

import pearlImage from "@/assets/items/pearls/pearls.png";
import pearlAtlasData from "@/assets/items/pearls/pearls.atlas.json";

export const pearlAtlas: Atlas = {
	key: "pearls",
	path: pearlImage,
	data: pearlAtlasData,
};

const pearlDefinitions: ItemData[] = [
	{ key: "pearl", name: "Pearl", scale: 0.78 },
	{ key: "bigPearl", name: "Big Pearl", scale: 1.14 },
	{ key: "pearlString", name: "Pearl String", scale: 0.9 },
	{ key: "nugget", name: "Nugget", scale: 0.88 },
	{ key: "bigNugget", name: "Big Nugget", scale: 0.95 },
	{ key: "starPiece", name: "Comet Shard", scale: 1.35 },
];

export const pearlItems: ItemData[] = pearlDefinitions.map((data, index) => ({
	...data,
	sellValue: sellPrices.legendary[index],
	textureKey: pearlAtlas.key,
	frame: data.key,
}));
