import type Atlas from "@/scripts/assets/Atlas";
import type ItemData from "@/scripts/items/ItemData";
import { sellPrices } from "@/scripts/items/sellPrices";

import potionImage from "@/assets/items/potions/potions.png";
import potionAtlasData from "@/assets/items/potions/potions.atlas.json";

export const potionAtlas: Atlas = {
	key: "potions",
	path: potionImage,
	data: potionAtlasData,
};

const potionDefinitions: ItemData[] = [
	{ key: "antidote", name: "Antidote", scale: 1.0 },
	{ key: "potion", name: "Potion", scale: 1.0 },
	{ key: "ether", name: "Ether", scale: 1.0 },
	{ key: "maxPotion", name: "Max Potion", scale: 1.1 },
	{ key: "honey", name: "Honey", scale: 1.0 },
	{ key: "revive", name: "Revive", scale: 1.0 },
	{ key: "maxRevive", name: "Max Revive", scale: 1.35 },
];

export const potionItems: ItemData[] = potionDefinitions.map((data, index) => ({
	...data,
	sellValue: sellPrices.epic[index],
	textureKey: potionAtlas.key,
	frame: data.key,
}));
