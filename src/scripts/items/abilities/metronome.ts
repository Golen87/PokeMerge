import { itemData } from "..";
import type { ItemCategory } from "..";
import type { Item as ItemReference } from "../ItemData";
import type { AbilityBehavior } from ".";
import { pokemonGroups } from "@/scripts/items/definitions/pokemons";

export interface MetronomeAbility {
	type: "metronome";
}

/** Supplies random items. */
export class MetronomeBehavior implements AbilityBehavior {
	readonly title = "Metronome";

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
