import type { Grid } from "../Grid";
import type { Item } from "../Item";

import { type AutoMergeAbility, AutoMergeBehavior } from "./autoMerging";
import { type ExampleAbility, ExampleBehavior } from "./example";

export type ItemAbility = AutoMergeAbility | ExampleAbility;

/** Ability object attached to Item, defining its behavior. */
export interface AbilityBehavior {
	update(): void;
	wake(): void;
	destroy(): void;
}

export function createAbilityBehavior(
	item: Item,
	grid: Grid,
	definition: ItemAbility,
): AbilityBehavior {
	switch (definition.type) {
		case "autoMerge":
			return new AutoMergeBehavior(item, grid, definition);
		case "example":
			return new ExampleBehavior(item, grid, definition);
	}
}
