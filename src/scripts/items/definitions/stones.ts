import type Atlas from "@/scripts/assets/Atlas";
import type ItemData from "@/scripts/items/ItemData";
import { sellPrices } from "@/scripts/items/sellPrices";

import stoneImage from "@/assets/items/stones/stones.png";
import stoneAtlasData from "@/assets/items/stones/stones.atlas.json";

export const stoneAtlas: Atlas = {
	key: "stones",
	path: stoneImage,
	data: stoneAtlasData,
};

const stoneDefinitions: ItemData[] = [
	{
		// Tier 1
		key: "moonStone",
		name: "Moon Stone",
		scale: 1.0,
	},

	{
		// Tier 2
		key: "leafStone",
		name: "Leaf Stone",
		scale: 1.0,
	},

	{
		// Tier 3
		key: "thunderStone",
		name: "Thunder Stone",
		scale: 1.0,
	},

	{
		// Tier 4
		key: "shinyStone",
		name: "Shiny Stone",
		scale: 1.0,
	},

	{
		// Tier 5
		key: "fireStone",
		name: "Fire Stone",
		scale: 1.0,
	},

	{
		// Tier 6
		key: "dawnStone",
		name: "Dawn Stone",
		scale: 1.07,
	},

	{
		// Tier 7
		key: "iceStone",
		name: "Ice Stone",
		scale: 0.75,
	},

	{
		// Tier 8
		key: "waterStone",
		name: "Water Stone",
		scale: 1.0,
	},

	{
		// Tier 9
		key: "duskStone",
		name: "Dusk Stone",
		scale: 1.07,
	},

	{
		// Tier 10
		key: "sunStone",
		name: "Sun Stone",
		scale: 1.14,
	},
];

export const stoneItems: ItemData[] = stoneDefinitions.map((data, index) => ({
	...data,
	sellValue: sellPrices.epic[index],
	textureKey: stoneAtlas.key,
	frame: data.key,
}));
