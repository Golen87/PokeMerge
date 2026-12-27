import type { ItemCategory } from ".";
import type { CollectionResource } from "../GameState";
import type { ItemAbility } from "./abilities";

export interface Item {
	category: ItemCategory;
	tier: number;
}

export default interface ItemData {
	key: string;
	textureKey?: string;
	frame?: string | number;
	name: string;
	scale?: number;
	sellValue?: number; // Value in gold
	categoryAlias?: ItemCategory; // Make item act as another category.
	generator?: {
		maxCharges: number;
		rechargeCount?: number;
		rechargeTime?: number; // Default: 0
		depletable?: boolean;
		depleteInSlot?: boolean; // Default: True
		depleteDrop?: Item;
		items: readonly Item[];
		shuffleItems?: boolean;
		unlockedOnly?: boolean; // Only drop unlocked categories
	};
	dispenser?: {
		maxCharges: number;
		rechargeCount?: number;
		rechargeTime?: number; // Default: 0
		depletable?: boolean;
		item: Item;
	};
	collectible?: {
		resource: CollectionResource;
		amount: number;
	};
	ability?: ItemAbility;
}
