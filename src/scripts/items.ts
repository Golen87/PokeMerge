import type ItemData from "./items/ItemData";
import { pokemonGroups } from "./items/pokemons";

import { centerItems } from "./items/centers";
import { pokeballItems } from "./items/pokeballs";
import { potionItems } from "./items/potions";

import { martItems } from "./items/marts";
import { vendingItems } from "./items/vendings";
import { drinkItems } from "./items/drinks";

import { ruinItems } from "./items/ruins";
import { fossilItems } from "./items/fossils";
import { stoneItems } from "./items/stones";

import { constructionItems } from "./items/constructions";
import { driveItems } from "./items/drives";
import { techItems } from "./items/techs";
import { metalItems } from "./items/metals";

import { treeItems } from "./items/trees";
import { berryItems } from "./items/berries";
import { edibleItems } from "./items/edibles";
import { herbItems } from "./items/herbs";

import { boatItems } from "./items/boats";
import { shellItems, filledShellItems } from "./items/shells";
import { pearlItems } from "./items/pearls";

import { nintendoItems } from "./items/nintendo";

import { experienceItems } from "./items/experience";
import { coinItems } from "./items/coins";

import { coinChestItems } from "./items/coinChests";



const itemData = {
	...pokemonGroups,

	center: centerItems,
	pokeball: pokeballItems,
	potion: potionItems,

	mart: martItems,
	vending: vendingItems,
	drink: drinkItems,

	ruin: ruinItems,
	fossil: fossilItems,
	stone: stoneItems,

	construction: constructionItems,
	drive: driveItems,
	tech: techItems,
	metal: metalItems,

	tree: treeItems,
	berry: berryItems,
	edible: edibleItems,
	herb: herbItems,

	boat: boatItems,
	shell: shellItems,
	filledShell: filledShellItems,
	pearl: pearlItems,

	nintendo: nintendoItems,


	/* Chest */

	/*
	levelUpRewardChest: [
		{ key: "chest_1",	scale: 0.96,	name: "Reward chest",
			charges: 7,
			generates: [
				{ category: "potion",	tier: 1 },
				{ category: "mart",		tier: 1 },
				{ category: "pokeball",	tier: 1 },
				{ category: "mart",		tier: 2 },
				{ category: "pokeball",	tier: 1 },
				{ category: "pokeball",	tier: 2 },
				{ category: "potion",	tier: 2 },
			]
		},
	],
	martChest: [
		{ key: "chest_1",	scale: 0.96,	name: "Mart chest",
			charges: 7,
			generates: [
				{ category: "pokeball",	tier: 1 },
				{ category: "pokeball",	tier: 1 },
				{ category: "mart",		tier: 1 },
				{ category: "potion",	tier: 1 },
				{ category: "pokeball",	tier: 2 },
				{ category: "mart",		tier: 2 },
				{ category: "potion",	tier: 2 },
			]
		},
	],
	ruinChest: [
		{ key: "chest_2",	scale: 0.96,	name: "Ruin chest",
			charges: 7,
			generates: [
				{ category: "stone",	tier: 1 },
				{ category: "ruin",		tier: 1 },
				{ category: "fossil",	tier: 1 },
				{ category: "ruin",		tier: 2 },
				{ category: "fossil",	tier: 1 },
				{ category: "fossil",	tier: 2 },
				{ category: "stone",	tier: 2 },
			]
		},
	],
	constructionChest: [
		{ key: "chest_3",	scale: 0.96,	name: "Construction chest",
			charges: 7,
			generates: [
				{ category: "drink",		tier: 1 },
				{ category: "construction",	tier: 1 },
				{ category: "vending",		tier: 1 },
				{ category: "construction",	tier: 2 },
				{ category: "vending",		tier: 1 },
				{ category: "vending",		tier: 2 },
				{ category: "drink",		tier: 2 },
			]
		},
	],
	*/
	// rewardChest2: [
		// { key: "chest_2",	scale: 0.99,	name: "Reward chest" },
	// ],
	// rewardChest3: [
		// { key: "chest_3",	scale: 1.02,	name: "Reward chest" },
	// ],

	experience: experienceItems,
	coin: coinItems,

	coinChest: coinChestItems,
} satisfies Record<string, ItemData[]>;

export type ItemCategory = keyof typeof itemData;


// Check
// for (let type in itemData) {
// 	// console.log(type, itemData[type].length);
// 	for (let obj of itemData[type]) {
// 		if (obj.generates) {
// 			let sum = 0;
// 			for (let drop of obj.generates) {
// 				sum += drop.odds;
// 			}
// 			if (Math.abs(sum - 1) > 0.001) {
// 				console.error(type, obj.name, sum);
// 			}
// 		}
// 	}
// }


export { itemData };
