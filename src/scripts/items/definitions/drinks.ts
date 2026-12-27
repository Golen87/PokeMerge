import type Atlas from "@/scripts/assets/Atlas";
import type ItemData from "@/scripts/items/ItemData";
import { sellPrices } from "@/scripts/items/sellPrices";

import drinkImage from "@/assets/items/drinks/drinks.png";
import drinkAtlasData from "@/assets/items/drinks/drinks.atlas.json";

export const drinkAtlas: Atlas = {
	key: "drinks",
	path: drinkImage,
	data: drinkAtlasData,
};

const drinkDefinitions: ItemData[] = [
	{ key: "freshWater", name: "Fresh Water", scale: 1.04 },
	{ key: "sodaPop", name: "Soda Pop", scale: 1.18 },
	{ key: "lemonade", name: "Lemonade", scale: 1.1 },
	{ key: "moomooMilk", name: "Moomoo Milk", scale: 1.11 },
	{ key: "berryJuice", name: "Berry Juice", scale: 1.12 },
	{ key: "boostJuice", name: "Boost Juice", scale: 0.95 },
	{ key: "greatbuffblend", name: "Great Buff Blend", scale: 0.96 },
	{ key: "criticalHerbTea", name: "Critical Herb Tea", scale: 1.7 },
];

export const drinkItems: ItemData[] = drinkDefinitions.map((data, index) => ({
	...data,
	sellValue: sellPrices.rare[index],
	textureKey: drinkAtlas.key,
	frame: data.key,
}));
