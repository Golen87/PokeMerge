import type Atlas from "../assets/Atlas";
import type ItemData from "./ItemData";

import boatImage from "../../assets/items/boats/boats.png";
import boatAtlasData from "../../assets/items/boats/boats.atlas.json";

export const boatAtlas: Atlas = {
	key: "boats",
	path: boatImage,
	data: boatAtlasData,
};

const boatDefinitions: ItemData[] = [
	{
		// Tier 1
		key: "tetrapod",
		name: "Tetrapod",
		scale: 0.9,
	},

	{
		// Tier 2
		key: "umbrellaTable",
		name: "umbrellaTable",
		scale: 1.1,
	},

	{
		// Tier 3
		key: "violetCityBridge",
		name: "Violet City Bridge",
		scale: 0.95,
	},

	{
		// Tier 4
		key: "boat",
		name: "Boat",
		scale: 1.0,
	},

	{
		// Tier 5
		key: "yacht",
		scale: 1.2,
		name: "Yacht",
		generator: {
			maxCharges: 10,
			rechargeCount: 4,
			rechargeTime: 120 * 60 * 1000,
			items: [{ category: "shell", tier: 1 }],
		},
	},

	{
		// Tier 6
		key: "kukuisBoat",
		scale: 1.2,
		name: "Kukui's Boat",
		generator: {
			maxCharges: 12,
			rechargeCount: 6,
			rechargeTime: 82 * 60 * 1000,
			items: [{ category: "shell", tier: 1 }],
		},
	},

	{
		// Tier 7
		key: "aetherFoundationBoat",
		scale: 1.2,
		name: "Aether Foundation Boat",
		generator: {
			maxCharges: 18,
			rechargeCount: 8,
			rechargeTime: 52 * 60 * 1000,
			items: [{ category: "shell", tier: 1 }],
		},
	},

	{
		// Tier 8
		key: "laprasBoat",
		scale: 1.05,
		name: "Lapras Boat",
		generator: {
			maxCharges: 26,
			rechargeCount: 10,
			rechargeTime: 35 * 60 * 1000,
			items: [{ category: "shell", tier: 1 }],
		},
	},

	{
		// Tier 9
		key: "ssAqua",
		scale: 1.15,
		name: "S.S. Aqua",
		generator: {
			maxCharges: 40,
			rechargeCount: 16,
			rechargeTime: 24 * 60 * 1000,
			items: [{ category: "shell", tier: 1 }],
		},
	},

	{
		// Tier 10
		key: "ssAnne",
		scale: 1.35,
		name: "S.S. Anne",
		generator: {
			maxCharges: 60,
			rechargeCount: 20,
			rechargeTime: 15 * 60 * 1000,
			items: [{ category: "shell", tier: 1 }],
		},
	},
];

export const boatItems: ItemData[] = boatDefinitions.map(data => ({
	...data,
	textureKey: boatAtlas.key,
	frame: data.key,
}));
