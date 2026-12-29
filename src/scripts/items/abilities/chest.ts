import type { AbilityBehavior } from ".";
import type { ItemCategory } from "@/scripts/items";
import type { Item } from "@/scripts/items/Item";
import type { Item as ItemReference } from "@/scripts/items/ItemData";

export interface ChestAbility {
	type: "chest";
}

const chestFillers: Partial<Record<ItemCategory, ItemReference[]>> = {
	center: [
		{ category: "pokeball", tier: 1 },
		{ category: "pokeball", tier: 2 },
	],
	tree: [
		{ category: "berry", tier: 1 },
		{ category: "berry", tier: 2 },
	],
	ruin: [
		{ category: "fossil", tier: 1 },
		{ category: "fossil", tier: 2 },
	],
	construction: [
		{ category: "tech", tier: 1 },
		{ category: "tech", tier: 2 },
	],
	mart: [
		{ category: "drink", tier: 1 },
		{ category: "drink", tier: 2 },
	],
	boat: [
		{ category: "shell", tier: 1 },
		{ category: "shell", tier: 2 },
	],
};

/** Replaces locked generator parts with common items from owned chains. */
export class ChestBehavior implements AbilityBehavior {
	readonly title = "Chest";

	constructor(private item: Item) {}

	get drops(): ItemReference[] {
		const categories = this.item.scene.getUnlockedItemCategories();
		const parts = this.item.itemData.generator?.items ?? [];
		const fillers = parts.flatMap((part) =>
			categories.has(part.category) ? (chestFillers[part.category] ?? []) : [],
		);

		// Give every generator the same weight, whether it drops a part or a filler.
		return parts.flatMap((part) =>
			categories.has(part.category) ? fillers.map(() => part) : fillers,
		);
	}

	update() {}
	wake() {}
	destroy() {}
}
