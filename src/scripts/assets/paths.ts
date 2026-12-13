import pathData from "./paths.json";
import {
	normalizeNodeData,
	type SaveState,
} from "../components/MapPathsData";
import { readTaskItems } from "../taskItems";

// JSON imports infer categories as strings. Validate them before using game types.
const paths: SaveState = {
	nodes: pathData.nodes.map((node) =>
		normalizeNodeData({
			...node,
			items: readItems("items" in node ? node.items : undefined),
			reward: readItems("reward" in node ? node.reward : undefined, true),
		}),
	),
	edges: pathData.edges,
	requires: pathData.requires,
};

function readItems(items: unknown, reward = false) {
	if (items === undefined) {
		return;
	}
	return readTaskItems(items, reward);
}

export default paths;
