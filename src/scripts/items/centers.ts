import type Atlas from "../assets/Atlas";
import type ItemData from "./ItemData";

import centerImage from "../../assets/items/centers/centers.png";
import centerAtlasData from "../../assets/items/centers/centers.atlas.json";

export const centerAtlas: Atlas = {
	key: "centers",
	path: centerImage,
	data: centerAtlasData,
};

const centerDefinitions: ItemData[] = [
	{
		// Tier 1
		key: "rotomPhone",
		name: "Rotom Phone",
		scale: 1.35,
	},

	{
		// Tier 2
		key: "pc",
		name: "PC",
		scale: 0.95,
	},

	{
		// Tier 3
		key: "tent",
		name: "Tent",
		scale: 0.92,
	},

	{
		// Tier 4
		key: "centerDP",
		name: "Pokémon Center (DP)",
		scale: 0.87,
		generator: {
			maxCharges: 20,
			rechargeCount: 6,
			rechargeTime: 150 * 60 * 1000,
			items: [
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "potion", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
			],
		},
	},

	{
		// Tier 5
		key: "centerHGSS",
		name: "Pokémon Center (HGSS)",
		scale: 1.0,
		generator: {
			maxCharges: 30,
			rechargeCount: 8,
			rechargeTime: 110 * 60 * 1000,
			items: [
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 2 },
				{ category: "potion", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 2 },
				{ category: "potion", tier: 1 },
			],
		},
	},

	{
		// Tier 6
		key: "johtoGym",
		name: "Johto Gym",
		scale: 1.04,
		generator: {
			maxCharges: 40,
			rechargeCount: 10,
			rechargeTime: 75 * 60 * 1000,
			items: [
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 2 },
				{ category: "potion", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 2 },
				{ category: "potion", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 2 },
				{ category: "potion", tier: 1 },
			],
		},
	},

	{
		// Tier 7
		key: "centerBW",
		name: "Pokémon Center (BW)",
		scale: 1.01,
		generator: {
			maxCharges: 50,
			rechargeCount: 12,
			rechargeTime: 55 * 60 * 1000,
			items: [
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 3 },
				{ category: "potion", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 3 },
				{ category: "potion", tier: 1 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 3 },
				{ category: "pokeball", tier: 3 },
				{ category: "potion", tier: 2 },
			],
		},
	},

	{
		// Tier 8
		key: "vermilionPort",
		name: "Vermilion Port Entrance",
		scale: 1.09,
		generator: {
			maxCharges: 60,
			rechargeCount: 12,
			rechargeTime: 40 * 60 * 1000,
			items: [
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 3 },
				{ category: "pokeball", tier: 3 },
				{ category: "potion", tier: 1 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 3 },
				{ category: "potion", tier: 1 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 3 },
				{ category: "potion", tier: 2 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 3 },
				{ category: "pokeball", tier: 4 },
				{ category: "potion", tier: 2 },
			],
		},
	},

	{
		// Tier 9
		key: "pokemonLeagueHGSS",
		name: "Pokémon League (HGSS)",
		scale: 1.25,
		generator: {
			maxCharges: 70,
			rechargeCount: 14,
			rechargeTime: 28 * 60 * 1000,
			items: [
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 3 },
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 3 },
				{ category: "pokeball", tier: 3 },
				{ category: "potion", tier: 1 },
				{ category: "pokeball", tier: 3 },
				{ category: "pokeball", tier: 4 },
				{ category: "potion", tier: 2 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 3 },
				{ category: "pokeball", tier: 3 },
				{ category: "pokeball", tier: 4 },
				{ category: "potion", tier: 2 },
				{ category: "pokeball", tier: 3 },
				{ category: "pokeball", tier: 3 },
				{ category: "pokeball", tier: 4 },
				{ category: "potion", tier: 3 },
			],
		},
	},

	{
		// Tier 10
		key: "pokemonLeagueDP",
		name: "Pokémon League (DP)",
		scale: 1.2,
		generator: {
			maxCharges: 80,
			rechargeCount: 16,
			rechargeTime: 20 * 60 * 1000,
			items: [
				{ category: "pokeball", tier: 1 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 3 },
				{ category: "pokeball", tier: 3 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 3 },
				{ category: "potion", tier: 1 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 3 },
				{ category: "pokeball", tier: 3 },
				{ category: "pokeball", tier: 4 },
				{ category: "potion", tier: 2 },
				{ category: "pokeball", tier: 2 },
				{ category: "pokeball", tier: 3 },
				{ category: "pokeball", tier: 4 },
				{ category: "potion", tier: 2 },
				{ category: "pokeball", tier: 3 },
				{ category: "pokeball", tier: 4 },
				{ category: "potion", tier: 3 },
				{ category: "pokeball", tier: 4 },
				{ category: "pokeball", tier: 5 },
				{ category: "potion", tier: 3 },
			],
		},
	},
];

export const centerItems: ItemData[] = centerDefinitions.map(data => ({
	...data,
	textureKey: centerAtlas.key,
	frame: data.key,
}));
