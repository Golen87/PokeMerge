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
		generator: {
			maxCharges: 8,
			rechargeCount: 3,
			rechargeTime: 180 * 60 * 1000,
			// 10% filled shells.
			items: [
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
			],
			shuffleItems: true,
		},
	},

	{
		// Tier 5
		key: "yacht",
		name: "Yacht",
		scale: 1.2,
		generator: {
			maxCharges: 10,
			rechargeCount: 4,
			rechargeTime: 120 * 60 * 1000,
			// 15% filled shells.
			items: [
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
			],
			shuffleItems: true,
		},
	},

	{
		// Tier 6
		key: "kukuisBoat",
		name: "Kukui's Boat",
		scale: 1.2,
		generator: {
			maxCharges: 12,
			rechargeCount: 6,
			rechargeTime: 82 * 60 * 1000,
			// 20% filled shells.
			items: [
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 2 },
			],
			shuffleItems: true,
		},
	},

	{
		// Tier 7
		key: "aetherFoundationBoat",
		name: "Aether Foundation Boat",
		scale: 1.2,
		generator: {
			maxCharges: 18,
			rechargeCount: 8,
			rechargeTime: 52 * 60 * 1000,
			// 25% filled shells.
			items: [
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 2 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 2 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
			],
			shuffleItems: true,
		},
	},

	{
		// Tier 8
		key: "laprasBoat",
		name: "Lapras Boat",
		scale: 1.05,
		generator: {
			maxCharges: 26,
			rechargeCount: 10,
			rechargeTime: 35 * 60 * 1000,
			// 30% filled shells.
			items: [
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 2 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 2 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 2 },
			],
			shuffleItems: true,
		},
	},

	{
		// Tier 9
		key: "ssAqua",
		name: "S.S. Aqua",
		scale: 1.15,
		generator: {
			maxCharges: 40,
			rechargeCount: 16,
			rechargeTime: 24 * 60 * 1000,
			// 35% filled shells.
			items: [
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 2 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 2 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 2 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "shell", tier: 2 },
				{ category: "filledShell", tier: 1 },
			],
			shuffleItems: true,
		},
	},

	{
		// Tier 10
		key: "ssAnne",
		name: "S.S. Anne",
		scale: 1.35,
		generator: {
			maxCharges: 60,
			rechargeCount: 20,
			rechargeTime: 15 * 60 * 1000,
			// 40% filled shells, 20% tier 2 shells, and 5% tier 3 shells.
			items: [
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 2 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 2 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 2 },
				{ category: "shell", tier: 3 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 1 },
				{ category: "filledShell", tier: 1 },
				{ category: "shell", tier: 2 },
			],
			shuffleItems: true,
		},
	},
];

export const boatItems: ItemData[] = boatDefinitions.map(data => ({
	...data,
	textureKey: boatAtlas.key,
	frame: data.key,
}));
