import type { Grid } from "@/scripts/board/Grid";
import type { Item } from "../Item";
import type { Item as ItemReference } from "../ItemData";

import { type AutoMergeAbility, AutoMergeBehavior } from "./autoMerging";
import { type ExampleAbility, ExampleBehavior } from "./example";
import { type MetronomeAbility, MetronomeBehavior } from "./metronome";
import { type ChestAbility, ChestBehavior } from "./chest";

export type ItemAbility =
	| AutoMergeAbility
	| ExampleAbility
	| MetronomeAbility
	| ChestAbility;

/** Ability object attached to Item, defining its behavior. */
export interface AbilityBehavior {
	readonly title: string;

	readonly drops?: ItemReference[];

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
		case "metronome":
			return new MetronomeBehavior();
		case "chest":
			return new ChestBehavior(item);
	}
}
