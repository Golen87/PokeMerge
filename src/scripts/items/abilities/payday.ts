import type { Item as ItemReference } from "../ItemData";
import type { AbilityBehavior } from ".";

export interface PaydayAbility {
	type: "payday";
	tier: number;
}

/** Drops coins. */
export class PaydayBehavior implements AbilityBehavior {
	readonly title = "Pay Day";

	readonly drops: ItemReference[];

	constructor(definition: PaydayAbility) {
		this.drops = [{ category: "coin", tier: definition.tier }];
	}

	update() {}
	wake() {}
	destroy() {}
}
