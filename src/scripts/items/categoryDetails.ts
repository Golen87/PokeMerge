import type { ItemCategory } from "../items";

interface CategoryDetailsSection {
	title: string;
	categories: ItemCategory[];
}

export const itemCategoryDetails: Partial<Record<ItemCategory, CategoryDetailsSection[]>> = {
	center: [
		{ title: "Produces:", categories: ["pokeball", "potion"] },
	],
	pokeball: [
		{ title: "Comes from:", categories: ["center"] },
	],
	potion: [
		{ title: "Comes from:", categories: ["center"] },
	],

	mart: [
		{ title: "Produces:", categories: ["vending"] },
	],
	vending: [
		{ title: "Produces:", categories: ["drink"] },
		{ title: "Comes from:", categories: ["mart"] },
	],
	drink: [
		{ title: "Comes from:", categories: ["vending"] },
	],

	ruin: [
		{ title: "Produces:", categories: ["fossil", "stone"] },
	],
	fossil: [
		{ title: "Comes from:", categories: ["ruin"] },
	],
	stone: [
		{ title: "Comes from:", categories: ["ruin"] },
	],

	construction: [
		{ title: "Produces:", categories: ["drive"] },
	],
	drive: [
		{ title: "Produces:", categories: ["tech", "metal"] },
		{ title: "Comes from:", categories: ["construction"] },
	],
	tech: [
		{ title: "Comes from:", categories: ["drive"] },
	],
	metal: [
		{ title: "Comes from:", categories: ["drive"] },
	],

	tree: [
		{ title: "Produces:", categories: ["berry", "herb"] },
	],
	berry: [
		{ title: "Produces:", categories: ["edible"] },
		{ title: "Comes from:", categories: ["tree"] },
	],
	edible: [
		{ title: "Comes from:", categories: ["berry"] },
	],
	herb: [
		{ title: "Comes from:", categories: ["tree"] },
	],

	boat: [
		{ title: "Produces:", categories: ["shell"] },
	],
	shell: [
		{ title: "Produces:", categories: ["drink", "pearl"] },
		{ title: "Comes from:", categories: ["boat"] },
	],
	drink: [
		{ title: "Comes from:", categories: ["shell"] },
	],
	pearl: [
		{ title: "Comes from:", categories: ["shell"] },
	],

	nintendo: [
		{ title: "Produces:", categories: ["mart", "center", "ruin", "construction", "boat", "tree"] },
	],

	experience: [],
	coin: [
		{ title: "Comes from:", categories: ["coinChest"] },
	],

	coinChest: [
		{ title: "Produces:", categories: ["coin"] },
	],
};
