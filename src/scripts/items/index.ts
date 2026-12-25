import type ItemData from "./ItemData";
import { pokemonGroups } from "./definitions/pokemons";

import { centerItems } from "./definitions/centers";
import { pokeballItems } from "./definitions/pokeballs";
import { potionItems } from "./definitions/potions";

import { martItems } from "./definitions/marts";
import { vendingItems } from "./definitions/vendings";
import { drinkItems } from "./definitions/drinks";

import { ruinItems } from "./definitions/ruins";
import { fossilItems } from "./definitions/fossils";
import { stoneItems } from "./definitions/stones";

import { constructionItems } from "./definitions/constructions";
import { driveItems } from "./definitions/drives";
import { techItems } from "./definitions/techs";
import { metalItems } from "./definitions/metals";

import { treeItems } from "./definitions/trees";
import { berryItems } from "./definitions/berries";
import { edibleItems } from "./definitions/edibles";
import { herbItems } from "./definitions/herbs";

import { boatItems } from "./definitions/boats";
import { shellItems, filledShellItems } from "./definitions/shells";
import { pearlItems } from "./definitions/pearls";

import { nintendoItems } from "./definitions/nintendo";

import { experienceItems } from "./definitions/experience";
import { coinItems } from "./definitions/coins";

import { chests } from "./definitions/chests";
import { coinChestItems } from "./definitions/coinChests";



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

	experience: experienceItems,
	coin: coinItems,

	...chests,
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
