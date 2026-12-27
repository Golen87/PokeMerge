import type Atlas from "@/scripts/assets/Atlas";
import type ItemData from "@/scripts/items/ItemData";
import { sellPrices } from "@/scripts/items/sellPrices";

import ruinImage from "@/assets/items/ruins/ruins.png";
import ruinAtlasData from "@/assets/items/ruins/ruins.atlas.json";

export const ruinAtlas: Atlas = {
	key: "ruins",
	path: ruinImage,
	data: ruinAtlasData,
};

const ruinDefinitions: ItemData[] = [
	{
		// Tier 1
		key: "dirtPile",
		name: "Dirt Pile",
		scale: 0.97,
	},

	{
		// Tier 2
		key: "coalSlabs",
		name: "Coal Slabs",
		scale: 1.0,
	},

	{
		// Tier 3
		key: "rock",
		name: "Rock",
		scale: 1.05,
	},

	{
		// Tier 4
		key: "tomb",
		name: "Tomb",
		scale: 1.13,
		generator: {
			maxCharges: 24,
			rechargeCount: 8,
			rechargeTime: 180 * 60 * 1000,
			items: [
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "stone", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "stone", tier: 1 },
			],
		},
	},

	{
		// Tier 5
		key: "relicEntrances",
		name: "Relic Entrance",
		scale: 1.15,
		generator: {
			maxCharges: 28,
			rechargeCount: 10,
			rechargeTime: 140 * 60 * 1000,
			items: [
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 2 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 2 },
				{ category: "fossil", tier: 1 },
				{ category: "stone", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "stone", tier: 1 },
				{ category: "fossil", tier: 2 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 2 },
				{ category: "stone", tier: 1 },
			],
		},
	},

	{
		// Tier 6
		key: "spearPillarRuins",
		name: "Spear Pillar Ruins",
		scale: 1.22,
		generator: {
			maxCharges: 32,
			rechargeCount: 12,
			rechargeTime: 110 * 60 * 1000,
			items: [
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 2 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "stone", tier: 1 },
				{ category: "fossil", tier: 2 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 2 },
				{ category: "fossil", tier: 2 },
				{ category: "fossil", tier: 1 },
				{ category: "stone", tier: 1 },
				{ category: "fossil", tier: 2 },
				{ category: "fossil", tier: 2 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 2 },
				{ category: "stone", tier: 1 },
				{ category: "fossil", tier: 2 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 2 },
				{ category: "stone", tier: 1 },
				{ category: "fossil", tier: 2 },
				{ category: "stone", tier: 1 },
			],
		},
	},

	{
		// Tier 7
		key: "relicCastle",
		name: "Relic Castle",
		scale: 1.05,
		generator: {
			maxCharges: 36,
			rechargeCount: 12,
			rechargeTime: 80 * 60 * 1000,
			items: [
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 2 },
				{ category: "fossil", tier: 2 },
				{ category: "stone", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 3 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 2 },
				{ category: "stone", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 2 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 3 },
				{ category: "stone", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 2 },
				{ category: "stone", tier: 2 },
				{ category: "fossil", tier: 2 },
				{ category: "fossil", tier: 3 },
				{ category: "fossil", tier: 3 },
				{ category: "stone", tier: 2 },
			],
		},
	},

	{
		// Tier 8
		key: "ruinsOfAlph",
		name: "Ruins of Alph",
		scale: 1.18,
		generator: {
			maxCharges: 42,
			rechargeCount: 14,
			rechargeTime: 60 * 60 * 1000,
			items: [
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 2 },
				{ category: "fossil", tier: 2 },
				{ category: "fossil", tier: 1 },
				{ category: "stone", tier: 1 },
				{ category: "fossil", tier: 2 },
				{ category: "fossil", tier: 3 },
				{ category: "fossil", tier: 3 },
				{ category: "stone", tier: 1 },
				{ category: "fossil", tier: 2 },
				{ category: "fossil", tier: 3 },
				{ category: "stone", tier: 1 },
				{ category: "fossil", tier: 2 },
				{ category: "stone", tier: 2 },
				{ category: "fossil", tier: 3 },
				{ category: "stone", tier: 2 },
				{ category: "fossil", tier: 2 },
				{ category: "fossil", tier: 3 },
				{ category: "stone", tier: 2 },
				{ category: "fossil", tier: 4 },
				{ category: "stone", tier: 2 },
			],
		},
	},

	{
		// Tier 9
		key: "snowpointTemple",
		name: "Snowpoint Temple",
		scale: 1.15,
		generator: {
			maxCharges: 48,
			rechargeCount: 16,
			rechargeTime: 45 * 60 * 1000,
			items: [
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 2 },
				{ category: "fossil", tier: 2 },
				{ category: "fossil", tier: 3 },
				{ category: "stone", tier: 1 },
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 2 },
				{ category: "fossil", tier: 3 },
				{ category: "fossil", tier: 3 },
				{ category: "stone", tier: 1 },
				{ category: "fossil", tier: 3 },
				{ category: "stone", tier: 2 },
				{ category: "fossil", tier: 4 },
				{ category: "stone", tier: 2 },
				{ category: "fossil", tier: 2 },
				{ category: "fossil", tier: 3 },
				{ category: "stone", tier: 2 },
				{ category: "fossil", tier: 3 },
				{ category: "fossil", tier: 4 },
				{ category: "stone", tier: 2 },
				{ category: "fossil", tier: 3 },
				{ category: "stone", tier: 3 },
				{ category: "fossil", tier: 3 },
				{ category: "fossil", tier: 4 },
				{ category: "stone", tier: 3 },
			],
		},
	},

	{
		// Tier 10
		key: "amitySquareRuins",
		name: "Amity Square Ruins",
		scale: 1.2,
		generator: {
			maxCharges: 54,
			rechargeCount: 18,
			rechargeTime: 35 * 60 * 1000,
			items: [
				{ category: "fossil", tier: 1 },
				{ category: "fossil", tier: 2 },
				{ category: "fossil", tier: 3 },
				{ category: "stone", tier: 1 },
				{ category: "fossil", tier: 3 },
				{ category: "fossil", tier: 2 },
				{ category: "fossil", tier: 3 },
				{ category: "stone", tier: 1 },
				{ category: "fossil", tier: 2 },
				{ category: "fossil", tier: 3 },
				{ category: "stone", tier: 2 },
				{ category: "fossil", tier: 3 },
				{ category: "fossil", tier: 4 },
				{ category: "stone", tier: 2 },
				{ category: "fossil", tier: 2 },
				{ category: "fossil", tier: 3 },
				{ category: "stone", tier: 2 },
				{ category: "fossil", tier: 4 },
				{ category: "stone", tier: 2 },
				{ category: "fossil", tier: 3 },
				{ category: "stone", tier: 3 },
				{ category: "fossil", tier: 4 },
				{ category: "stone", tier: 3 },
				{ category: "fossil", tier: 4 },
				{ category: "stone", tier: 3 },
				{ category: "fossil", tier: 5 },
				{ category: "stone", tier: 3 },
			],
		},
	},
];

export const ruinItems: ItemData[] = ruinDefinitions.map((data, index) => ({
	...data,
	sellValue: sellPrices.generators[index],
	textureKey: ruinAtlas.key,
	frame: data.key,
}));

/*
console.log("Ruin");
ruinItems.forEach((item, index) => {
	if (!item.generator) return;

	const counts = { fossil: 0, stone: 0 };

	item.generator.items.forEach(({ category, tier }) => {
		const value = 2 ** (tier - 1);
		if (counts[category] !== undefined) {
			counts[category] += value;
		}
	});

	const total = counts.fossil + counts.stone;
	const fossilPct = ((counts.fossil / total) * 100).toFixed();
	const stonePct = ((counts.stone / total) * 100).toFixed();
	const l = item.generator.items.length;

	console.log(
		`${index + 1}: ${counts.fossil} + ${counts.stone} = ${
			counts.fossil + counts.stone
		} | ${(counts.fossil / l).toFixed(1)} + ${(counts.stone / l).toFixed(
			1
		)} | ${fossilPct}% ${stonePct}%`
	);
});
*/
