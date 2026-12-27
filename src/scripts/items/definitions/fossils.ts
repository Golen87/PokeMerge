import type Atlas from "@/scripts/assets/Atlas";
import type ItemData from "@/scripts/items/ItemData";
import { sellPrices } from "@/scripts/items/sellPrices";

import fossilImage from "@/assets/items/fossils/fossils.png";
import fossilAtlasData from "@/assets/items/fossils/fossils.atlas.json";

export const fossilAtlas: Atlas = {
	key: "fossils",
	path: fossilImage,
	data: fossilAtlasData,
};

const fossilDefinitions: ItemData[] = [
	{
		// Tier 1
		key: "rareBone",
		name: "Rare Bone",
		scale: 1.03,
	},

	{
		// Tier 2
		key: "domeFossil",
		name: "Dome Fossil",
		scale: 1.03,
	},

	{
		// Tier 3
		key: "helixFossil",
		name: "Helix Fossil",
		scale: 1.06,
	},

	{
		// Tier 4
		key: "rootFossil",
		name: "Root Fossil",
		scale: 1.06,
	},

	{
		// Tier 5
		key: "clawFossil",
		name: "Claw Fossil",
		scale: 1.08,
	},

	{
		// Tier 6
		key: "skullFossil",
		name: "Skull Fossil",
		scale: 1.06,
	},

	{
		// Tier 7
		key: "armorFossil",
		name: "Armor Fossil",
		scale: 1.06,
	},

	{
		// Tier 8
		key: "coverFossil",
		name: "Cover Fossil",
		scale: 0.82,
	},

	{
		// Tier 9
		key: "plumeFossil",
		name: "Plume Fossil",
		scale: 0.86,
	},

	{
		// Tier 10
		key: "jawFossil",
		name: "Jaw Fossil",
		scale: 0.84,
	},

	{
		// Tier 11
		key: "sailFossil",
		name: "Sail Fossil",
		scale: 0.88,
	},

	{
		// Tier 12
		key: "oldAmber",
		name: "Old Amber",
		scale: 1.25,
	},
];

export const fossilItems: ItemData[] = fossilDefinitions.map((data, index) => ({
	...data,
	sellValue: sellPrices.common[index],
	textureKey: fossilAtlas.key,
	frame: data.key,
}));
