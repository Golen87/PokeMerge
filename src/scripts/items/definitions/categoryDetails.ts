import type { ItemCategory } from "@/scripts/items";

interface CategoryDetailsSection {
	title: string;
	produces: boolean;
	categories: ItemCategory[];
}

export const itemCategoryDetails: Partial<
	Record<ItemCategory, CategoryDetailsSection[]>
> = {
	center: [
		{
			produces: true,
			title: "Produces:",
			categories: ["pokeball", "potion"],
		},
	],
	pokeball: [
		{
			produces: false,
			title: "Comes from:",
			categories: ["center"],
		},
	],
	potion: [
		{
			produces: false,
			title: "Comes from:",
			categories: ["center"],
		},
	],

	mart: [
		{
			produces: true,
			title: "Produces:",
			categories: ["vending"],
		},
	],
	vending: [
		{
			produces: true,
			title: "Produces:",
			categories: ["drink"],
		},
		{
			produces: false,
			title: "Comes from:",
			categories: ["mart"],
		},
	],
	drink: [
		{
			produces: false,
			title: "Comes from:",
			categories: ["vending"],
		},
	],

	ruin: [
		{
			produces: true,
			title: "Produces:",
			categories: ["fossil", "stone"],
		},
	],
	fossil: [
		{
			produces: false,
			title: "Comes from:",
			categories: ["ruin"],
		},
	],
	stone: [
		{
			produces: false,
			title: "Comes from:",
			categories: ["ruin"],
		},
	],

	construction: [
		{
			produces: true,
			title: "Produces:",
			categories: ["drive"],
		},
	],
	drive: [
		{
			produces: true,
			title: "Produces:",
			categories: ["tech", "metal"],
		},
		{
			produces: false,
			title: "Comes from:",
			categories: ["construction"],
		},
	],
	tech: [
		{
			produces: false,
			title: "Comes from:",
			categories: ["drive"],
		},
	],
	metal: [
		{
			produces: false,
			title: "Comes from:",
			categories: ["drive"],
		},
	],

	tree: [
		{
			produces: true,
			title: "Produces:",
			categories: ["berry", "herb"],
		},
	],
	berry: [
		{
			produces: true,
			title: "Produces:",
			categories: ["edible"],
		},
		{
			produces: false,
			title: "Comes from:",
			categories: ["tree"],
		},
	],
	edible: [
		{
			produces: false,
			title: "Comes from:",
			categories: ["berry"],
		},
	],
	herb: [
		{
			produces: false,
			title: "Comes from:",
			categories: ["tree"],
		},
	],

	boat: [
		{
			produces: true,
			title: "Produces:",
			categories: ["shell"],
		},
	],
	shell: [
		{
			produces: true,
			title: "Produces:",
			categories: ["pearl"],
		},
		{
			produces: false,
			title: "Comes from:",
			categories: ["boat"],
		},
	],
	pearl: [
		{
			produces: false,
			title: "Comes from:",
			categories: ["shell"],
		},
	],

	nintendo: [
		{
			produces: true,
			title: "Produces:",
			categories: ["mart", "center", "ruin", "construction", "boat", "tree"],
		},
	],

	experience: [],
	coin: [
		{
			produces: false,
			title: "Comes from:",
			categories: ["coinChest"],
		},
	],

	coinChest: [
		{
			produces: true,
			title: "Produces:",
			categories: ["coin"],
		},
	],
};
