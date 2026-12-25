import type { Item } from "@/scripts/items/ItemData";

/** Determines extra drops from the input category and tier, before upgrading. */
export function getMergeRewards(input: Item): Item[] {
	const rewards: Item[] = [];

	if (input.tier >= 4 && input.category != "experience") {
		rewards.push({ category: "experience", tier: 1 });
	}

	// Add more rewards here

	return rewards;
}
