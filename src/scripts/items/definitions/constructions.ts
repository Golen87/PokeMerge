import type Atlas from "@/scripts/assets/Atlas";
import type ItemData from "@/scripts/items/ItemData";
import { sellPrices } from "@/scripts/items/sellPrices";

import constructionImage from "@/assets/items/constructions/constructions.png";
import constructionAtlasData from "@/assets/items/constructions/constructions.atlas.json";

export const constructionAtlas: Atlas = {
	key: "constructions",
	path: constructionImage,
	data: constructionAtlasData,
};

const constructionDefinitions: ItemData[] = [
	{
		// Tier 1
		key: "bricks",
		name: "Bricks",
		scale: 0.88,
	},

	{
		// Tier 2
		key: "girders",
		name: "Girders",
		scale: 1.03,
	},

	{
		// Tier 3
		key: "drums",
		name: "Drums",
		scale: 1.05,
	},

	{
		// Tier 4
		key: "miningVehicles",
		name: "Mining Vehicles",
		scale: 1.0,
		generator: {
			maxCharges: 6,
			rechargeCount: 4,
			rechargeTime: 240 * 60 * 1000,
			items: [{ category: "drive", tier: 1 }],
		},
	},

	{
		// Tier 5
		key: "greatMarshTrain",
		name: "Great Marsh Train",
		scale: 1.0,
		generator: {
			maxCharges: 8,
			rechargeCount: 6,
			rechargeTime: 180 * 60 * 1000,
			items: [{ category: "drive", tier: 1 }],
		},
	},

	{
		// Tier 6
		key: "ssSpiral",
		name: "S.S. Spiral",
		scale: 1.15,
		generator: {
			maxCharges: 10,
			rechargeCount: 8,
			rechargeTime: 120 * 60 * 1000,
			items: [
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 2 },
			],
		},
	},

	{
		// Tier 7
		key: "snowpointCrane",
		name: "Snowpoint City Crane",
		scale: 1.0,
		generator: {
			maxCharges: 12,
			rechargeCount: 10,
			rechargeTime: 82 * 60 * 1000,
			items: [
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 2 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 2 },
			],
		},
	},

	{
		// Tier 8
		key: "driftveilCrane",
		name: "Driftveil City Crane",
		scale: 1.1,
		generator: {
			maxCharges: 18,
			rechargeCount: 12,
			rechargeTime: 52 * 60 * 1000,
			items: [
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 2 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 2 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 2 },
			],
		},
	},

	{
		// Tier 9
		key: "fuegoIronworks",
		name: "Fuego Ironworks",
		scale: 1.07,
		generator: {
			maxCharges: 26,
			rechargeCount: 14,
			rechargeTime: 35 * 60 * 1000,
			items: [
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 2 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 2 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 2 },
				{ category: "drive", tier: 3 },
			],
		},
	},

	{
		// Tier 10
		key: "kantoPowerPlant",
		name: "Kanto Power Plant",
		scale: 1.15,
		generator: {
			maxCharges: 40,
			rechargeCount: 16,
			rechargeTime: 24 * 60 * 1000,
			items: [
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 2 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 2 },
				{ category: "drive", tier: 3 },
				{ category: "drive", tier: 1 },
				{ category: "drive", tier: 2 },
				{ category: "drive", tier: 3 },
			],
		},
	},
];

export const constructionItems: ItemData[] = constructionDefinitions.map(
	(data, index) => ({
		...data,
		sellValue: sellPrices.generators[index],
		textureKey: constructionAtlas.key,
		frame: data.key,
	}),
);
