import type Atlas from "../assets/Atlas";
import type ItemData from "./ItemData";

import metalImage from "../../assets/items/metal/metal.png";
import metalAtlasData from "../../assets/items/metal/metal.atlas.json";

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
		key: "dragonFang",
		name: "Dragon Fang",
		scale: 1.21,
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
		scale: 1.37,
	},
];

export const metalItems: ItemData[] = metalDefinitions.map(data => ({
	...data,
	textureKey: metalAtlas.key,
	frame: data.key,
}));
