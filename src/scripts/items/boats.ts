import type Atlas from "../assets/Atlas";
import type ItemData from "./ItemData";
import type { Item } from "./ItemData";

import boatImage from "../../assets/items/boats/boats.png";
import boatAtlasData from "../../assets/items/boats/boats.atlas.json";

export const boatAtlas: Atlas = {
	key: "boats",
	path: boatImage,
	data: boatAtlasData,
};

// Weights are combined tier 1 drops, tier 2 shells, then tier 3 shells.
function createBoatDrops(
	filledShellPercent: number,
	shellTierWeights: number[] = [1],
): Item[] {
	// Forty entries per weight allow exact 2.5% steps within tier 1 drops.
	const dropsPerWeight = 40;

	return shellTierWeights.flatMap((weight, tierIndex) => {
		const tier = tierIndex + 1;
		const count = weight * dropsPerWeight;
		const filledShellCount =
			tier === 1 ? (count * filledShellPercent) / 100 : 0;

		return Array.from(
			{ length: count },
			(_, index): Item => ({
				category: index < filledShellCount ? "filledShell" : "shell",
				tier,
			}),
		);
	});
}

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
			items: createBoatDrops(10),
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
			items: createBoatDrops(12.5),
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
			items: createBoatDrops(15, [19, 1]),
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
			items: createBoatDrops(17.5, [9, 1]),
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
			items: createBoatDrops(20, [17, 3]),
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
			items: createBoatDrops(22.5, [4, 1]),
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
			items: createBoatDrops(25, [15, 4, 1]),
			shuffleItems: true,
		},
	},
];

export const boatItems: ItemData[] = boatDefinitions.map((data) => ({
	...data,
	textureKey: boatAtlas.key,
	frame: data.key,
}));
