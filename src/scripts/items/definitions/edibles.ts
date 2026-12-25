import type Atlas from "@/scripts/assets/Atlas";
import type ItemData from "@/scripts/items/ItemData";

import edibleImage from "@/assets/items/edibles/edibles.png";
import edibleAtlasData from "@/assets/items/edibles/edibles.atlas.json";

export const edibleAtlas: Atlas = {
	key: "edibles",
	path: edibleImage,
	data: edibleAtlasData,
};

const edibleDefinitions: ItemData[] = [
	{ key: "leftovers", name: "Leftovers", scale: 0.92 },
	{ key: "tinyMushroom", name: "Tiny Mushroom", scale: 0.78 },
	{ key: "bigMushroom", name: "Big Mushroom", scale: 1.0 },
	{ key: "energyRoot", name: "Energy Root", scale: 1.18 },
	{ key: "bigRoot", name: "Big Root", scale: 1.17 },
	{ key: "absorbBulb", name: "Absorb Bulb", scale: 1.6 },
	{ key: "bigMalasada", name: "Big Malasada", scale: 1.6 },
	{ key: "lavaCookie", name: "Lava Cookie", scale: 1.08 },
	{ key: "rareCandy", name: "Rare Candy", scale: 1.14 },
];

export const edibleItems: ItemData[] = edibleDefinitions.map(data => ({
	...data,
	textureKey: edibleAtlas.key,
	frame: data.key,
}));
