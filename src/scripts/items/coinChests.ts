import type ItemData from "./ItemData";
import { chestAtlas } from "./chests";

const coinChestDefinitions: ItemData[] = [
	{
		key: "coins_1",
		name: "Coin Chest",
		scale: 0.8,
		generator: {
			depletable: true,
			depleteInSlot: false,
			maxCharges: 10,
			rechargeCount: 10,
			rechargeTime: 1,
			items: [
				{ category: "coin", tier: 1 },
			],
		},
	},
	{
		key: "coins_2",
		name: "Coin Chest",
		scale: 0.85,
		generator: {
			depletable: true,
			depleteInSlot: false,
			maxCharges: 10,
			rechargeCount: 10,
			rechargeTime: 1,
			items: [
				{ category: "coin", tier: 2 },
			],
		},
	},
	{
		key: "coins_3",
		name: "Coin Chest",
		scale: 0.95,
		generator: {
			depletable: true,
			depleteInSlot: false,
			maxCharges: 10,
			rechargeCount: 10,
			rechargeTime: 1,
			items: [
				{ category: "coin", tier: 3 },
			],
		},
	},
	{
		key: "coins_4",
		name: "Coin Chest",
		scale: 1.1,
		generator: {
			depletable: true,
			depleteInSlot: false,
			maxCharges: 10,
			rechargeCount: 10,
			rechargeTime: 1,
			items: [
				{ category: "coin", tier: 4 },
			],
		},
	},
];

export const coinChestItems: ItemData[] = coinChestDefinitions.map(data => ({
	...data,
	textureKey: chestAtlas.key,
	frame: data.key,
}));
