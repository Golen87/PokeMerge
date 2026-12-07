import type Asset from "../assets/Asset";
import type ItemData from "./ItemData";

import abra from "../../assets/items/pokemon/63.png";
import kadabra from "../../assets/items/pokemon/64.png";
import alakazam from "../../assets/items/pokemon/65.png";

export const abraAssets: Asset[] = [
	{ key: "abra", path: abra },
	{ key: "kadabra", path: kadabra },
	{ key: "alakazam", path: alakazam },
];

export const abraItems: ItemData[] = [
	{
		key: "abra",
		name: "Abra",
		ability: {
			type: "autoMerge",
			maxTier: 3,
			rechargeTime: 3000,
			mergeTime: 3000,
		},
	},
	{
		key: "kadabra",
		name: "Kadabra",
		ability: {
			type: "autoMerge",
			maxTier: 4,
			rechargeTime: 1000,
			mergeTime: 2500,
		},
	},
	{
		key: "alakazam",
		name: "Alakazam",
		ability: {
			type: "autoMerge",
			maxTier: 5,
			rechargeTime: 500,
			mergeTime: 1500,
		},
	},
];
