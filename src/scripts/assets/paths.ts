import pathData from "./paths.json";
import { normalizeNodeData, type SaveState } from "@/scripts/map/MapPathsData";
import { readTaskItems } from "@/scripts/tasks/taskItems";
import { itemData, type ItemCategory } from "../items";

// JSON imports infer categories as strings. Validate them before using game types.
const paths: SaveState = {
	nodes: pathData.nodes.map((node) =>
		normalizeNodeData({
			...node,
			items: readItems("items" in node ? node.items : undefined, node.id),
			reward: readItems("reward" in node ? node.reward : undefined, node.id, true),
		}),
	),
	edges: pathData.edges,
	requires: pathData.requires,
};

function readItems(items: unknown, nodeId: number, reward = false) {
	if (items === undefined) {
		return;
	}
	if (!Array.isArray(items)) {
		return readTaskItems(items, reward);
	}
	const availableItems = items.filter((item) => {
		const category = item?.category;
		const tier = item?.tier === undefined ? 1 : item.tier;
		if (typeof category !== "string") {
			return true;
		}
		const chain = Object.hasOwn(itemData, category)
			? itemData[category as ItemCategory]
			: undefined;
		const missingTier = Number.isSafeInteger(tier) && tier > 0 && !chain?.[tier - 1];
		if (chain && !missingTier) {
			return true;
		}
		console.warn(
			`Paths: Node ${nodeId} discarded missing task ${reward ? "reward" : "item"} ${category}:${tier}.`,
		);
		return false;
	});
	return readTaskItems(availableItems, reward);
}

export default paths;
