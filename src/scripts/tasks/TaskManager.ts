import { itemData, type ItemCategory } from "@/scripts/items";
import { GameScene } from "@/scripts/scenes/GameScene";
import { gameState } from "@/scripts/GameState";
import type { EdgeData, NodeData, SaveState } from "@/scripts/map/MapPathsData";
import { DEFAULT_TASK_TITLE, type Task, type TaskId, type TaskItem } from "@/scripts/tasks";
import { validateTaskItems } from "@/scripts/tasks/taskItems";
import { MapTerrain } from "@/scripts/map/MapTerrain";

export type { Task, TaskId, TaskItem, TaskReward, TaskCheckResult } from "@/scripts/tasks";

export interface MapVisibility {
	nodes: ReadonlySet<number>;
	edges: ReadonlyMap<number, ReadonlySet<number>>;
}

export interface TaskCompletionResult {
	completedNodeId: number;
	unlockedNodeIds: number[];
	unlockedEdges: EdgeData[];
}

// Temporary default rewards. Map nodes can override the generated items and rewards independently.
export function generateRandomTask(id: TaskId): Task {
	const categories: ItemCategory[] = [
		"pokeball", "pokeball", "potion",
		"pokeball", "pokeball", "potion",
		"fossil", "fossil", "stone",
		"fossil", "fossil", "stone",
		"tech", "tech", "metal",
		"berry", "berry", "edible", "edible", "herb",
		"shell", "shell", "drink", "drink", "pearl"
	];
	const tiers = [3, 3, 4, 4, 5, 5, 6, 7];
	const choices = categories.flatMap((category) =>
		tiers.filter((tier) => tier <= itemData[category].length).map((tier) => ({ category, tier })),
	);
	const amount = Phaser.Math.RND.pick([1, 1, 1, 2, 2, 3]);

	const items: TaskItem[] = [];
	for (let i = 0; i < amount; i++) {
		items.push(
			...choices.splice(Math.floor(Math.random() * choices.length), 1),
		);
	}
	return {
		id,
		title: DEFAULT_TASK_TITLE,
		location: "Somewhere",
		items,
		reward: [{ category: "coinChest", tier: 1 }],
	};
}

export class TaskManager extends Phaser.GameObjects.Container {
	public scene: GameScene;

	private currentTasks: TaskId[] = [];
	private completedTasks: Set<string>;
	private tasks = new Map<TaskId, Task>();
	private generatedTasks = new Map<number, Task>();
	private nodes = new Map<number, NodeData & { location: string }>();
	private children = new Map<number, number[]>();
	private requirements = new Map<number, number[]>();
	private rootId?: number;
	private activeNodes = new Set<number>();
	private visibleNodes = new Set<number>();
	private visibleEdges = new Map<number, Set<number>>();

	constructor(scene: GameScene, initialPaths: SaveState) {
		super(scene, 0, 0);
		this.scene = scene;
		scene.add.existing(this);

		this.completedTasks = new Set(gameState.completedTasks);
		this.setMapPaths(initialPaths);

		gameState.on("completedTasksChanged", this.restoreTasks, this);
		this.once(Phaser.GameObjects.Events.DESTROY, () => {
			gameState.off("completedTasksChanged", this.restoreTasks, this);
		});
	}

	getCurrentTasks(): Task[] {
		return this.currentTasks.map((taskId) => this.getTask(taskId)!);
	}

	getTask(taskId: TaskId): Task | undefined {
		return this.tasks.get(taskId);
	}

	getNodeTask(nodeId: number): Task | undefined {
		const node = this.nodes.get(nodeId);
		if (!node?.primary) {
			return;
		}
		let task = this.tasks.get(nodeId);
		if (!task) {
			let generated = this.generatedTasks.get(nodeId);
			if (!generated) {
				generated = generateRandomTask(nodeId);
				this.generatedTasks.set(nodeId, generated);
			}
			task = {
				...generated,
				id: nodeId,
				title: node.title || DEFAULT_TASK_TITLE,
				location: node.location,
				requires: this.requirements.get(nodeId),
				items: node.items?.length ? node.items : generated.items,
				reward: node.reward?.length ? node.reward : generated.reward,
			};
			this.tasks.set(nodeId, task);
		}
		return task;
	}

	getTaskNode(taskId: TaskId): NodeData | undefined {
		return this.isNodeTaskActive(taskId) ? this.nodes.get(taskId) : undefined;
	}

	setMapPaths(state: SaveState) {
		this.rootId = state.nodes[0]?.id;
		this.nodes = new Map(
			state.nodes.map((node) => [
				node.id,
				{
					...node,
					location: node.location || MapTerrain.getAreaName(node.x, node.y) || "",
				},
			]),
		);
		this.tasks.clear();
		for (const nodeId of this.generatedTasks.keys()) {
			if (!this.nodes.has(nodeId)) { this.generatedTasks.delete(nodeId); }
		}
		for (const node of this.nodes.values()) {
			if (!node.primary) { continue; }
			validateTaskItems(node.items ?? []);
			validateTaskItems(node.reward ?? [], true);
		}
		this.children.clear();
		for (const { source, target } of state.edges) {
			if (!this.nodes.has(source) || !this.nodes.has(target)) {
				continue;
			}
			const children = this.children.get(source) ?? [];
			children.push(target);
			this.children.set(source, children);
		}
		this.requirements.clear();
		for (const { source, target } of state.requires) {
			if (!this.nodes.has(source) || !this.nodes.has(target)) {
				continue;
			}
			const requirements = this.requirements.get(target) ?? [];
			requirements.push(source);
			this.requirements.set(target, requirements);
		}
		this.rebuildCurrentTasks();
		this.emit("newTask");
	}

	getMapVisibility(): MapVisibility {
		return {
			nodes: new Set(this.visibleNodes),
			edges: new Map([...this.visibleEdges].map(([source, targets]) => [source, new Set(targets)])),
		};
	}

	isNodeTaskActive(nodeId: number): boolean {
		return this.activeNodes.has(nodeId);
	}

	// Look for the longest continued branch and treat that as main path at junctions
	getMainPathDestination(nodeIds: readonly number[]): number | undefined {
		const pathLengths = new Map<number, number>();
		const getPathLength = (nodeId: number): number => {
			const cached = pathLengths.get(nodeId);
			if (cached !== undefined) { return cached; }

			// Mark before descending so malformed paths cannot recurse forever
			pathLengths.set(nodeId, 0);
			let longestChild = 0;
			for (const childId of this.children.get(nodeId) ?? []) {
				longestChild = Math.max(longestChild, getPathLength(childId));
			}
			const unfinishedTask = this.nodes.get(nodeId)?.primary && !this.completedTasks.has(String(nodeId));
			const length = longestChild + (unfinishedTask ? 1 : 0);
			pathLengths.set(nodeId, length);
			return length;
		};

		let destination: number | undefined;
		let longestPath = -1;
		for (const nodeId of nodeIds) {
			if (!this.isNodeTaskActive(nodeId)) { continue; }
			const length = getPathLength(nodeId);
			if (length > longestPath) {
				destination = nodeId;
				longestPath = length;
			}
		}
		return destination;
	}

	completeTask(taskId: TaskId): TaskCompletionResult | undefined {
		const completedId = String(taskId);
		if (
			!this.currentTasks.includes(taskId) ||
			this.completedTasks.has(completedId)
		) {
			return;
		}

		const previous = this.getMapVisibility();
		this.completedTasks.add(completedId);
		gameState.setCompletedTasks([...this.completedTasks]);

		// gameState.setCompletedTasks triggers rebuildCurrentTasks
		const unlockedNodeIds = [...this.visibleNodes].filter((nodeId) => !previous.nodes.has(nodeId));
		const unlockedEdges: EdgeData[] = [];
		for (const [source, targets] of this.visibleEdges) {
			for (const target of targets) {
				if (!previous.edges.get(source)?.has(target)) {
					unlockedEdges.push({ source, target });
				}
			}
		}

		return { completedNodeId: taskId, unlockedNodeIds, unlockedEdges };
	}

	private restoreTasks() {
		// Preserve retired IDs, including tasks identified by their node ID.
		this.completedTasks = new Set(gameState.completedTasks);
		this.rebuildCurrentTasks();
		this.emit("newTask");
	}

	private rebuildCurrentTasks() {
		const available = new Set<TaskId>();
		const visited = new Set<number>();
		this.activeNodes.clear();
		this.visibleNodes.clear();
		this.visibleEdges.clear();

		// Stop at the next primary tasks. Rebuilding also retries blocked branches
		// after any completion, without walking the still-unexplored map beyond them.
		const visit = (nodeId: number): boolean => {
			if (visited.has(nodeId)) {
				return this.visibleNodes.has(nodeId);
			}
			const node = this.nodes.get(nodeId);
			if (!node) {
				return false;
			}
			visited.add(nodeId);

			if (node.primary === true) {
				const completed = this.completedTasks.has(String(nodeId));
				if (!completed && this.requirements.get(nodeId)?.some((requiredId) => !this.completedTasks.has(String(requiredId)))) {
					return false;
				}
				this.visibleNodes.add(nodeId);
				if (!completed) {
					const task = this.getNodeTask(nodeId)!;
					available.add(task.id);
					this.activeNodes.add(nodeId);
					return true;
				}
			}

			for (const childId of this.children.get(nodeId) ?? []) {
				if (!visit(childId)) {
					continue;
				}
				// Reveal connectors only when they lead to an available/completed task.
				this.visibleNodes.add(nodeId);
				const targets = this.visibleEdges.get(nodeId) ?? new Set<number>();
				targets.add(childId);
				this.visibleEdges.set(nodeId, targets);
			}
			return this.visibleNodes.has(nodeId);
		};

		if (this.rootId !== undefined) {
			visit(this.rootId);
		}
		this.currentTasks = [...available];
	}
}
