import type Atlas from "@/scripts/assets/Atlas";
import type ItemData from "@/scripts/items/ItemData";
import { sellPrices } from "@/scripts/items/sellPrices";

import herbImage from "@/assets/items/herbs/herbs.png";
import herbAtlasData from "@/assets/items/herbs/herbs.atlas.json";

export const herbAtlas: Atlas = {
	key: "herbs",
	path: herbImage,
	data: herbAtlasData,
};

const herbDefinitions: ItemData[] = [
	{ key: "casterFern", name: "Caster Fern", scale: 1.0 },
	{ key: "basil", name: "Basil", scale: 1.5 },
	{ key: "mintSpeed", name: "Mint Speed", scale: 1.5 },
	{ key: "revivalHerb", name: "Revival Herb", scale: 1.5 },
	{ key: "watercress", name: "Watercress", scale: 1.6 },
	{ key: "herbaMystica", name: "Herba Mystica", scale: 1.5 },
	{ key: "mirrorHerb", name: "Mirror Herb", scale: 1.5 },
	{ key: "pungentRoot", name: "Pungent Root", scale: 1.3 },
	{ key: "laxIncense", name: "Lax Incense", scale: 1.1 },
];

export const herbItems: ItemData[] = herbDefinitions.map((data, index) => ({
	...data,
	sellValue: sellPrices.common[index],
	textureKey: herbAtlas.key,
	frame: data.key,
}));
