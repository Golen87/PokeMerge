import type Atlas from "@/scripts/assets/Atlas";
import type ItemData from "@/scripts/items/ItemData";
import { sellPrices } from "@/scripts/items/sellPrices";

import metalImage from "@/assets/items/metal/metal.png";
import metalAtlasData from "@/assets/items/metal/metal.atlas.json";

export const metalAtlas: Atlas = {
	key: "metal",
	path: metalImage,
	data: metalAtlasData,
};

const metalDefinitions: ItemData[] = [
	{
		// Tier 1
		key: "twistedSpoon",
		name: "Twisted Spoon",
		scale: 1.04,
	},

	{
		// Tier 2
		key: "razorClaw",
		name: "Razor Claw",
		scale: 1.04,
	},

	{
		// Tier 3
		key: "razorFang",
		name: "Razor Fang",
		scale: 1.12,
	},

	{
		// Tier 4
		key: "sharpBeak",
		name: "Sharp Beak",
		scale: 1.15,
	},

	{
		// Tier 5
		key: "gripClaw",
		name: "Grip Claw",
		scale: 1.15,
	},

	{
		// Tier 6
		key: "sootheBell",
		name: "Soothe Bell",
		scale: 1.3,
	},
];

export const metalItems: ItemData[] = metalDefinitions.map((data, index) => ({
	...data,
	sellValue: sellPrices.legendary[index],
	textureKey: metalAtlas.key,
	frame: data.key,
}));
