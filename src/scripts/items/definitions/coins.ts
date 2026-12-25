import type Atlas from "@/scripts/assets/Atlas";
import type ItemData from "@/scripts/items/ItemData";

import coinImage from "@/assets/items/coins/coins.png";
import coinAtlasData from "@/assets/items/coins/coins.atlas.json";

export const coinAtlas: Atlas = {
	key: "coins",
	path: coinImage,
	data: coinAtlasData,
};

const coinDefinitions: ItemData[] = [
	{
		key: "coin1",
		name: "Gold Coin",
		collectible: { resource: "gold", amount: 3 },
	},
	{
		key: "coin2",
		name: "Gold Coins",
		collectible: { resource: "gold", amount: 8 },
	},
	{
		key: "coin3",
		name: "Gold Coins",
		collectible: { resource: "gold", amount: 20 },
	},
	{
		key: "coin4",
		name: "Gold Coins",
		collectible: { resource: "gold", amount: 50 },
	},
	{
		key: "coin5",
		name: "Gold Coins",
		collectible: { resource: "gold", amount: 120 },
	},
];

export const coinItems: ItemData[] = coinDefinitions.map(data => ({
	...data,
	textureKey: coinAtlas.key,
	frame: data.key,
}));
