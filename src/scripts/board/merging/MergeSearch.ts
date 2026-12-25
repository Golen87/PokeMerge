import type { Item } from "@/scripts/items/Item";
import type { Slot } from "@/scripts/board/Slot";
import type { Task } from "@/scripts/components/TaskManager";

/** Merge inputs, with the first item moving into the second item's slot. */
export interface MergePair {
	first: Item;
	second: Item;
}

/** Optional source to exclude (the Pokemon performing the auto-merge)
 *  and a live query for controller-owned reservations. */
export interface MergeSearchOptions {
	source?: Item;
	isReserved?: (item: Item) => boolean;
}

/** Current board items, task requirements, selection, and search origin. */
export interface MergeSearchContext extends MergeSearchOptions {
	items: readonly Item[];
	origin: Slot;
	selected?: Item;
	tasks: readonly Pick<Task, "items">[];
}

/** Hint rules, or automatic rules for reserving inputs versus merging now. */
export type MergeSearchPolicy =
	| { mode: "hint" }
	| { mode: "auto"; maxTier: number; purpose: "reserve" | "merge" };

function canUseItem(
	item: Item,
	context: MergeSearchContext,
	policy: MergeSearchPolicy,
): boolean {
	if (
		item == context.source ||
		!item.scene ||
		!context.items.includes(item) ||
		item.sightBlocked ||
		item.isFinal ||
		item.hold ||
		context.isReserved?.(item)
	) {
		return false;
	}
	// Jobs may reserve travelling items, but hints and immediate merges wait.
	if (
		item.spawnBlocked &&
		(policy.mode == "hint" || policy.purpose != "reserve")
	) {
		return false;
	}
	return (
		policy.mode == "hint" ||
		(!item.blocked &&
			!item.drag &&
			item != context.selected &&
			item.tier <= policy.maxTier &&
			item.canAutoMerge)
	);
}

/** Revalidates a pair against the current context and policy without changing it. */
export function canMergePair(
	first: Item,
	second: Item,
	context: MergeSearchContext,
	policy: MergeSearchPolicy,
): boolean {
	if (
		first == second ||
		!canUseItem(first, context, policy) ||
		!canUseItem(second, context, policy) ||
		!first.canMerge(second)
	) {
		return false;
	}
	if (first.blocked && second.blocked) {
		return false;
	}

	// Keep the total requirement across active tasks, including repeated entries.
	const required = context.tasks.reduce(
		(total, task) =>
			total +
			task.items.reduce(
				(amount, item) =>
					amount +
					(item.category == first.category && item.tier == first.tier
						? (item.amount ?? 1)
						: 0),
				0,
			),
		0,
	);
	// Reserved inputs are already committed to another job. Held, selected, and
	// spawning items still count toward task stock, just as they do for task checks.
	const available = context.items.filter(
		(item) =>
			!!item.scene &&
			!item.blocked &&
			item.category == first.category &&
			item.tier == first.tier &&
			!context.isReserved?.(item),
	).length;

	// Allow grass merge hints. Otherwise, consumed is always 2 items.
	const consumed = Number(!first.blocked) + Number(!second.blocked);

	return available >= required + consumed;
}

/** Finds the highest-priority eligible pair, or undefined when none exists. */
export function findMergePair(
	context: MergeSearchContext,
	policy: MergeSearchPolicy,
): MergePair | undefined {
	const candidates = context.items.filter((item) =>
		canUseItem(item, context, policy),
	);
	const priority = (item: Item) => item.itemData.collectible ? 0 : 1;
	const distance = (item: Item) =>
		item.slot.distanceTo(context.origin);

	// Hints favor freeing grass. Both policies then prefer collectibles, lower tiers,
	// and proximity to the origin. Shuffle first to break otherwise equal ties.
	Phaser.Math.RND.shuffle(candidates);
	candidates.sort(
		(first, second) =>
			(policy.mode == "hint"
				? Number(second.blocked) - Number(first.blocked)
				: 0) ||
			priority(first) - priority(second) ||
			first.tier - second.tier ||
			distance(first) - distance(second),
	);
	for (let i = 0; i < candidates.length; i++) {
		const first = candidates[i];
		for (let j = i + 1; j < candidates.length; j++) {
			const second = candidates[j];
			if (canMergePair(first, second, context, policy)) {
				// Grass hints point from the movable item into the blocked item.
				return first.blocked
					? { first: second, second: first }
					: { first, second };
			}
		}
	}
}
