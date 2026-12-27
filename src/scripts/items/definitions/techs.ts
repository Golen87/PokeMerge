import type Atlas from "@/scripts/assets/Atlas";
import type ItemData from "@/scripts/items/ItemData";
import { sellPrices } from "@/scripts/items/sellPrices";

import techImage from "@/assets/items/tech/tech.png";
import techAtlasData from "@/assets/items/tech/tech.atlas.json";

export const techAtlas: Atlas = {
	key: "tech",
	path: techImage,
	data: techAtlasData,
};

const techDefinitions: ItemData[] = [
	{
		key: "bindingBand",
		name: "Binding Band",
		scale: 1.33,
	},

	{
		key: "escapeRope",
		name: "Escape Rope",
		scale: 1.08,
	},

	{
		key: "luckyPunch",
		name: "Lucky Punch",
		scale: 1.08,
	},

	{
		key: "machoBrace",
		name: "Macho Brace",
		scale: 1.1,
	},

	{
		key: "expShare",
		name: "Exp. Share",
		scale: 1.07,
	},

	{
		key: "zoomLens",
		name: "Zoom Lens",
		scale: 1.1,
	},

	{
		key: "wideLens",
		name: "Wide Lens",
		scale: 1.1,
	},

	{
		key: "scopeLens",
		name: "Scope Lens",
		scale: 1.2,
	},
];

export const techItems: ItemData[] = techDefinitions.map((data, index) => ({
	...data,
	sellValue: sellPrices.rare[index],
	textureKey: techAtlas.key,
	frame: data.key,
}));
