import type Atlas from "../assets/Atlas";
import type ItemData from "./ItemData";

import berryImage from "../../assets/items/berries/berries.png";
import berryAtlasData from "../../assets/items/berries/berries.atlas.json";

export const berryAtlas: Atlas = {
	key: "berries",
	path: berryImage,
	data: berryAtlasData,
};

const berryDefinitions: ItemData[] = [
	{
		// Tier 1
		key: "leppaBerry",
		name: "Leppa Berry",
		scale: 1.08,
		generator: {
			depletable: true,
			maxCharges: 1,
			rechargeTime: 10 * 1000,
			items: [{ category: "edible", tier: 1 }],
		},
	},

	{
		// Tier 2
		key: "cheriBerry",
		name: "Cheri Berry",
		scale: 1.1,
	},

	{
		// Tier 3
		key: "grepaBerry",
		name: "Grepa Berry",
		scale: 1.1,
	},

	{
		// Tier 4
		key: "tangaBerry",
		name: "Tanga Berry",
		scale: 1.1,
	},

	{
		// Tier 5
		key: "rawstBerry",
		name: "Rawst Berry",
		scale: 1.1,
	},

	{
		// Tier 6
		key: "oranBerry",
		name: "Oran Berry",
		scale: 1.1,
	},

	{
		// Tier 7
		key: "blukBerry",
		name: "Bluk Berry",
		scale: 1.1,
	},

	{
		// Tier 8
		key: "persimBerry",
		name: "Persim Berry",
		scale: 1.1,
	},

	{
		// Tier 9
		key: "pechaBerry",
		name: "Pecha Berry",
		scale: 1.12,
	},

	{
		// Tier 10
		key: "enigmaBerry",
		name: "Enigma Berry",
		scale: 1.13,
	},
];

export const berryItems: ItemData[] = berryDefinitions.map(data => ({
	...data,
	textureKey: berryAtlas.key,
	frame: data.key,
}));
