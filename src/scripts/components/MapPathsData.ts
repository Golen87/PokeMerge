import {
	DEFAULT_TASK_TITLE,
	type TaskDefinition,
	type TaskItem,
} from "../tasks";

export interface NodeProperties extends TaskDefinition {
	primary?: boolean;
	generatedReward?: boolean;
}

export interface NodeData extends NodeProperties {
	id: number;
	x: number;
	y: number;
}

export interface EdgeData {
	source: number;
	target: number;
}

export interface SaveState {
	nodes: NodeData[];
	edges: EdgeData[];
	requires: EdgeData[];
}

// Minify node data, only include non-default properties
export function normalizeNodeData(
	node: NodeData,
	defaultLocation?: string,
): NodeData {
	const data: NodeData = {
		id: node.id,
		x: node.x,
		y: node.y
	};

	if (node.primary) {
		data.primary = true;
	}
	const title = node.title?.trim();
	if (title && title !== DEFAULT_TASK_TITLE) {
		data.title = title;
	}
	const location = node.location?.trim();
	if (location && location !== defaultLocation) {
		data.location = location;
	}
	if (node.items?.length) {
		data.items = node.items.map(copyItem);
	}
	if (node.reward?.length) {
		data.reward = node.reward.map(copyItem);
		if (node.generatedReward === true) {
			data.generatedReward = true;
		}
	}
	return data;
}

function copyItem(item: TaskItem): TaskItem {
	const data: TaskItem = {
		category: item.category,
		tier: item.tier
	};

	if (item.amount !== undefined && item.amount !== 1) {
		data.amount = item.amount;
	}
	return data;
}

export function updateNodeProperties(node: NodeData, properties: NodeProperties, defaultLocation?: string): NodeData {
	return normalizeNodeData({
		...node,
		...properties,
		// A reward edit becomes authored unless the generator explicitly owns it.
		generatedReward: properties.reward !== undefined ? properties.generatedReward === true
			: properties.generatedReward ?? node.generatedReward,
	}, defaultLocation);
}

export function stringifyPaths(state: SaveState): string {
	return JSON.stringify(state, (key, value) =>
		(key === "tier" || key === "amount") && value === 1 ? undefined : value,
	);
}
