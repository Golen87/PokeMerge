import type { ItemCategory } from "../items";
import type { ItemAbility } from "../components/abilities";

export interface Item {
	category: ItemCategory;
	tier: number;
}

export default interface ItemData {
	key: string;
	name: string;
	scale?: number;
	ability?: ItemAbility;
	generator?: {
		maxCharges: number;
		rechargeCount?: number;
		rechargeTime: number;
		depletable?: boolean;
		depleteInSlot?: boolean; // Default: True
		depleteDrop?: Item;
		items: Item[];
		shuffleItems?: boolean;
	};
	dispenser?: {
		maxCharges: number;
		rechargeCount?: number;
		rechargeTime: number;
		item: Item;
	};
}
