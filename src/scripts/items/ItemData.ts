import type { ItemCategory } from "../items";
import type { CollectionResource } from "../GameState";
import type { ItemAbility } from "../components/abilities";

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
	categoryAlias?: ItemCategory; // Make item act as another category.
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
		depletable?: boolean;
		item: Item;
	};
	collectible?: {
		resource: CollectionResource;
		amount: number;
	};
	ability?: ItemAbility;
}
