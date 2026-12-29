import type { AbilityBehavior } from ".";
import type { Grid } from "@/scripts/board/Grid";
import type { Item } from "@/scripts/items/Item";

export interface ExampleAbility {
	type: "example";
	parameter: number;
}

/** Minimal example with no gameplay effects. */
export class ExampleBehavior implements AbilityBehavior {
	readonly title = "Example ability";

	constructor(
		private item: Item,
		private grid: Grid,
		private definition: ExampleAbility,
	) {}

	update() {
		// Perform work using this.item, this.grid, and this.definition.parameter.
	}

	wake() {
		// Mark work pending after a relevant change.
	}

	destroy() {
		// Release any listeners, timers, effects, or jobs owned by this ability.
	}
}
