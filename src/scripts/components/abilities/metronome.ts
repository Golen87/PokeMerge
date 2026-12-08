import { itemData } from "../../items";
import type { ItemCategory } from "../../items";
import type { Item as ItemReference } from "../../items/ItemData";
import type { AbilityBehavior } from ".";
import { pokemonGroups } from "@/scripts/items/pokemons";

export interface MetronomeAbility {
	type: "metronome";
}

/** Supplies random items. */
export class MetronomeBehavior implements AbilityBehavior {
	readonly drops: ItemReference[] = Object.entries(itemData).flatMap(([category, items]) =>
		items.flatMap((item, index) => {
			if (item.generator || item.dispenser || item.ability) { return []; }
			if (category in pokemonGroups) { return []; }

			return [{
				category: category as ItemCategory,
				tier: index + 1,
			}];
		})
	);

	update() {}
	wake() {}
	destroy() {}
}
