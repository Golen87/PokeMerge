import { GameScene } from "../scenes/GameScene";
import { gameState } from "../GameState";
import { COLOR, MAP_EDIT_MODE, MAP_PATHS_SAVE_URL, MAP_PATH_REVEAL_SPEED } from "../constants";
import { MapTaskBubble } from "./MapTaskBubble";
import { Button } from "@/scripts/ui/elements/Button";
import type { MapEditorPanel } from "./MapEditorPanel";
import type { Task, TaskCheckResult, TaskId } from "../tasks";
import type { MapVisibility, TaskCompletionResult } from "./TaskManager";
import { MapTerrain } from "./MapTerrain";
import { normalizeNodeData, updateNodeProperties, stringifyPaths, type NodeData, type NodeProperties, type SaveState, type EdgeData } from "./MapPathsData";

export type { NodeData, NodeProperties, SaveState, EdgeData } from "./MapPathsData";

const DEBUG = import.meta.env.DEV && MAP_EDIT_MODE;
const PATH_WIDTH = 0.16; // In tiles
const NODE_HIT_AREA_SCALE = 1.25;
const PRIMARY_NODE_HIT_AREA_SCALE = 1.75;
const SMALL_NODE_SCALE = 0.5;

class PathNode extends Button {
	public id: number;

	public worldX: number;
	public worldY: number;
	private prevWorldX: number;
	private prevWorldY: number;
	private startWorldX: number;
	private startWorldY: number;

	public selected: boolean = false;
	public degree: number = 0; // Number of connected edges
	public properties: NodeProperties;
	public revealed = false;
	public completed = false;
	private hidden = false;
	private background: Phaser.GameObjects.Image;
	private icon: Phaser.GameObjects.Image;
	private readonly hitArea = new Phaser.Geom.Circle();
	private animatedScale?: number;
	private scaleTween?: Phaser.Tweens.Tween;

	// transform params used to map between world and screen during drag
	private cameraLeft = 0;
	private cameraTop = 0;
	private cameraTileSize = 16;

	// For distinguishing between click and drag
	private dragStartX = 0;
	private dragStartY = 0;
	private isDragging = false;
	private dragAllowed = false;

	constructor(
		scene: GameScene,
		data: NodeData,
		private readonly canEdit: () => boolean,
		private readonly canOpenTask: () => boolean
	) {
		// Create at (0,0) initially; MapPaths will position it each frame
		super(scene, 0, 0);
		const { id, x, y, ...properties } = normalizeNodeData(data);
		this.id = id;
		this.worldX = x;
		this.worldY = y;
		this.properties = properties;

		this.background = scene.add.image(0, 0, "circle");
		this.icon = scene.add.image(0, 0, "blank");
		this.add([this.background, this.icon]);

		this.makeInteractive(this, {
			hitArea: this.hitArea,
			hitAreaCallback: (hitArea: Phaser.Geom.Circle, x: number, y: number) =>
				Phaser.Geom.Circle.Contains(hitArea, x, y) && (this.canEdit() || this.canOpenTask()),
		});

		// Track drag start position
		this.on("dragstart", (pointer: Phaser.Input.Pointer) => {
			this.dragAllowed = canEdit();
			if (!this.dragAllowed) return;
			if ((pointer.event as MouseEvent).shiftKey) {
				this.dragAllowed = false;
				this.emit("toggleRequirement");
				return;
			}

			this.isDragging = false;
			this.dragStartX = pointer.x;
			this.dragStartY = pointer.y;
			this.prevWorldX = this.worldX;
			this.prevWorldY = this.worldY;
			this.startWorldX = this.worldX;
			this.startWorldY = this.worldY;
		});

		// When dragged, update position and check if we've moved enough to consider it a drag
		this.on("drag",
			(pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
				if (!this.dragAllowed || !canEdit()) return;
				const distance = Phaser.Math.Distance.Between(
					pointer.x,
					pointer.y,
					this.dragStartX,
					this.dragStartY
				);
				if (!this.isDragging && distance >= 8) {
					this.isDragging = true;
					this.emit("select");
				}
				if (!this.isDragging) return;

				if (!this.cameraTileSize) return;
				const tileSize = this.cameraTileSize;

				// Convert screen coords to world coords
				const rawX = dragX / tileSize + this.cameraLeft - 0.5;
				const rawY = dragY / tileSize + this.cameraTop - 0.5;

				// Snap to nearest .5 or whole number
				this.worldX = Math.round(rawX * 2) / 2;
				this.worldY = Math.round(rawY * 2) / 2;

				// Update screen position to reflect snapped coords
				const screenX =
					(this.worldX + 0.5) * tileSize - this.cameraLeft * tileSize;
				const screenY =
					(this.worldY + 0.5) * tileSize - this.cameraTop * tileSize;
				this.setPosition(screenX, screenY);

				// Emit an event so parent containers can react if needed
				if (this.prevWorldX != this.worldX || this.prevWorldY != this.worldY) {
					this.emit("moved", this);
				}

				this.prevWorldX = this.worldX;
				this.prevWorldY = this.worldY;
			}
		);

		// Handle pointerup - if we never entered drag mode, it's a click
		this.on("dragend", () => {
			if (!this.dragAllowed) return;
			if (this.worldX != this.startWorldX || this.worldY != this.startWorldY) {
				this.emit("save");
			} else if (canEdit()) {
				if (!this.isDragging && this.selected) {
					this.emit("toggle");
				} else {
					this.emit("select");
				}
			}
			this.isDragging = false;
			this.dragAllowed = false;
		});
	}

	override update(time: number, delta: number) {
		this.setScale(1.0 - 0.1 * this.holdSmooth);
	}

	// Update transform parameters and reposition the image according to world coords
	public updateTransform(left: number, top: number, tileSize: number) {
		this.cameraLeft = left;
		this.cameraTop = top;
		this.cameraTileSize = tileSize;

		const screenX = (this.worldX + 0.5) * tileSize - left * tileSize;
		const screenY = (this.worldY + 0.5) * tileSize - top * tileSize;
		this.setPosition(screenX, screenY);

		this.setTileSize(tileSize);
	}

	public setSelected(selected: boolean) {
		this.selected = selected;
		const highlight = selected && this.canEdit();
		this.background.setTint(highlight ? 0xffff00 : 0xffffff);
		// this.background.setTint(COLOR.SUCCESS);
	}

	// TODO: Implement later
	public setHidden(hidden = true) {
		this.hidden = hidden;
		this.setTileSize(this.cameraTileSize);
	}

	get primary() {
		return this.properties.primary === true;
	}

	set primary(primary: boolean) {
		this.properties.primary = primary || undefined;
	}

	public serialize(): NodeData {
		return normalizeNodeData({
			id: this.id,
			x: this.worldX,
			y: this.worldY,
			...this.properties,
		}, MapTerrain.getAreaName(this.worldX, this.worldY));
	}

	public setTileSize(size: number) {
		const nodeSize = size * this.getNodeScale();
		const hitAreaScale = this.primary ? PRIMARY_NODE_HIT_AREA_SCALE : NODE_HIT_AREA_SCALE;
		this.setSize(nodeSize, nodeSize);
		this.hitArea.setTo(nodeSize / 2, nodeSize / 2, size * hitAreaScale / 2);

		this.updateAppearance(size * (this.animatedScale ?? this.getNodeScale()));
	}

	public animateAppear() {
		this.clearScaleTween();
		this.animatedScale = 0;
		this.setTileSize(this.cameraTileSize);
		this.scaleTween = this.scene.tweens.add({
			targets: this,
			animatedScale: this.getNodeScale(),
			duration: 400,
			ease: "Back.Out",
			onUpdate: () => this.setTileSize(this.cameraTileSize),
			onComplete: () => {
				this.scaleTween = undefined;
				this.animatedScale = undefined;
				this.setTileSize(this.cameraTileSize);
			},
		});
	}

	public clearScaleTween() {
		this.scaleTween?.remove();
		this.scaleTween = undefined;
		this.animatedScale = undefined;
	}

	private getNodeScale() {
		if (this.primary) {
			return this.completed ? SMALL_NODE_SCALE : 1.25;
		}
		return this.degree > 2 ? 0.35 : 0.75;
	}

	private updateAppearance(nodeSize: number) {
		const editing = this.canEdit();
		const junction = this.degree > 2;
		const completed = this.primary && this.completed;
		const hidden = this.primary && this.hidden && !completed;
		const showIcon = this.primary && !completed;

		this.background.setTexture("circle");
		this.background.setDisplaySize(nodeSize, nodeSize);
		this.background.setVisible(!hidden);
		this.background.setAlpha(showIcon ? 0.75 : 1.0);

		this.icon.setScale(1.5 * nodeSize / this.icon.width);
		this.icon.setVisible(showIcon);
		this.icon.setAlpha(hidden ? 0.5 : 1.0);

		this.setAlpha(this.primary || junction ? 1.0 : 0.5);
		this.setVisible(editing || (this.revealed && (this.primary || junction)));
		this.setSelected(this.selected);

		if (this.input && this.input.draggable !== editing) {
			this.scene.input.setDraggable(this, editing);
		}
	}

	destroy(fromScene?: boolean) {
		if (!this.scene) { return; }
		this.clearScaleTween();
		super.destroy(fromScene);
	}
}

// A curve between two nodes
export interface MapPathSection extends EdgeData {
	readonly points: readonly Phaser.Math.Vector2[];
	// Distances start at zero within the section; startDistance is along its chain.
	readonly distances: readonly number[];
	readonly startDistance: number;
	readonly length: number;
}

// A chain of curves between 2 primary nodes/tasks
interface MapPathChain {
	readonly nodeIds: readonly number[];
	readonly sections: readonly MapPathSection[];
	readonly length: number;
	readonly bounds: Phaser.Geom.Rectangle;
}

interface PathRevealState {
	distance: number;
	length: number;
	sections: { section: MapPathSection; startDistance: number }[];
	nodeDistances: Map<number, number>;
	tween?: Phaser.Tweens.Tween;
}

export class MapPaths extends Phaser.GameObjects.Container {
	public scene: GameScene;

	// nodes are PathNode game objects
	private nodes: PathNode[] = [];
	private edges: EdgeData[] = [];
	private requires: EdgeData[] = [];

	// Last camera/tile info used to map between screen and world coords during drag
	private cameraLeft = 0;
	private cameraTop = 0;
	private cameraTileSize = 16;

	// Curve graphics element for smooth spline rendering
	private graphics: Phaser.GameObjects.Graphics;
	private chains: MapPathChain[] = [];
	private taskBubbleLayer: Phaser.GameObjects.Container;
	private taskBubbles: MapTaskBubble[] = [];
	private tasks = new Map<TaskId, Task>();
	private visibility = { nodes: new Set<number>(), edges: new Map<number, Set<number>>() };
	private taskResults: ReadonlyMap<TaskId, TaskCheckResult> = new Map();

	private revealedDistances = new Map<string, number>();
	private pathReveal?: PathRevealState;

	// Keep undo snapshots independent of the imported JSON and live edges.
	private history: SaveState[] = [];
	private static readonly MAX_SAVE_STATES = 30;
	private lastState: SaveState;
	private savedState: string;
	private navigationEnabled = false;
	private editingActive = false;
	private editor?: MapEditorPanel;
	private editorDisposed = false;

	constructor(scene: GameScene, initialPaths: SaveState) {
		super(scene, 0, 0);
		this.scene = scene;

		this.graphics = scene.add.graphics();
		this.add(this.graphics);

		this.taskBubbleLayer = scene.add.container();
		this.add(this.taskBubbleLayer);

		this.loadState(initialPaths);
		this.savedState = stringifyPaths(this.lastState);

		if (import.meta.env.DEV && MAP_EDIT_MODE) {
			// Keep the panel, Vue, and its CSS outside the production import graph.
			void import("./MapEditorPanel").then(({ MapEditorPanel }) => {
				if (this.editorDisposed) { return; }
				this.editor = new MapEditorPanel(
					() => this.saveToRepo(),
					(id, properties) => this.updateSelectedNodeProperties(id, properties),
					() => this.updateEditor(),
					() => this.onUndo()
				);
				this.updateDirtyStatus();
				this.updateSelectedNode();
				this.updateEditor();
			}).catch((error) => {
				if (!this.editorDisposed) { console.error("Could not load the map editor:", error); }
			});

			const keyboard = scene.input.keyboard;
			keyboard?.on("keydown", this.onEditorKeyDown, this);
			keyboard?.on("keyup", this.onEditorKeyUp, this);
			scene.events.on(Phaser.Scenes.Events.POST_UPDATE, this.updateEditor, this);
		}
	}

	get isEditing() {
		return this.isEditorAvailable && this.editor?.isExpanded === true;
	}

	private get isEditorAvailable() {
		return DEBUG
			&& !this.editorDisposed
			&& this.canInteract;
	}

	private get canInteract() {
		return this.navigationEnabled
			&& this.scene.input.enabled
			&& !this.scene.anyModalOpen
			&& !this.scene.isMapCutsceneActive
			&& !this.pathReveal;
	}

	setNavigationEnabled(enabled: boolean) {
		this.navigationEnabled = enabled;
		this.updateEditor();
	}

	private updateEditor() {
		if (this.editorDisposed) { return; }
		this.editor?.setVisible(this.isEditorAvailable);
		const editing = this.isEditing;
		if (editing === this.editingActive) { return; }
		this.editingActive = editing;
		this.draw();
	}

	private canHandleKeyboard(event: KeyboardEvent) {
		return this.isEditing && !(event.target instanceof HTMLElement &&
			event.target.closest("input, textarea, select, button, summary, [contenteditable]"));
	}

	private onEditorKeyDown(event: KeyboardEvent) {
		if (!this.canHandleKeyboard(event)) return;
		if (event.code === "Space" || event.code === "Delete") {
			event.preventDefault();
		} else if (event.code === "Escape") {
			this.clearSelection();
		} else if ((event.ctrlKey || event.metaKey) && event.code === "KeyZ" && !event.shiftKey) {
			event.preventDefault();
			if (!event.repeat) { this.onUndo(); }
		} else if ((event.ctrlKey || event.metaKey) && event.code === "KeyS") {
			event.preventDefault();
			if (!event.repeat) { void this.editor?.save(); }
		}
	}

	private onEditorKeyUp(event: KeyboardEvent) {
		if (!this.canHandleKeyboard(event)) return;
		if (event.code === "Delete") {
			this.onRemoveNode();
		} else if (event.code === "Space") {
			if (event.ctrlKey) {
				this.onSplitEdge();
			} else {
				this.onToggleNodePrimary();
			}
		}
	}

	clearSelection() {
		this.selectNode();
	}

	private selectNode(selected?: PathNode) {
		this.nodes.forEach((node) => node.setSelected(node === selected));
		this.updateSelectedNode();
	}

	private updateSelectedNode() {
		const selected = this.nodes.find((node) => node.selected);
		this.editor?.setSelectedNode(selected?.serialize());
	}

	private updateSelectedNodeProperties(id: number, properties: NodeProperties) {
		if (!this.isEditing) return false;
		const selected = this.nodes.find((node) => node.selected && node.id === id);
		if (!selected) return false;

		const previous = selected.serialize();
		const updated = updateNodeProperties(previous, {
			...properties,
			primary: selected === this.nodes[0] || (properties.primary ?? selected.primary),
		}, MapTerrain.getAreaName(selected.worldX, selected.worldY));
		if (JSON.stringify(previous) === JSON.stringify(updated)) {
			this.updateSelectedNode();
			return true;
		}

		const { id: nodeId, x, y, ...updatedProperties } = updated;
		selected.properties = updatedProperties;
		if (previous.primary !== updated.primary) {
			selected.setTileSize(this.cameraTileSize);
			this.rebuildChains();
		}
		this.recordState();
		return true;
	}

	private addNode(data: NodeData) {
		const node = new PathNode(this.scene, data, () => this.isEditing, () => this.canOpenTask(node));
		node.on("moved", this.onNodeMoved, this);
		node.on("save", this.recordState, this);
		node.on("select", () => this.selectNode(node));
		node.on("toggle", this.onToggleNodePrimary, this);
		node.on("toggleRequirement", () => this.onToggleRequirement(node));
		node.on("click", () => {
			if (this.canOpenTask(node)) {
				this.emit("showTask", node.id);
			}
		});
		this.add(node);
		this.bringToTop(this.taskBubbleLayer);
		this.nodes.push(node);
		return node;
	}

	private onNodeMoved(node: PathNode) {
		this.chains = this.chains.map((chain) =>
			chain.nodeIds.includes(node.id) ? this.createChain(chain.nodeIds) : chain,
		);
		this.draw();
	}

	private createChain(nodeIds: readonly number[]): MapPathChain {
		const SAMPLE_SPACING = 0.25; // Measured in tiles, length of each subdivision
		const SUBDIVISIONS = 8; // How many sample points along each section to estimate length

		const nodes = nodeIds.map(
			(id) => this.nodes.find((node) => node.id === id)!,
		);
		const curve = new Phaser.Curves.Spline(
			nodes.map(
				(node) => new Phaser.Math.Vector2(node.worldX + 0.5, node.worldY + 0.5),
			),
		);
		const sectionCount = nodes.length - 1;
		const sections: MapPathSection[] = [];
		let totalLength = 0;

		for (let index = 0; index < sectionCount; index++) {
			// Measure length of each pair of nodes and save it as sections
			let previous = curve.getPoint(index / sectionCount);
			let estimatedLength = 0;
			for (let step = 1; step <= SUBDIVISIONS; step++) {
				const point = curve.getPoint(
					(index + step / SUBDIVISIONS) / sectionCount,
				);
				estimatedLength += previous.distance(point);
				previous = point;
			}

			// Split long lines into a point list, min 0.25 tiles apart
			const subdivisions = Math.max(
				SUBDIVISIONS,
				Math.ceil(estimatedLength / SAMPLE_SPACING),
			);
			const points = [curve.points[index].clone()];
			const distances = [0];
			let length = 0;
			for (let step = 1; step <= subdivisions; step++) {
				// Use the original spline across sections to preserve tangents
				const point =
					step === subdivisions
						? curve.points[index + 1].clone()
						: curve.getPoint((index + step / subdivisions) / sectionCount);
				length += points[step - 1].distance(point);
				points.push(point);
				distances.push(length);
			}

			sections.push({
				source: nodes[index].id,
				target: nodes[index + 1].id,
				points,
				distances,
				startDistance: totalLength,
				length,
			});
			totalLength += length;
		}

		return {
			nodeIds: nodes.map((node) => node.id),
			sections,
			length: totalLength,
			bounds: Phaser.Geom.Rectangle.FromPoints(
				sections.flatMap((section) => section.points),
			),
		};
	}

	private rebuildChains() {
		const connections = new Map<number, number>();
		for (const edge of this.edges) {
			connections.set(edge.source, (connections.get(edge.source) ?? 0) + 1);
			connections.set(edge.target, (connections.get(edge.target) ?? 0) + 1);
		}
		for (const node of this.nodes) {
			node.degree = connections.get(node.id) ?? 0;
			node.setTileSize(this.cameraTileSize);
		}

		this.chains = [];
		const visited = new Set<number>();
		if (this.nodes.length > 0) {
			this.buildChainsFromNode(this.nodes[0].id, visited);
		}

		this.drawEdges();
	}

	private buildChainsFromNode(nodeId: number, visited: Set<number>) {
		// Get all child edges from this node
		const childEdges = this.edges.filter((e) => e.source === nodeId);

		for (const edge of childEdges) {
			const chain = this.traceChain(nodeId, edge.target, visited);
			if (chain.length > 1) {
				this.chains.push(this.createChain(chain));

				// After tracing a chain, continue building from the endpoint if it's a branching node
				const endpoint = chain[chain.length - 1];
				const endpointNode = this.nodes.find((n) => n.id === endpoint);
				if (endpointNode) {
					const outgoingEdges = this.edges.filter((e) => e.source === endpoint);
					if (
						(endpointNode.primary && outgoingEdges.length > 0) ||
						outgoingEdges.length > 1
					) {
						// Primary node with children, or branching node - recursively build chains from it
						this.buildChainsFromNode(endpoint, visited);
					}
				}
			}
		}
	}

	private traceChain(
		start: number,
		current: number,
		visited: Set<number>
	): number[] {
		const chain: number[] = [start];
		let currentNode = current;

		while (true) {
			chain.push(currentNode);
			const node = this.nodes.find((n) => n.id === currentNode);

			if (!node) break;

			// Check if current node is a stopping point (primary or has multiple outgoing edges)
			const outgoingEdges = this.edges.filter((e) => e.source === currentNode);
			const isStoppingPoint = node.primary || outgoingEdges.length !== 1;

			if (isStoppingPoint) {
				visited.add(currentNode);
				break;
			}

			// Find the single child edge and continue
			if (outgoingEdges.length === 0) {
				visited.add(currentNode);
				break;
			}

			currentNode = outgoingEdges[0].target;

			// Prevent infinite loops
			if (visited.has(currentNode)) {
				break;
			}
		}

		return chain;
	}

	getPathSection(source: number, target: number): MapPathSection | undefined {
		for (const chain of this.chains) {
			const section = chain.sections.find((section) => section.source === source && section.target === target);
			if (section) {
				return section;
			}
		}
	}

	// Distance is measured in tiles
	getPathPosition(source: number, target: number, distance: number): Phaser.Math.Vector2 | undefined {
		const section = this.getPathSection(source, target);
		return section ? this.getSectionPosition(section, distance) : undefined;
	}

	private getSectionPosition(section: MapPathSection, distance: number): Phaser.Math.Vector2 {
		if (distance <= 0) {
			return section.points[0].clone();
		}
		if (distance >= section.length) {
			return section.points[section.points.length - 1].clone();
		}

		for (let index = 1; index < section.points.length; index++) {
			if (section.distances[index] <= distance) { continue; }

			const start = section.points[index - 1];
			const end = section.points[index];
			const progress = (distance - section.distances[index - 1]) /
				(section.distances[index] - section.distances[index - 1]);
			return new Phaser.Math.Vector2(
				Phaser.Math.Linear(start.x, end.x, progress),
				Phaser.Math.Linear(start.y, end.y, progress),
			);
		}

		return section.points[section.points.length - 1].clone();
	}

	updateCamera(cameraX: number, cameraY: number, tileSize: number) {
		this.cameraLeft = cameraX - this.scene.CX / tileSize;
		this.cameraTop = cameraY - this.scene.CY / tileSize;
		this.cameraTileSize = tileSize;

		this.draw();
	}

	draw() {
		// Update each node's screen position from its world coords
		const completedTasks = new Set(gameState.completedTasks);
		for (const node of this.nodes) {
			node.revealed = this.visibility.nodes.has(node.id);
			// The cutscene applies completion visuals at its reward cue.
			if (!this.scene.isMapCutsceneActive) {
				node.completed = completedTasks.has(String(node.id));
			}
			node.updateTransform(
				this.cameraLeft,
				this.cameraTop,
				this.cameraTileSize
			);
		}

		this.drawEdges();
		this.drawTaskBubbles();														
	}

	update(time: number, delta: number) {
		for (const node of this.nodes) {
			node.update(time, delta);
		}
	}

	updateTasks(tasks: Task[], visibility: MapVisibility) {
		this.tasks = new Map(tasks.map((task) => [task.id, task]));
		this.taskResults = new Map();
		if (!this.scene.isMapCutsceneActive) {
			this.setVisibility(visibility);
		}
		this.draw();
	}

	completeNode(nodeId: number) {
		const node = this.nodes.find((node) => node.id === nodeId);
		if (node && !node.completed) {
			node.completed = true;
			node.animateAppear();
			this.draw();
		}
	}

	getNodePosition(nodeId: number): Phaser.Math.Vector2 | undefined {
		const node = this.nodes.find((node) => node.id === nodeId);
		if (node?.visible) {
			return new Phaser.Math.Vector2(
				node.worldX + 0.5,
				node.worldY + 0.5
			);
		}
	}

	revealPaths(result: TaskCompletionResult) {
		const reveal = this.createPathReveal(result);
		this.pathReveal = reveal;
		this.updateEditor();
		if (reveal.length === 0) {
			this.finishPathReveal(reveal);
			return;
		}

		this.updatePathReveal(reveal);
		reveal.tween = this.scene.tweens.add({
			targets: reveal,
			distance: reveal.length,
			duration: reveal.length / MAP_PATH_REVEAL_SPEED * 1000,
			ease: "Sine.In",
			onUpdate: () => this.updatePathReveal(reveal),
			onComplete: () => this.finishPathReveal(reveal),
		});
	}

	getPathRevealPosition(nodeId: number): Phaser.Math.Vector2 | undefined {
		if (!this.pathReveal) { return; }
		const path = this.pathReveal.sections.find(({ section }) => section.target === nodeId);
		if (!path) { return; }
		if (this.pathReveal.distance < path.startDistance) {
			return this.getPathRevealPosition(path.section.source);
		}
		return this.getSectionPosition(path.section, this.pathReveal.distance - path.startDistance);
	}

	private createPathReveal(result: TaskCompletionResult): PathRevealState {
		const sections = new Set(result.unlockedEdges.map(({ source, target }) => this.getPathSection(source, target)));
		const children = new Map<number, MapPathSection[]>();
		const targets = new Set<number>();
		for (const section of sections) {
			if (!section) { continue; }
			const outgoing = children.get(section.source) ?? [];
			outgoing.push(section);
			children.set(section.source, outgoing);
			targets.add(section.target);
		}

		const reveal: PathRevealState = {
			distance: 0,
			length: 0,
			sections: [],
			nodeDistances: new Map(result.unlockedNodeIds.map((id) => [id, 0])),
		};
		const visit = (nodeId: number, distance: number) => {
			if (reveal.nodeDistances.has(nodeId)) { reveal.nodeDistances.set(nodeId, distance); }
			reveal.length = Math.max(reveal.length, distance);
			for (const section of children.get(nodeId) ?? []) {
				reveal.sections.push({ section, startDistance: distance });
				visit(section.target, distance + section.length);
			}
		};
		// Each newly visible subtree starts at its leaves, including prerequisite unlocks elsewhere
		for (const source of children.keys()) {
			if (!targets.has(source)) { visit(source, 0); }
		}
		return reveal;
	}

	private updatePathReveal(reveal: PathRevealState) {
		for (const { section, startDistance } of reveal.sections) {
			const key = `${section.source}:${section.target}`;
			if (reveal.distance >= startDistance + section.length) {
				const targets = this.visibility.edges.get(section.source) ?? new Set<number>();
				targets.add(section.target);
				this.visibility.edges.set(section.source, targets);
				this.revealedDistances.delete(key);
			} else {
				const distance = Phaser.Math.Clamp(reveal.distance - startDistance, 0, section.length);
				this.revealedDistances.set(key, distance);
			}
		}

		const reached: PathNode[] = [];
		for (const [nodeId, distance] of reveal.nodeDistances) {
			if (reveal.distance >= distance && !this.visibility.nodes.has(nodeId)) {
				this.visibility.nodes.add(nodeId);
				const node = this.nodes.find((node) => node.id === nodeId);
				if (node) {
					node.revealed = true;
					node.animateAppear();
					reached.push(node);
				}
			}
		}

		this.draw();

		for (const node of reached) {
			this.emit("pathNodeReached", node.id, node.primary);
		}
		this.emit("pathRevealProgress", reveal.distance);
	}

	private finishPathReveal(reveal: PathRevealState) {
		reveal.distance = reveal.length;
		this.updatePathReveal(reveal);
		this.pathReveal = undefined;
		this.revealedDistances.clear();
		this.updateEditor();
		this.draw();
		this.emit("pathRevealComplete");
	}

	setCutsceneSpeed(speed: number) {
		this.pathReveal?.tween?.setTimeScale(Math.max(1, speed));
	}

	private stopPathReveal() {
		this.pathReveal?.tween?.remove();
		this.pathReveal = undefined;
	}

	private setVisibility(visibility: MapVisibility) {
		this.visibility = {
			nodes: new Set(visibility.nodes),
			edges: new Map([...visibility.edges].map(([source, targets]) => [source, new Set(targets)])),
		};
		this.revealedDistances.clear();
	}

	clearPathReveals(visibility: MapVisibility) {
		if (!this.scene || this.isDestroyed) { return; }
		this.stopPathReveal();
		this.nodes.forEach((node) => node.clearScaleTween());
		this.setVisibility(visibility);
		this.updateEditor();
		this.draw();
	}

	visualizeTasks(result: ReadonlyMap<TaskId, TaskCheckResult>) {
		this.taskResults = result;
		this.drawTaskBubbles();
	}

	private canOpenTask(node: PathNode) {
		return this.canInteract
			&& !this.isEditing
			&& node.visible
			&& node.revealed
			&& node.primary
			&& !node.completed
			&& this.tasks.has(node.id);
	}

	private drawTaskBubbles() {
		let visibleCount = 0;
		const bubbleHeight = 100;
		const height = bubbleHeight * gameState.qualityScale;
		for (const node of this.nodes) {
			const hasManualTask = Boolean(node.properties.items?.length || node.properties.reward?.length);
			const showTask = this.isEditing ? node.primary && hasManualTask : node.revealed && this.tasks.has(node.id);
			if (!showTask ||
				node.x + node.displayWidth / 2 < 0 || node.x - node.displayWidth / 2 > this.scene.W ||
				node.y + node.displayHeight / 2 < 0 || node.y - node.displayHeight / 2 > this.scene.H) {
				continue;
			}
			const task = this.isEditing ? node.properties : this.tasks.get(node.id);
			if (!task) { continue; }
			// Pool only enough bubbles for visible nodes, reusing them while panning.
			if (!this.taskBubbles[visibleCount]) {
				const bubble = new MapTaskBubble(this.scene);
				this.taskBubbles.push(bubble);
				this.taskBubbleLayer.add(bubble);
			}
			const bubble = this.taskBubbles[visibleCount++];
			bubble.setTask(node.id, task, this.isEditing);
			bubble.updateTask(this.taskResults.get(node.id));
			bubble.resize(height);
			bubble.placeAbove(node.x, node.y - node.displayHeight / 2);
			bubble.setVisible(true);
		}
		for (let i = visibleCount; i < this.taskBubbles.length; i++) {
			this.taskBubbles[i].setVisible(false);
		}
	}

	private isInView(bounds: Phaser.Geom.Rectangle): boolean {
		const padding = PATH_WIDTH / 2;
		return (
			bounds.right + padding >= this.cameraLeft &&
			bounds.left - padding <= this.cameraLeft + this.scene.W / this.cameraTileSize &&
			bounds.bottom + padding >= this.cameraTop &&
			bounds.top - padding <= this.cameraTop + this.scene.H / this.cameraTileSize
		);
	}

	private drawEdges() {
		this.graphics.clear();
		const tileSize = this.cameraTileSize;
		this.graphics.lineStyle(PATH_WIDTH * tileSize, 0xffffff, 1);
		this.chains.forEach((chain) => {
			if (!this.isInView(chain.bounds)) { return; }

			this.graphics.beginPath();
			let drawing = false;
			for (const section of chain.sections) {
				const distance = this.isEditing || this.visibility.edges.get(section.source)?.has(section.target)
					? section.length
					: this.revealedDistances.get(`${section.source}:${section.target}`) ?? 0;
				if (distance <= 0) {
					drawing = false;
					continue;
				}
				if (!drawing) {
					const start = section.points[0];
					this.graphics.moveTo(
						(start.x - this.cameraLeft) * tileSize,
						(start.y - this.cameraTop) * tileSize,
					);
				}
				this.drawPathSection(section, distance);
				drawing = distance >= section.length;
			}
			this.graphics.strokePath();
		});

		this.drawTaskLinks();
	}

	private drawPathSection(section: MapPathSection, distance: number) {
		const endDistance = Phaser.Math.Clamp(distance, 0, section.length);
		if (endDistance === 0) { return; }

		const end = this.getSectionPosition(section, endDistance);
		for (let index = 1; index < section.points.length; index++) {
			const reachedEnd = section.distances[index] >= endDistance;
			const point = reachedEnd ? end : section.points[index];
			this.graphics.lineTo(
				(point.x - this.cameraLeft) * this.cameraTileSize,
				(point.y - this.cameraTop) * this.cameraTileSize,
			);
			if (reachedEnd) { break; }
		}
	}

	private drawTaskLinks() {
		if (!this.isEditing) return;

		const nodesById = new Map(this.nodes.map((node) => [node.id, node]));

		this.graphics.lineStyle(3 * gameState.qualityScale, COLOR.DANGER, 1);
		this.graphics.fillStyle(COLOR.DANGER, 1);
		for (const connection of this.requires) {
			const source = nodesById.get(connection.source);
			const target = nodesById.get(connection.target);
			if (!source || !target) continue;
			// Draw even when both endpoints are off-screen
			this.graphics.lineBetween(source.x, source.y, target.x, target.y);

			const distance = Math.hypot(target.x - source.x, target.y - source.y);
			if (distance === 0) continue;
			const directionX = (target.x - source.x) / distance;
			const directionY = (target.y - source.y) / distance;
			const midX = (source.x + target.x) / 2;
			const midY = (source.y + target.y) / 2;
			const size = 8 * gameState.qualityScale;
			const halfWidth = size * 0.6;
			this.graphics.fillTriangle(
				midX + directionX * size,
				midY + directionY * size,
				midX - directionX * size - directionY * halfWidth,
				midY - directionY * size + directionX * halfWidth,
				midX - directionX * size + directionY * halfWidth,
				midY - directionY * size - directionX * halfWidth,
			);
		}
	}

	private serialize(): SaveState {
		return {
			nodes: this.nodes.map((node) => node.serialize()),
			edges: this.edges.map((edge) => ({ ...edge })),
			requires: this.requires.map((connection) => ({ ...connection })),
		};
	}

	private recordState() {
		this.history.push(this.lastState);
		if (this.history.length > MapPaths.MAX_SAVE_STATES) {
			this.history.shift();
		}
		this.lastState = this.serialize();
		this.emit("pathsChanged", this.lastState);
		this.updateDirtyStatus();
		this.updateSelectedNode();
	}

	private updateDirtyStatus() {
		this.editor?.setDirty(stringifyPaths(this.lastState) !== this.savedState);
	}

	private async saveToRepo() {
		if (!this.isEditing) { throw new Error("Open the map to save paths."); }

		const data = stringifyPaths(this.serialize());
		const response = await fetch(MAP_PATHS_SAVE_URL, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: data,
		});
		if (!response.ok) {
			throw new Error((await response.text()) || "Could not save paths.json");
		}
		this.savedState = data;
		this.updateDirtyStatus();
	}

	private loadState(state: SaveState) {
		const selectedId = this.nodes.find((node) => node.selected)?.id;
		this.nodes.forEach((node) => node.destroy());
		this.nodes = [];
		this.edges = [];

		// Recreate nodes
		state.nodes.forEach((node, index) =>
			this.addNode({ ...node, primary: index === 0 || node.primary === true })
		);
		this.edges = state.edges.map((edge) => ({ ...edge }));
		this.requires = state.requires.map((connection) => ({ ...connection }));

		// Rebuild chains and redraw
		this.rebuildChains();
		this.draw();
		this.lastState = this.serialize();
		this.selectNode(this.nodes.find((node) => node.id === selectedId));
	}

	/* User actions */

	private onToggleNodePrimary() {
		if (!this.isEditing) return;
		const selected = this.nodes.find((node) => node.selected);
		if (!selected) return;

		this.updateSelectedNodeProperties(selected.id, { primary: !selected.primary });
	}

	private onToggleRequirement(target: PathNode) {
		if (!this.isEditing) return;
		const selected = this.nodes.find((node) => node.selected);
		if (!selected || selected === target) return;

		const index = this.requires.findIndex((connection) =>
			(connection.source === selected.id && connection.target === target.id) ||
			(connection.source === target.id && connection.target === selected.id)
		);
		if (index >= 0) {
			this.requires.splice(index, 1);
		} else {
			this.requires.push({ source: selected.id, target: target.id });
		}
		this.recordState();
		this.drawEdges();
	}

	public onAddNode(
		pointer: Phaser.Input.Pointer,
		cameraX: number,
		cameraY: number,
		tileSize: number
	) {
		if (!this.isEditing) return;
		const selected = this.nodes.find((n) => n.selected);
		if (!selected) return;

		// Convert screen coordinates to world coordinates
		const rawX =
			pointer.x / tileSize + cameraX - this.scene.CX / tileSize - 0.5;
		const rawY =
			pointer.y / tileSize + cameraY - this.scene.CY / tileSize - 0.5;

		// Snap to nearest .5 or whole number
		const worldX = Math.round(rawX * 2) / 2;
		const worldY = Math.round(rawY * 2) / 2;

		const newId = Math.max(...this.nodes.map((n) => n.id)) + 1;
		const newNode = this.addNode({ id: newId, x: worldX, y: worldY, primary: true });

		// Select the new node
		this.selectNode(newNode);

		// Connect with edge
		this.edges.push({ source: selected.id, target: newId });

		this.rebuildChains();
		this.recordState();
		this.draw();
	}

	private onRemoveNode() {
		if (!this.isEditing || this.nodes.length <= 1) return;
		const selected = this.nodes.find((n) => n.selected);
		if (!selected) return;

		const nodeId = selected.id;
		const removingRoot = selected === this.nodes[0];

		// Find all edges connected to this node
		const connectedEdges = this.edges.filter(
			(e) => e.source === nodeId || e.target === nodeId
		);

		let parentId: number | null = null;

		if (connectedEdges.length === 0) {
			// Just remove node if no edges
			this.nodes = this.nodes.filter((n) => n.id !== nodeId);
			selected.destroy();
		} else if (connectedEdges.length === 1) {
			// Leaf node: remove node and its single edge
			const parentEdge = connectedEdges[0];
			parentId =
				parentEdge.source === nodeId ? parentEdge.target : parentEdge.source;

			this.edges = this.edges.filter(
				(e) => e.source !== nodeId && e.target !== nodeId
			);
			this.nodes = this.nodes.filter((n) => n.id !== nodeId);
			selected.destroy();
		} else {
			// Branch: multiple edges
			// Identify parent edge (the one where this node is the target)
			const parentEdge = connectedEdges.find((e) => e.target === nodeId);
			if (!parentEdge) {
				console.warn("Node has multiple edges but no parent edge?", nodeId);
				return;
			}

			parentId = parentEdge.source;

			// Reparent child edges (where node is the source)
			for (const e of connectedEdges) {
				if (e.source === nodeId) {
					e.source = parentId;
				}
			}

			// Remove the parent edge itself
			this.edges = this.edges.filter((e) => e !== parentEdge);

			// Remove the node
			this.nodes = this.nodes.filter((n) => n.id !== nodeId);
			selected.destroy();
		}

		this.requires = this.requires.filter(
			(connection) => connection.source !== nodeId && connection.target !== nodeId
		);

		// Select the parent node if one was found
		if (parentId !== null) {
			const parentNode = this.nodes.find((n) => n.id === parentId);
			if (parentNode) {
				if (removingRoot) {
					this.nodes = [parentNode, ...this.nodes.filter((node) => node !== parentNode)];
					parentNode.primary = true;
				}
				this.selectNode(parentNode);
			}
		}

		this.recordState();
		this.rebuildChains();
		this.draw();
	}

	private onSplitEdge() {
		if (!this.isEditing) return;
		const selected = this.nodes.find((n) => n.selected);
		if (!selected) return;

		// Find the parent edge (where selected is the target)
		const parentEdge = this.edges.find((e) => e.target === selected.id);
		if (!parentEdge) return; // No parent, can't insert

		const parentId = parentEdge.source;
		const newId = Math.max(...this.nodes.map((n) => n.id)) + 1;

		// Calculate position between parent and selected node
		const parentNode = this.nodes.find((n) => n.id === parentId);
		if (!parentNode) return;

		const midX = Math.round(parentNode.worldX + selected.worldX) / 2;
		const midY = Math.round(parentNode.worldY + selected.worldY) / 2;

		// Create new non-primary node at midpoint
		const newNode = this.addNode({ id: newId, x: midX, y: midY });

		// Update parent edge: parent -> newNode
		parentEdge.target = newId;

		// Add edge: newNode -> selected
		this.edges.push({ source: newId, target: selected.id });

		// Select the new node
		this.selectNode(newNode);

		// Rebuild chains after all edges are set up
		this.rebuildChains();
		this.draw();
		this.recordState();
	}

	private onUndo() {
		if (!this.isEditing) return;
		const previousState = this.history.pop();
		if (previousState) {
			this.loadState(previousState);
			this.emit("pathsChanged", this.lastState);
			this.updateDirtyStatus();
		}
	}

	destroy(fromScene?: boolean) {
		if (!this.scene) { return; }
		this.stopPathReveal();
		this.editorDisposed = true;
		this.scene.input.keyboard?.off("keydown", this.onEditorKeyDown, this);
		this.scene.input.keyboard?.off("keyup", this.onEditorKeyUp, this);
		this.scene.events.off(Phaser.Scenes.Events.POST_UPDATE, this.updateEditor, this);
		this.editor?.destroy();
		this.editor = undefined;
		super.destroy(fromScene);
	}
}
