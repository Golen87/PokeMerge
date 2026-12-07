import type Atlas from "../assets/Atlas";
import type ItemData from "./ItemData";

import chestImage from "../../assets/items/chests/chests.png";
import chestAtlasData from "../../assets/items/chests/chests.atlas.json";

export const chestAtlas: Atlas = {
	key: "chests",
	path: chestImage,
	data: chestAtlasData,
};

export const chestItems: ItemData[] = [
	{
		// Tier 0
		key: "",
		name: "",
		scale: 1.0,
		generator: {
			maxCharges: 0,
			rechargeCount: 0,
			rechargeTime: 0,
			items: [],
			// ...
		},
	},

	// ...
];
