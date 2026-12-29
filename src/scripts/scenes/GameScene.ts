import { BaseScene } from "./BaseScene";
import { Grid, GridItemDrop } from "@/scripts/board/Grid";
import { MainGrid } from "@/scripts/board/MainGrid";
import { InventoryGrid } from "@/scripts/board/InventoryGrid";
import type { Item } from "../items/Item";
import type { Slot } from "@/scripts/board/Slot";
import { TaskId, TaskManager } from "@/scripts/tasks/TaskManager";
import type { TaskCheckResult, TaskItem } from "@/scripts/tasks/TaskManager";
import { TASK_GENERATOR_CATEGORIES, type AvailableGeneratorLevels } from "@/scripts/tasks/generationConfig";
import { Map } from "@/scripts/map/Map";
import { MapCutsceneController } from "@/scripts/map/MapCutsceneController";
import type { SaveState } from "@/scripts/map/MapPathsData";

import { StatusPanel } from "@/scripts/ui/hud/StatusPanel";
import { ItemInfoPanel } from "@/scripts/ui/hud/ItemInfoPanel";
import { NavigationPanel } from "@/scripts/ui/hud/NavigationPanel";

import { SettingsModal } from "@/scripts/ui/modals/SettingsModal";
import { TaskListModal } from "@/scripts/ui/modals/TaskListModal";
import { TaskModal } from "@/scripts/ui/modals/TaskModal";
import { ItemDetailsModal } from "@/scripts/ui/modals/ItemDetailsModal";

import { LayoutManager } from "@/scripts/ui/LayoutManager";
import { ParticleManager } from "@/scripts/particles/ParticleManager";
import { COLOR, DEPTH, MAP_EDIT_MODE } from "../constants";
import { BlurPostFilter } from "../pipelines/BlurPostFilter";
import { itemData } from "../items";
import type { ItemCategory } from "../items";
import { gameState, type CollectionResource } from "../GameState";
import type { GameComponentSnapshot, ItemReferenceState, OptionsState, SavedGameState } from "../save";
import pathData from "../assets/paths";
import { setBeforeClose } from "@/utils/neu";

export class GameScene extends BaseScene {
	private state?: "grid" | "inventory" | "map";
	private ready = false;
	private resetting = false;
	private grids: globalThis.Map<string, Grid>;

	private mainGrid: MainGrid;
	private inventoryGrid: InventoryGrid;
	private map: Map;
	private mapBlur: BlurPostFilter;
	private mapBackground?: Phaser.GameObjects.RenderTexture;
	private mapOverlay: Phaser.GameObjects.Rectangle;

	private mapCutscene: MapCutsceneController;

	public task: TaskManager;
	public layout: LayoutManager;
	public particles: ParticleManager;

	public statusPanel: StatusPanel;
	public itemInfoPanel: ItemInfoPanel;
	public navigationPanel: NavigationPanel;

	public settingsModal: SettingsModal;
	public taskListModal: TaskListModal;
	public taskModal: TaskModal;
	public itemDetailsModal: ItemDetailsModal;

	private hintTimer = 0;

	public GRID_SIZE = 148;
	public CELL_SIZE = 138;

	constructor() {
		super({ key: "GameScene" });
	}

	create(): void {
		this.ready = false;
		this.state = undefined;
		this.mapBackground = undefined;
		this.input.enabled = false;
		this.initializeGame();
		void this.loadGame();
	}

	private initializeGame() {
		this.cameras.main.setBackgroundColor(COLOR.BACKGROUND);
		this.fade(false, 200, 0x000000);
		this.input.addPointer(2);

		this.particles = new ParticleManager(this);

		this.grids = new globalThis.Map();

		this.input.on("pointerdown", () => {
			this.hintTimer = 0;
		});
		this.input.on("pointerup", () => {
			this.hintTimer = 0;
		});

		/* Layout tester */

		this.layout = new LayoutManager(this);
		this.layout.setDepth(DEPTH.MODAL);

		/* Grid */

		this.mainGrid = new MainGrid(this, this.CX, this.CY);
		this.inventoryGrid = new InventoryGrid(this, this.CX, this.CY);
		this.grids.set(this.mainGrid.id, this.mainGrid);
		this.grids.set(this.inventoryGrid.id, this.inventoryGrid);
		this.inventoryGrid.setVisible(false);
		this.inventoryGrid.setDepth(DEPTH.GRID);
		this.mainGrid.setDepth(DEPTH.GRID);
		this.mainGrid.on("checkTasks", this.visualizeTasks, this);
		gameState.on("levelUp", (level: number) => this.mainGrid.spawnLevelUpReward(level - 1));

		/* Status panel */

		this.statusPanel = new StatusPanel(this);
		this.statusPanel.setDepth(DEPTH.GRID);

		this.statusPanel.on("settings", () => {
			this.settingsModal.open();
		});

		/* Item info panel */

		this.itemInfoPanel = new ItemInfoPanel(this);
		this.itemInfoPanel.setDepth(DEPTH.GRID);
		// this.itemInfoPanel.setVisible(false);

		this.itemInfoPanel.on("sell", () => {
			const soldItem = this.activeGrid.sellSelected();
			if (soldItem) {
				this.itemInfoPanel.setSoldItem(soldItem);
			}
		});
		this.itemInfoPanel.on("undo", () => {
			const soldItem = this.itemInfoPanel.soldItem;
			if (soldItem && soldItem.grid.undoSale(soldItem)) {
				this.itemInfoPanel.clearSoldItem();
			}
		});
		this.itemInfoPanel.on("recharge", () => {
			this.activeGrid.rechargeSelected();
		});
		this.itemInfoPanel.on("showDetails", this.showItemDetails, this);

		for (const grid of this.grids.values()) {
			grid.on("gold", (amount: number, slot: Slot, position?: Phaser.Types.Math.Vector2Like) => {
				this.collectResource("gold", amount, grid, slot, position);
			});
			grid.on("experience", (amount: number, slot: Slot) => {
				this.collectResource("experience", amount, grid, slot);
			});
			grid.on("queueItem", this.queueItem, this);
			grid.on("changed", () => {
				if (!this.ready || this.resetting) { return; }
				this.discoverGridItems(grid);
				this.task.setAvailableGeneratorLevels(this.getAvailableGeneratorLevels());
				gameState.dirty();
			});
			grid.on("selection", (item: Item | undefined) => {
				if (grid == this.activeGrid) {
					this.itemInfoPanel.setSelected(item);
				}
			});
			grid.on("updateItem", (item: Item) => {
				if (grid == this.activeGrid) {
					this.itemInfoPanel.updateItem(item);
				}
			});
			grid.on("itemDrop", (drop: GridItemDrop) => {
				if (grid != this.activeGrid || this.state == "map") { return; }
				if (this.anyModalOpen || this.navigationPanel.isInventoryDropTarget(drop.position)) {
					drop.handled = true;
					const target = grid == this.mainGrid ? this.inventoryGrid : this.mainGrid;
					if (this.anyModalOpen || !grid.transferItem(drop.item, target)) {
						drop.item.place(drop.item.slot, grid.toCoords(drop.item.slot));
						grid.updateCellColors();
					}
				}
			});
		}

		/* Navigation panel */
		this.navigationPanel = new NavigationPanel(this);
		this.navigationPanel.setDepth(DEPTH.NAVIGATION);

		this.navigationPanel.on("tasks", () => {
			if (this.anyModalOpen && !this.taskListModal.isOpen) { return; }
			if (this.taskListModal.isOpen) {
				this.taskListModal.close();
			} else {
				this.taskListModal.open();
			}
		});

		this.navigationPanel.on("queue", () => {
			if (this.anyModalOpen || this.state == "map") { return; }
			const slot = this.activeGrid.getRandomFreeSlot();
			const item = gameState.nextQueuedItem;
			if (slot && item) {
				const newItem = this.activeGrid.createItem(
					slot.x,
					slot.y,
					item.category,
					item.tier
				);
				if (newItem) {
					gameState.dequeueItem();

					const pos = this.navigationPanel.getQueueItemPosition();
					newItem.x = pos.x;
					newItem.y = pos.y;
				}
			}
		});

		this.navigationPanel.on("inventory", () => {
			if (this.anyModalOpen) { return; }
			this.setState(this.state == "inventory" ? "grid" : "inventory");
		});

		this.navigationPanel.on("map", () => {
			if (this.anyModalOpen) { return; }
			if (this.state == "map") {
				this.setState("grid");
			} else {
				this.setState("map");
			}
		});

		/* Modals */

		this.settingsModal = new SettingsModal(this);
		gameState.on("optionsChanged", (options: Partial<OptionsState>) => {
			if (options.qualityIndex !== undefined && this.ready && !this.resetting) {
				this.onScreenResize();
			}
		});
		this.settingsModal.on("reset", () => { void this.resetGame(); });

		this.taskListModal = new TaskListModal(this);
		this.taskListModal.on("showDetails", this.showItemDetails, this);
		this.taskListModal.on("selectTask", (taskId: TaskId) => {
			if (this.resetting) { return; }
			const node = this.task.getTaskNode(taskId);
			if (!node) { return; }
			this.taskListModal.close();
			this.setState("map");
			this.map.panCameraTo(node.x + 0.5, node.y + 0.5);
			this.addEvent(600, () => this.showTask(taskId));
		});

		this.taskModal = new TaskModal(this);
		this.taskModal.on("showDetails", this.showItemDetails, this);
		this.taskModal.on("button", this.onTaskModalSubmit, this);

		this.itemDetailsModal = new ItemDetailsModal(this);

		/* Task manager */

		const initialPaths = structuredClone(pathData);
		if (initialPaths.nodes[0]) { initialPaths.nodes[0].primary = true; }

		this.task = new TaskManager(this, initialPaths);
		this.task.on("newTask", this.updateTasks, this);

		this.map = new Map(this, initialPaths);
		this.map.on("showTask", this.showTask, this);
		this.map.on("pathsChanged", (state: SaveState) => {
			this.task.setMapPaths(state)
		});
		this.map.updateTasks(this.task.getCurrentTasks(), this.task.getMapVisibility());
		this.map.enableFilters();
		this.mapBlur = new BlurPostFilter(this.map.filterCamera);
		this.mapBlur.setActive(false);
		this.map.filters!.external.add(this.mapBlur);
		this.map.setDepth(DEPTH.MAP_BACK);

		this.mapOverlay = this.add.rectangle(0, 0, this.W, this.H, 0x000000);
		this.mapOverlay.setOrigin(0);
		this.mapOverlay.setAlpha(0.5);
		this.mapOverlay.setDepth(DEPTH.MAP_OVERLAY);
		this.mapOverlay.setInteractive().on("pointerdown", () => {
			if (this.anyModalOpen) { return; }
			this.activeGrid.selected = undefined;
		});

		this.mapCutscene = new MapCutsceneController(this, this.map);
		this.mapCutscene.on("showTask", this.openTask, this);

		const resize = () => this.onScreenResize();
		addEventListener("resize", resize);
		this.renderer.on(Phaser.Renderer.Events.RESTORE_WEBGL, this.updateMapAppearance, this);
		setBeforeClose(async () => {
			await gameState.save();
		});
		// Scene HMR stops the old scene before removing and replacing it.
		this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
			void gameState.dispose();
			this.ready = false;
			this.mapCutscene.destroy();
			this.particles.destroy();
			removeEventListener("resize", resize);
			this.renderer.off(Phaser.Renderer.Events.RESTORE_WEBGL, this.updateMapAppearance, this);
			setBeforeClose(undefined);
		});
	}

	private async loadGame() {
		let save: SavedGameState | null = null;
		try {
			save = await gameState.load();
		} catch (error) {
			alert(`Failed to load your saved game: "${String(error)}"`);
		}
		if (!this.sys.isActive()) { return; }

		if (save) {
			this.deserialize(save);
		} else {
			for (const grid of this.grids.values()) {
				grid.generateNewBoard();
			}
		}
		for (const grid of this.grids.values()) {
			this.discoverGridItems(grid);
		}
		this.task.setAvailableGeneratorLevels(this.getAvailableGeneratorLevels());
		this.updateTasks();
		this.map.restoreCameraPosition(gameState.cameraPosition);
		this.onScreenResize();

		this.setState(import.meta.env.DEV && MAP_EDIT_MODE ? "map" : "grid");
		this.ready = true;
		this.input.enabled = true;

		gameState.setCaptureCallback(() => this.serialize());
		gameState.start();
		void gameState.save();
	}

	private serialize(): GameComponentSnapshot {
		return {
			grids: Object.fromEntries([...this.grids].map(([id, grid]) => [id, grid.serialize()])),
		};
	}

	private deserialize(data: GameComponentSnapshot) {
		const now = Date.now();
		for (const grid of this.grids.values()) {
			const rows = data.grids[grid.id];
			if (rows === undefined) {
				grid.generateNewBoard();
			} else {
				grid.deserialize(rows, now);
			}
		}
	}

	private discoverGridItems(grid: Grid) {
		grid.forEachItem(item => {
			if (!item.sightBlocked) {
				gameState.discover(item.category, item.tier);
			}
		});
	}

	getUnlockedItemCategories(): Set<ItemCategory> {
		const categories = new Set<ItemCategory>();
		for (const grid of this.grids.values()) {
			grid.forEachItem(item => {
				if (!item.blocked) {
					categories.add(item.category);
				}
			});
		}
		return categories;
	}

	// Fetch a list from grids about available generator tiers
	getAvailableGeneratorLevels(): Partial<AvailableGeneratorLevels> {
		const levels: Partial<AvailableGeneratorLevels> = {};
		for (const grid of this.grids.values()) {
			const generators = grid.getAvailableGeneratorLevels();
			for (const category of TASK_GENERATOR_CATEGORIES) {
				if (generators[category]) {
					levels[category] = Math.max(levels[category] ?? 0, generators[category]);
				}
			}
		}
		return levels;
	}

	private collectResource(resource: CollectionResource, amount: number, grid: Grid, slot: Slot, position: Phaser.Types.Math.Vector2Like = grid.toCoords(slot)) {
		if (!Number.isSafeInteger(amount) || amount <= 0) { return; }
		this.statusPanel.deferCollection(resource, amount);
		if (resource == "gold") {
			gameState.gainGold(amount);
		} else {
			gameState.gainExperience(amount);
		}
		this.particles.spawnCollectParticles({
			source: resource,
			count: amount,
			position,
			getTarget: () => this.statusPanel.getCollectionTarget(resource),
			onArrival: () => this.statusPanel.collectParticle(resource),
		});
	}

	private queueItem(item: ItemReferenceState, position: Phaser.Types.Math.Vector2Like) {
		this.navigationPanel.deferQueueCollection(1);
		gameState.enqueueItem(item);
		this.particles.spawnCollectParticles({
			source: item,
			count: 1,
			position,
			getTarget: () => this.navigationPanel.getQueueItemPosition(),
			onArrival: () => this.navigationPanel.collectQueueItem(),
		});
	}

	private showTask(taskId: TaskId) {
		if (this.isMapCutsceneActive) { return; }
		this.openTask(taskId);
	}

	private openTask(taskId: TaskId) {
		if (this.resetting || this.state != "map" || this.anyModalOpen) { return; }

		const task = this.task.getCurrentTasks().find(task => task.id === taskId);
		if (!task) { return; }

		const node = this.task.getTaskNode(taskId);
		if (node) {
			this.map.panCameraTo(node.x + 0.5, node.y + 0.5);
			gameState.setCameraPosition({ x: node.x + 0.5, y: node.y + 0.5 });
		}

		this.taskModal.setTask(task, this.mainGrid.checkTask(task));
		this.taskModal.open();
	}

	private showItemDetails(category: ItemCategory) {
		this.itemDetailsModal.setCategory(category);
		this.itemDetailsModal.open();
	}

	private onTaskModalSubmit(taskId: TaskId) {
		if (!this.ready || this.resetting || this.state != "map" || this.isMapCutsceneActive) { return; }

		const task = this.task.getCurrentTasks().find(task => task.id === taskId);
		if (!task) { return; }
		this.taskModal.close();
		if (!this.mainGrid.completeTask(task)) {
			this.setState("grid");
			return;
		}

		// Activate before completing the task so map updates wait for the reveal.
		this.mapCutscene.begin();
		const result = this.task.completeTask(taskId);
		if (!result) {
			this.mapCutscene.clear();
			return;
		}

		const rewards: TaskItem[] = [];
		task.reward.forEach(({ category, tier, amount }) => {
			if (!tier) {
				console.warn("Non-item reward:", category, amount);
			} else if (!itemData[category]?.[tier - 1]) {
				console.error(`Item not found: ${category}:${tier}`);
			} else {
				const count = amount ?? 1;
				this.navigationPanel.deferQueueCollection(count);
				gameState.enqueueItem({ category, tier }, count);
				rewards.push({ category, tier, amount: count });
			}
		});
		void gameState.save();
		this.mapCutscene.play(result, rewards);
	}

	get isMapCutsceneActive() {
		return this.mapCutscene?.isActive ?? false;
	}

	private async resetGame() {
		if (this.resetting) { return; }
		this.resetting = true;
		this.input.enabled = false;
		this.itemInfoPanel.clearSoldItem();
		this.mapCutscene.clear();
		for (const grid of this.grids.values()) { grid.autoMerges.clear("reset"); }
		try {
			await gameState.reset(() => {
				this.particles.clear();
				this.statusPanel.clearCollections();
				this.hintTimer = 0;
				for (const grid of this.grids.values()) {
					grid.generateNewBoard();
					this.discoverGridItems(grid);
				}
				this.itemDetailsModal.close();
				this.taskListModal.close();
				this.taskModal.close();
				this.settingsModal.close();
				this.task.reset(this.getAvailableGeneratorLevels());
				this.updateTasks();
				this.map.restoreCameraPosition();
				this.setState("grid");
				this.onScreenResize();
			});
		} catch (error) {
			console.error("Could not reset the game.", error);
			alert("The game could not be reset. Please reload and try again.");
		} finally {
			this.resetting = false;
			this.input.enabled = true;
		}
	}

	onScreenResize() {
		// Scales the screen resolution by this variable. x2 means high quality anti aliasing
		const scale = gameState.qualityScale;
		const dpr = window.devicePixelRatio;
		const gameWidth = Math.floor(scale * window.innerWidth * dpr);
		const gameHeight = Math.floor(scale * window.innerHeight * dpr);
		// const gameWidth = scale * window.innerWidth;
		// const gameHeight = scale * window.innerHeight;
		// if (gameWidth != a.width || gameHeight != a.height) {
		this.scale.setGameSize(gameWidth, gameHeight);

		this.scale.refresh();
		setTimeout(() => {
			this.scale.refresh();
		}, 500);

		const bounds = this.layout.onScreenResize(gameWidth, gameHeight);

		this.GRID_SIZE = bounds.cellSize;
		this.CELL_SIZE = (140 / 148) * this.GRID_SIZE;

		this.mainGrid.onScreenResize(bounds.grid, bounds.unit);
		this.inventoryGrid.onScreenResize(bounds.grid, bounds.unit);
		this.map.onScreenResize(this.W, this.H);
		this.mapOverlay.setSize(this.W, this.H);
		this.mapCutscene.onScreenResize(this.W, this.H, bounds.barHeight);
		this.updateMapAppearance();

		this.statusPanel.onScreenResize(bounds.status, bounds.unit);
		this.itemInfoPanel.onScreenResize(bounds.info, bounds.unit);
		this.resizeNavigationPanel(bounds);
		this.particles.onScreenResize(this.GRID_SIZE);

		this.settingsModal.onScreenResize(bounds.modal, bounds.unit);
		this.taskListModal.onScreenResize(bounds.modal, bounds.unit);
		this.taskModal.onScreenResize(bounds.modal, bounds.unit);
		this.itemDetailsModal.onScreenResize(bounds.modal, bounds.unit);
	}

	private resizeNavigationPanel(bounds = this.layout.onScreenResize(this.W, this.H)) {
		const isMap = this.state == "map";
		this.navigationPanel.onScreenResize(
			isMap ? bounds.mapNav : bounds.nav,
			bounds.unit,
			isMap || this.layout.isPortrait
		);
	}

	get activeGrid(): Grid {
		return this.state == "inventory" ? this.inventoryGrid : this.mainGrid;
	}

	setState(state: "grid" | "inventory" | "map") {
		const previousState = this.state;
		this.state = state;
		this.hintTimer = 0;
		this.itemInfoPanel.setSelected(undefined);
		this.mainGrid.setVisible(state == "grid");
		this.inventoryGrid.setVisible(state == "inventory");
		this.navigationPanel.setInventoryActive(state == "inventory");

		// Initialize once, then update the map only when entering or leaving its view.
		if (previousState !== undefined && (previousState == "map") == (state == "map")) {
			return;
		}

		if (state != "map") {
			this.map.setDepth(DEPTH.MAP_BACK);
		} else {
			this.map.drawMap();
			this.map.setDepth(DEPTH.MAP_FRONT);
		}
		this.updateMapAppearance();
		this.navigationPanel.setMapActive(state == "map");
		this.resizeNavigationPanel();
	}

	private updateMapAppearance() {
		if (this.state === undefined) { return; }

		const isMap = this.state == "map";
		this.mapOverlay.setVisible(!isMap);
		this.map.setNavigationEnabled(isMap);
		if (!isMap) {
			this.cacheMapBackground();
		}
		this.mapBackground?.setVisible(!isMap);
		this.map.setVisible(isMap);
	}

	private cacheMapBackground() {
		if (!this.mapBackground) {
			this.mapBackground = new Phaser.GameObjects.RenderTexture(this, 0, 0, this.W, this.H, false);
			this.add.existing(this.mapBackground);
			this.mapBackground.setOrigin(0);
			this.mapBackground.setDepth(DEPTH.MAP_BACK);
		} else {
			this.mapBackground.resize(this.W, this.H, false);
		}

		// Render only the map and its blur once; subsequent frames draw this texture.
		// draw() also captures hidden objects, so resizing works while the map is hidden.
		this.mapBlur.setActive(true);
		try {
			this.mapBackground.clear().draw(this.map);
			this.mapBackground.render();
		} finally {
			this.mapBlur.setActive(false);
		}
	}

	update(time: number, delta: number): void {
		if (!this.ready || this.resetting) { return; }

		for (const grid of this.grids.values()) {
			if (grid.visible) {
				grid.update(time, delta);
			}
			else {
				grid.updatePassive(Date.now());
			}
		}

		if (this.state == "map") {
			this.map.update(time, delta);
		}

		this.particles.update(time);

		this.statusPanel.update(time, delta);
		this.itemInfoPanel.update(time, delta);
		this.navigationPanel.update(time, delta);

		this.settingsModal.update(time, delta);
		this.taskListModal.update(time, delta);
		this.taskModal.update(time, delta);
		this.itemDetailsModal.update(time, delta);

		if (!this.anyModalOpen) {
			this.hintTimer += delta / 1000;
		} else {
			this.hintTimer = 0;
		}

		if (this.hintTimer > 3.0) {
			this.hintTimer = 0;

			if (gameState.hintsEnabled && this.state != "map") {
				this.activeGrid.showHint();
			}
			if (this.navigationPanel.hasTaskCompleted) {
				this.navigationPanel.showHint();
			}
		}
	}

	updateTasks() {
		const tasks = this.task.getCurrentTasks();
		if (this.taskModal.isOpen && !tasks.some(task => task.id === this.taskModal.taskId)) {
			this.taskModal.close();
		}
		this.navigationPanel.updateTasks(tasks);
		this.taskListModal.updateTasks(tasks);
		this.map.updateTasks(tasks, this.task.getMapVisibility());
		this.mainGrid.updateTasks(tasks);

		const bounds = this.layout.onScreenResize(this.W, this.H);
		this.taskListModal.onScreenResize(bounds.modal, bounds.unit);
	}

	visualizeTasks(result: TaskCheckResult[]) {
		this.navigationPanel.visualizeTasks(result);
		this.taskListModal.visualizeTasks(result);
		const tasks = this.task.getCurrentTasks();
		const taskResults = new globalThis.Map<TaskId, TaskCheckResult>();
		tasks.forEach((task, index) => {
			if (result[index]) {
				taskResults.set(task.id, result[index]);
			}
		});
		if (this.taskModal.isOpen && this.taskModal.taskId !== undefined) {
			this.taskModal.updateTask(taskResults.get(this.taskModal.taskId));
		}
		this.map?.visualizeTasks(taskResults);
	}

	get anyModalOpen() {
		return (
			this.settingsModal.isOpen ||
			this.taskListModal.isOpen ||
			this.taskModal.isOpen ||
			this.itemDetailsModal.isOpen
		);
	}
}
