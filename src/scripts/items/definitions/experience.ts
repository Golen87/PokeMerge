import type Atlas from "@/scripts/assets/Atlas";
import type ItemData from "@/scripts/items/ItemData";

import experienceImage from "@/assets/items/crystals/crystals.png";
import experienceAtlasData from "@/assets/items/crystals/crystals.atlas.json";

export const experienceAtlas: Atlas = {
	key: "crystals",
	path: experienceImage,
	data: experienceAtlasData,
};

const experienceDefinitions: ItemData[] = [
	{
		key: "soothingCrystal",
		scale: 1.45,
		name: "Experience",
		collectible: { resource: "experience", amount: 1 },
	},
	{
		key: "greatSoothingCrystal",
		scale: 1.45,
		name: "Experience",
		collectible: { resource: "experience", amount: 3 },
	},
	{
		key: "ultraSoothingCrystal",
		scale: 1.4,
		name: "Experience",
		collectible: { resource: "experience", amount: 8 },
	},
	{
		key: "soothingStone",
		scale: 1.4,
		name: "Experience",
		collectible: { resource: "experience", amount: 20 },
	},
	{
		key: "soothingExtract",
		scale: 1.65,
		name: "Experience",
		collectible: { resource: "experience", amount: 50 },
	},
];

export const experienceItems: ItemData[] = experienceDefinitions.map(data => ({
	...data,
	textureKey: experienceAtlas.key,
	frame: data.key,
}));
