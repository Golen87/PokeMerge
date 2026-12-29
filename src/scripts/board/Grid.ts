import { GameScene } from "@/scripts/scenes/GameScene";
import { Item } from "@/scripts/items/Item";
import { gameState } from "@/scripts/GameState";
import { RoundRectangle } from "@/scripts/ui/elements/RoundRectangle";
import { randInt } from "@/scripts/utils";
import type { GridState, ItemState } from "@/scripts/save";
import { itemData } from "@/scripts/items";
import type { ItemCategory } from "@/scripts/items";
import { GRID_COLUMNS, GRID_ROWS, COLOR, DEPTH } from "@/scripts/constants";
import { Task } from "@/scripts/tasks/TaskManager";
import type { TaskCheckResult } from "@/scripts/tasks/TaskManager";
import { canMergePair, findMergePair } from "@/scripts/board/merging/MergeSearch";
import type { MergePair, MergeSearchContext, MergeSearchOptions } from "@/scripts/board/merging/MergeSearch";
import { getMergeRewards } from "@/scripts/board/merging/MergeRewards";
import type { Item as ItemReference } from "@/scripts/items/ItemData";
import { AutoMergeController } from "@/scripts/board/merging/AutoMergeController";
import { Slot } from "@/scripts/board/Slot";
import type { SlotKey } from "@/scripts/board/Slot";
import { TASK_GENERATOR_CATEGORIES, type TaskGeneratorCategory, type AvailableGeneratorLevels } from "@/scripts/tasks/generationConfig";


interface GridHintMove {
	from: SlotKey;
	to: SlotKey;
}

export interface GridItemDrop {
	item: Item;
	position: Phaser.Math.Vector2;
	handled: boolean;
}

export interface SoldItem {
	grid: Grid;
	slot: Slot;
	data: ItemState;
	value: number;
}


export type GridMergeOptions =
	| { mode: "manual" }
	| { mode: "auto"; maxTier?: number; jobId?: number };

export class Grid extends Phaser.GameObjects.Container {
	public scene: GameScene;
	public readonly id: string;
	public readonly autoMerges: AutoMergeController;

	private gridBorder: RoundRectangle;
	private gridBackground: RoundRectangle;

	private cells: Map<SlotKey, Phaser.GameObjects.Image>;
	private items: Map<SlotKey, Item>;
	private hintCache: GridHintMove | null;
	private itemListeners: Map<Item, (() => void)[]>;

	private _selected?: Item;
	private selection: Phaser.GameObjects.Image;

	private tasks: Task[];

	private audioRate: number;
	private audioSlot: SlotKey | null;
	private audioTimer: ReturnType<typeof setTimeout> | null;

	constructor(scene: GameScene, x: number, y: number, id: string) {
		super(scene, x, y);
		this.scene = scene;
		this.scene.add.existing(this);
		this.id = id;

		this.width = GRID_COLUMNS * this.scene.GRID_SIZE;
		this.height = GRID_ROWS * this.scene.GRID_SIZE;

		this.cells = new Map();
		this.items = new Map();
		this.itemListeners = new Map();

		this.hintCache = null;

		this.initGridBackground();

		// Selection
		this.selection = scene.add.image(0, 0, "selection");
		this.selection.setScale(this.scene.GRID_SIZE / this.selection.width);
		this.selection.setVisible(false);
		this.selection.setTint(COLOR.SELECTION);
		this.selection.setAlpha(0.8);
		this.selection.setDepth(DEPTH.SELECTION);
		// this.add(this.selection);

		this.tasks = [];

		this.audioRate = 1.0;
		this.audioSlot = null;
		this.audioTimer = null;

		this.autoMerges = new AutoMergeController(this);
	}

	initGridBackground() {
		this.gridBorder = new RoundRectangle(this.scene, 0, 0, 1000, 1000, 10, COLOR.BORDER);
		this.add(this.gridBorder);

		this.gridBackground = new RoundRectangle(this.scene, 0, 0, 1000, 1000, 10, COLOR.GRID);
		this.add(this.gridBackground);

		this.gridBorder.setInteractive()
			.on("pointerdown", () => {
				this.selected = undefined;
			});

		// Create rounded cells
		for (let cx = 0; cx < GRID_COLUMNS; cx++) {
			for (let cy = 0; cy < GRID_ROWS; cy++) {
				let slot = new Slot(cx, cy);
				let pos = this.toCoords(slot);
				let cell = this.scene.add.image(pos.x, pos.y, "cell");
				cell.setData("slot", slot.toKey());
				cell.setScale(this.scene.CELL_SIZE / cell.width);
				cell.setTint(COLOR.CELL);
				cell.setDepth(DEPTH.GRID);
				this.cells.set(slot.toKey(), cell);
			}
		}
	}


	/* Resizing */

	onScreenResize(bounds: Phaser.Geom.Rectangle, unit: number) {
		this.x = bounds.centerX;
		this.y = bounds.centerY;
		this.width = GRID_COLUMNS * this.scene.GRID_SIZE;
		this.height = GRID_ROWS * this.scene.GRID_SIZE;

		// Resize border
		this.gridBorder.setRadius(4*unit);
		this.gridBorder.setWidth(this.width + 3*unit);
		this.gridBorder.setHeight(this.height + 3*unit);
		this.gridBorder.input!.hitArea.setTo(0, 0, this.gridBorder.width, this.gridBorder.height);

		// Resize background
		this.gridBackground.setRadius(3*unit);
		this.gridBackground.setWidth(this.width + 1*unit);
		this.gridBackground.setHeight(this.height + 1*unit);

		// Resize grid cells
		this.cells.forEach((cell, key) => {
			let pos = this.toCoords(Slot.fromKey(key));
			cell.setPosition(pos.x, pos.y);
			cell.setScale(this.scene.CELL_SIZE / cell.width);
		});

		// Resize items
		this.items.forEach((item: Item) => {
			item.place(item.slot, this.toCoords(item.slot), true);
			item.onScreenResize();
		});
	}


	/* Data management */

	serialize(): GridState {
		const rows: GridState = Array.from({ length: GRID_ROWS }, () => Array(GRID_COLUMNS).fill(null));
		this.items.forEach(item => {
			rows[item.slot.y][item.slot.x] = item.serialize();
		});
		return rows;
	}

	deserialize(rows: GridState, now: number) {
		this.clearBoard();
		rows.forEach((row, y) => row.forEach((data, x) => {
			if (!data) { return; }
			const item = this.createItem(x, y, data.category, data.tier, data.blocked);
			if (!item) { throw new Error(`Could not restore item at ${this.id}:${x},${y}`); }
			item.deserialize(data, now);
		}));
		this.openAllSight();
		this.dirty();
	}

	forEachItem(callback: (item: Item) => void) {
		this.items.forEach(callback);
	}


	/* Update loop */

	update(time, delta) {
		this.items.forEach((item: Item) => {

			item.update(time, delta);
			if (!this.ownsItem(item)) { return; }

			const baseDepth = item.hold || item.spawnBlocked ? DEPTH.RAISED_ITEMS : DEPTH.ITEMS;
			const sortOffset = item.y - item.x/2 + this.scene.GRID_SIZE * (item.spawnBlocked ? 1 : 0);
			const sortRange = this.scene.W + this.scene.H + 3*this.scene.GRID_SIZE;
			const depth = baseDepth + Phaser.Math.Clamp(0.5 + 0.49*sortOffset/sortRange, 0.01, 0.99);
			if (item.depth != depth) {
				item.setDepth(depth);
			}
			if (this.selected == item) {
				let pos = this.toCoords(item.slot);
				this.selection.setPosition(pos.x, pos.y);
				this.selection.setVisible(this.visible && !item.drag);
				this.selection.setScale(this.scene.GRID_SIZE / this.selection.width * (1.15 + 0.05 * Math.sin(4*time/1000)));
			}

		});

		this.autoMerges.update();
	}

	// Update while grid is not visible
	updatePassive(now: number) {
		this.items.forEach(item => {
			if (item.hasCharges) {
				item.updatePassive(now);
			}
		});
	}


	/* Board and items */

	generateNewBoard() {
		this.clearBoard();
		this.dirty();
	}

	private clearBoard() {
		this.autoMerges.clear("reset");
		this.scene.particles.clearGrid(this);
		if (this.audioTimer) { clearTimeout(this.audioTimer); }
		this.audioTimer = null;
		this.audioSlot = null;
		this.audioRate = 1;
		this.selected = undefined;
		this.items.forEach(item => item.destroy());
		this.items.clear();
	}

	createItem(
		cx: number,
		cy: number,
		category: ItemCategory,
		tier: number = 1,
		blocked: boolean = false
	): Item | null {
		if (this.items.size >= GRID_COLUMNS * GRID_ROWS) {
			console.error(`Cannot create item: Board is full`);
			return null;
		}
		if (
			!Number.isInteger(cx) || !Number.isInteger(cy) ||
			cx < 0 || cx >= GRID_COLUMNS || cy < 0 || cy >= GRID_ROWS
		) {
			console.error(`Cannot create item: Not valid coordinates (${cx},${cy})`);
			return null;
		}

		const slot = new Slot(cx, cy);
		if (this.items.get(slot.toKey())) {
			console.error(`Cannot create item: Slot (${cx},${cy}) is occupied`);
			return null;
		}
		if (
			itemData[category] === undefined ||
			itemData[category][tier - 1] === undefined
		) {
			console.error(`Item not found: ${category}:${tier}`);
			return null;
		}

		let item = new Item(this.scene, category, tier, blocked);
		item.place(slot, this.toCoords(slot), true);
		this.items.set(slot.toKey(), item);
		item.setVisible(this.visible);
		this.bindItem(item);
		this.dirty();
		return item;
	}

	private bindItem(item: Item) {
		const listeners: (() => void)[] = [];
		this.itemListeners.set(item, listeners);
		const listen = (event: string, handler: (...args: any[]) => void) => {
			item.on(event, handler, this);
			listeners.push(() => item.off(event, handler, this));
		};

		listen("destroy", () => {
			this.autoMerges.removeItem(item);
			this.unbindItem(item);
		});

		listen("holdChanged", () => this.emit("holdChanged", item));

		listen("move", (pos: Phaser.Math.Vector2) => {
			const occupant = this.findClosestMerge(item);

			if (occupant) {
				this.scene.particles.showSun(this, occupant, () => this.scene.GRID_SIZE);
			}
			else {
				this.scene.particles.hideSun(this);
			}
		});

		listen("drop", (pos: Phaser.Math.Vector2, pointerPosition: Phaser.Math.Vector2) => {
			this.scene.particles.hideSun(this);
			const drop: GridItemDrop = { item, position: pointerPosition, handled: false };
			this.emit("itemDrop", drop);
			if (drop.handled) {
				return;
			}

			let oldSlot = item.slot;
			let newSlot = this.toGrid(pos);
			let occupant = this.items.get(newSlot.toKey());

			const closeMergeItem = this.findClosestMerge(item);
			if (closeMergeItem) {
				occupant = closeMergeItem;
				newSlot = closeMergeItem.slot;
			}

			// Occupied
			if (occupant && item != occupant) {
				// Merge
				if (item.canMerge(occupant)) {
					if (!this.mergePair({ first: item, second: occupant }, { mode: "manual" })) {
						item.place(oldSlot, this.toCoords(oldSlot));
					}
				}
				// Swap
				else if (!occupant.blocked) {
					this.autoMerges.interruptFor(occupant);
					this.items.delete(oldSlot.toKey());
					let randomSlot = this.getClosestFreeSlot(newSlot);
					this.items.set(randomSlot.toKey(), occupant);
					occupant.place(randomSlot, this.toCoords(randomSlot));

					this.items.delete(newSlot.toKey());
					this.items.set(newSlot.toKey(), item);
					item.place(newSlot, this.toCoords(newSlot));
					this.dirty();
				}
				// Return
				else {
					item.place(oldSlot, this.toCoords(oldSlot));
					occupant.startShakeAnimation();
				}
			}

			// Move
			else if (!occupant) {
				this.items.delete(oldSlot.toKey());
				this.items.set(newSlot.toKey(), item);
				item.place(newSlot, this.toCoords(newSlot));
				this.scene.sound.play("Drop", { volume: 0.2 });
				this.dirty();
			}

			// Nothing
			else {
				item.place(oldSlot, this.toCoords(oldSlot));
				this.updateCellColors();
			}
		});

		listen("click", (pos: Phaser.Math.Vector2) => {
			// Use
			if (this.selected == item && !item.blocked) {
				let drops = item.drops;
				// Generate
				if (!item.chargeBlock && drops?.length && item.charges > 0 && (!this.isBoardFull() || item.canDepleteInSlot)) {
					let data = drops[item.cycle % drops.length];
					if (item.itemData.generator?.shuffleItems) {
						data = drops[Math.floor(Math.random() * drops.length)];
					}

					// Choose the drop slot before depletion can free the generator's slot.
					let slot = item.canDepleteInSlot
						? item.slot
						: this.getClosestFreeSlot(item.slot);

					// Reduce charge by 1. Possibly deplete and destroy item.
					item.use();

					let newItem = this.createItem(
						slot.x,
						slot.y,
						data.category,
						data.tier
					);

					if (newItem) {
						let oldPos = this.toCoords(item.slot);
						newItem.setSpawn(oldPos);

						// if (this.audioSlot != item.slot.toKey()) {
						// 	this.audioRate = 1.0;
						// 	this.audioSlot = item.slot.toKey();
						// }

						this.scene.sound.play("Place_Down_01", { volume: 0.1 });
						this.scene.sound.play("Place_Down_02", {
							volume: 0.1,
							rate: this.audioRate,
						});
						this.audioRate += 0.1;

						if (this.audioTimer) clearTimeout(this.audioTimer);
						this.audioTimer = setTimeout(() => {
							this.audioSlot = null;
							this.audioRate = 1.0;
						}, 5000);
					}
				}

				// Collect
				const collectible = item.itemData.collectible;
				if (collectible) {
					const slot = item.slot;

					this.spawnRing(item.x, item.y);
					this.items.delete(item.slot.toKey());
					item.destroy();
					this.dirty();
					this.selected = undefined;

					this.emit(collectible.resource, collectible.amount, slot);
				}
			}

			// Select
			if (!item.sightBlocked && item.scene) {
				this.selected = item;

				const key = item.slot.toKey();
				if (this.audioSlot != key) {
					this.audioRate = 1.0;
					this.audioSlot = key;
				}
			}
		});

		listen("grab", () => {
			// Select
			this.selected = item;

			let cell = this.cells.get(item.slot.toKey());
			if (cell) {
				cell.setTint(COLOR.CELL);
			}
		});

		listen("depleted", (canRecharge) => {
			if (!canRecharge) {
				this.items.delete(item.slot.toKey());
				item.destroy();
				if (this.selected == item) {
					this.selected = undefined;
				}

				const depleteItem = item.depleteDrop;
				if (depleteItem) {
					let slot = this.getClosestFreeSlot(item.slot);
					let newItem = this.createItem(
						slot.x,
						slot.y,
						depleteItem.category,
						depleteItem.tier
					);
					if (newItem) {
						let oldPos = this.toCoords(item.slot);
						newItem.setSpawn(oldPos);
					}
				}
			}

			this.emit("updateItem", item);
			this.dirty();
		});

		listen("recharged", () => {
			// Passive recharge is restored from timestamps; only refresh the UI.
			this.emit("updateItem", item);
			this.updateCellColors();
		});

		listen("dispense", (pos: Phaser.Math.Vector2) => {
			// Dispense
			if (!item.blocked && !item.hold && !item.spawnBlocked) {
				const inSlot = item.canDispenseInSlot;
				// Generate
				if (!this.isBoardFull() || inSlot) {
					let data = item.itemData.dispenser?.item;
					if (data) {
						let slot = inSlot ? item.slot : this.getClosestFreeSlot(item.slot);
						if (item.slot.distanceTo(slot) < 2) {
							const oldPos = this.toCoords(item.slot);
							const selectDrop = inSlot && this.selected == item;
							item.dispense();

							let newItem = this.createItem(
								slot.x,
								slot.y,
								data.category,
								data.tier
							);

							if (newItem) {
								newItem.setSpawn(oldPos);
								if (selectDrop) {
									this.selected = newItem;
								}
							}
						}
					}
				}
			}
		});

		item.attachToGrid(this);
	}

	private unbindItem(item: Item) {
		item.attachToGrid(undefined);
		this.itemListeners.get(item)?.forEach(removeListener => removeListener());
		this.itemListeners.delete(item);
	}

	transferItem(item: Item, target: Grid): boolean {
		if (target == this
			|| item.blocked
			|| this.items.get(item.slot.toKey()) != item
			|| target.isBoardFull()) {
			return false;
		}

		const slot = target.getClosestFreeSlot(new Slot(0, 0));
		this.autoMerges.removeItem(item);
		this.scene.particles.clearItem(this, item);
		this.items.delete(item.slot.toKey());
		this.unbindItem(item);
		if (this.selected == item) {
			this.selected = undefined;
		}

		item.place(slot, target.toCoords(slot), true);
		item.setVisible(target.visible);
		target.items.set(slot.toKey(), item);
		target.bindItem(item);
		target.openSight(slot);
		this.dirty();
		target.dirty();
		return true;
	}

	setVisible(visible: boolean): this {
		const wasVisible = this.visible;
		super.setVisible(visible);
		if (!visible) {
			this.autoMerges.clear("hidden");
			this.scene.particles.clearGrid(this);
		}
		this.cells.forEach(cell => cell.setVisible(visible));
		this.items.forEach(item => {
			if (!visible) {
				item.cancelDrag();
				item.place(item.slot, this.toCoords(item.slot));
			}
			else if (!wasVisible) {
				item.place(item.slot, this.toCoords(item.slot), true);
			}
			item.setVisible(visible);
		});
		if (!visible) {
			this.selected = undefined;
		}
		return this;
	}

	destroy(fromScene?: boolean) {
		if (!this.scene) { return; }
		this.autoMerges.destroy();
		this.scene.particles.clearGrid(this);
		if (this.audioTimer) { clearTimeout(this.audioTimer); }
		this.items.forEach(item => item.destroy(fromScene));
		this.items.clear();
		this.cells.forEach(cell => cell.destroy(fromScene));
		this.cells.clear();
		this.selection.destroy(fromScene);
		super.destroy(fromScene);
	}

	canSellItem(item: Item): boolean {
		const { sellValue: sell, generator } = item.itemData;
		return !item.blocked
			&& !!sell
			&& sell >= 0
			&& !(generator && item.chargeBlock);
	}

	sellSelected(): SoldItem | undefined {
		const item = this.selected;
		if (!item || !this.visible || !this.scene.input.enabled || this.scene.anyModalOpen) { return; }
		if (item.hold || item.spawnBlocked || !this.canSellItem(item)) { return; }
		if (this.items.get(item.slot.toKey()) != item) { return; }

		const slot = item.slot;
		const soldItem: SoldItem = {
			grid: this,
			slot,
			data: item.serialize(),
			value: item.itemData.sellValue!,
		};
		const position = new Phaser.Math.Vector2(item.x, item.y);
		this.spawnRing(item.x, item.y);
		this.items.delete(slot.toKey());
		item.destroy();
		this.selected = undefined;
		this.emit("gold", soldItem.value, slot, position);
		this.dirty();
		return soldItem;
	}

	undoSale(soldItem: SoldItem): boolean {
		if (soldItem.grid != this || !this.visible || !this.scene.input.enabled || this.scene.anyModalOpen) {
			return false;
		}

		const { slot, data, value } = soldItem;
		const key = slot.toKey();
		const occupant = this.items.get(key);
		if (occupant?.hold) { return false; }
		this.items.delete(key);

		const item = this.createItem(slot.x, slot.y, data.category, data.tier, data.blocked);
		if (!item) {
			if (occupant) {
				this.items.set(key, occupant);
			}
			return false;
		}
		item.deserialize(data);

		if (occupant) {
			this.emit("queueItem",
				{ category: occupant.category, tier: occupant.tier },
				new Phaser.Math.Vector2(occupant.x, occupant.y)
			);
			this.scene.particles.clearItem(this, occupant);
			occupant.destroy();
		}
		if (value > 0) {
			gameState.spendGold(value, { allowNegative: true });
		}
		this.selected = item;
		this.dirty();
		return true;
	}

	rechargeSelected() {
		const item = this.selected;
		if (!item || !this.visible || !this.scene.input.enabled || this.scene.anyModalOpen) { return; }
		if (item.blocked || item.hold || item.spawnBlocked || !item.itemData.generator) { return; }
		if (this.items.get(item.slot.toKey()) != item) { return; }

		const cost = item.rechargeCost;
		if (!gameState.spendGold(cost)) { return; }
		item.recharge();
		this.spawnRing(item.x, item.y);
		this.dirty();
	}

	private spawnRing(x: number, y: number) {
		if (!this.visible) { return; }
		const size = this.scene.GRID_SIZE;
		this.scene.particles.spawnRing({
			x,
			y,
			radius: 0.9 * size,
			thickness: 0.15 * size,
			duration: 300
		});
	}

	openSight(spot: Slot) {
		for (const slot of spot.neighbors4()) {
			let item = this.items.get(slot.toKey());
			if (item) {
				item.openSight();
			}
		}
	}

	openAllSight() {
		for (let cx = 0; cx < GRID_COLUMNS; cx++) {
			for (let cy = 0; cy < GRID_ROWS; cy++) {
				let slot = new Slot(cx, cy);
				let key = slot.toKey();
				let occupant = this.items.get(key);

				if (!occupant || !occupant.blocked) {
					this.openSight(slot);
				}
			}
		}
	}

	showHint() {
		if (this.hintCache) {
			const first = this.items.get(this.hintCache.from);
			const second = this.items.get(this.hintCache.to);
			if (!first || !second || !canMergePair(first, second, this.createMergeSearchContext(), { mode: "hint" })) {
				this.hintCache = null;
			}
		}
		let move = this.hintCache || this.findHintMove();
		if (move) {
			let item = this.items.get(move.from);
			let occupant = this.items.get(move.to);
			if (item && occupant) {
				item.startHintAnimation();
				occupant.startHintAnimation();
				this.hintCache = move;
			}
		}
	}

	findClosestMerge(item: Item): Item | null {
		const slot = this.toGrid(item.goalPos);
		const slots = [slot, ...slot.neighbors8()];

		// Find the closest neighbor
		let closestNeighbor: Item | null = null;
		let closestDistance = 0.75 * this.scene.GRID_SIZE;

		slots.forEach(slot => {
			const occupant = this.items.get(slot.toKey());
			if (!occupant || occupant == item || !item.canMerge(occupant))
				return;

			const pos = this.toCoords(slot);
			const distance = Phaser.Math.Distance.Chebyshev(
				item.goalPos.x, item.goalPos.y, pos.x, pos.y
			);
	
			if (distance < closestDistance) {
				closestDistance = distance;
				closestNeighbor = occupant;
			}
		});

		return closestNeighbor;
	}

	findHintMove(options: MergeSearchOptions = {}): GridHintMove | undefined {
		const pair = findMergePair(this.createMergeSearchContext(options), {
			mode: "hint"
		});
		if (pair) {
			return {
				from: pair.first.slot.toKey(),
				to: pair.second.slot.toKey()
			};
		}
	}

	// Select candidates only; committing a merge belongs to the board operation.
	findAutoMerge(
		maxTier: number = Infinity,
		options: MergeSearchOptions & {
			purpose?: "reserve" | "merge"
		} = {},
		exceptJob?: number,
	): MergePair | undefined {
		return findMergePair(this.createMergeSearchContext(options, exceptJob), {
			mode: "auto",
			maxTier,
			purpose: options.purpose ?? "merge",
		});
	}

	private createMergeSearchContext(options: MergeSearchOptions = {}, exceptJob?: number): MergeSearchContext {
		return {
			...options,
			isReserved: item => this.autoMerges.isReserved(item, exceptJob, options.source) || !!options.isReserved?.(item),
			items: [...this.items.values()],
			origin: options.source?.slot ?? new Slot(
				Math.floor((GRID_COLUMNS - 1) / 2),
				Math.floor((GRID_ROWS - 1) / 2),
			),
			selected: this.selected,
			tasks: this.tasks,
		};
	}

	get canRunAutoMerges(): boolean {
		return !!this.scene && this.visible && this.scene.input.enabled;
	}

	ownsItem(item: Item): boolean {
		return !!this.scene
			&& item.scene == this.scene
			&& this.items.get(item.slot.toKey()) == item;
	}

	canAutoMergePair(
		pair: MergePair,
		maxTier: number,
		options: MergeSearchOptions = {},
		purpose: "reserve" | "merge" = "merge",
		exceptJob?: number,
	): boolean {
		return this.ownsItem(pair.first) && this.ownsItem(pair.second) &&
			canMergePair(pair.first, pair.second, this.createMergeSearchContext(options, exceptJob), {
				mode: "auto", maxTier, purpose,
			});
	}

	// Perform one immediate automatic merge, respecting the same eligibility rules.
	autoMerge(maxTier: number = Infinity): boolean {
		if (!this.canRunAutoMerges) { return false; }
		const pair = this.findAutoMerge(maxTier);
		return !!pair && this.mergePair(pair, { mode: "auto", maxTier });
	}

	/** Revalidates and commits a pair. Failure leaves board state unchanged. */
	mergePair(pair: MergePair, options: GridMergeOptions): boolean {
		if (!this.scene || !this.visible || !this.scene.input.enabled) { return false; }
		if (options.mode == "manual" && this.scene.anyModalOpen) { return false; }

		const { first: item, second: occupant } = pair;
		if (
			item == occupant ||
			item.scene != this.scene || occupant.scene != this.scene ||
			item.blocked || item.spawnBlocked || item.hold || occupant.hold ||
			!item.canMerge(occupant)
		) { return false; }

		const oldSlot = item.slot;
		const newSlot = occupant.slot;
		const oldKey = oldSlot.toKey();
		const newKey = newSlot.toKey();
		if (this.items.get(oldKey) != item || this.items.get(newKey) != occupant) { return false; }
		if (options.mode == "auto") {
			if (!this.canRunAutoMerges) { return false; }
			const job = options.jobId === undefined ? undefined : this.autoMerges.getCommittingJob(options.jobId, pair);
			if (options.jobId !== undefined && !job) { return false; }
			if (!this.canAutoMergePair(pair, job?.maxTier ?? options.maxTier ?? Infinity,
				{ source: job?.source }, "merge", job?.id)) { return false; }
		}

		const manual = options.mode == "manual";
		const effectX = occupant.x;
		const effectY = occupant.y;
		const mergeInput = { category: item.category, tier: item.tier };
		if (manual) {
			this.autoMerges.interruptFor(item);
			this.autoMerges.interruptFor(occupant);
		}

		this.items.delete(oldKey);
		this.items.set(newKey, item);
		item.place(newSlot, this.toCoords(newSlot), manual);
		// Upgrades may read dispenser charges from the consumed item.
		item.upgrade(occupant);
		if (manual) {
			this.selected = item;
		}
		occupant.destroy();
		item.startMergeAnimation();
		this.spawnRing(manual ? item.x : effectX, manual ? item.y : effectY);
		this.openSight(newSlot);

		const audioRate = 1.0 + (item.tier - 2) / Math.max(1, itemData[item.category].length - 2);
		this.scene.sound.play("Merge_01", { volume: 0.2, rate: audioRate });
		this.scene.sound.play("Merge_02", { volume: 0.2 });

		this.dirty();
		this.spawnMergeRewards(mergeInput, newSlot);
		return true;
	}

	private spawnMergeRewards(input: ItemReference, origin: Slot) {
		for (const reward of getMergeRewards(input)) {
			if (this.isBoardFull()) { break; }

			const slot = this.getClosestFreeSlot(origin);
			const item = this.createItem(slot.x, slot.y, reward.category, reward.tier);
			if (item) {
				item.setSpawn(this.toCoords(origin));
			}
		}
	}


	/* Slots and coordinates */

	toCoords(slot: Slot): Phaser.Math.Vector2 {
		let pos = new Phaser.Math.Vector2(this.x - this.width/2, this.y - this.height/2);
		// let pos = this.grid.getTopLeft(undefined, true);
		pos.x += (slot.x + 0.5) * this.scene.GRID_SIZE;
		pos.y += (slot.y + 0.5) * this.scene.GRID_SIZE;
		return pos;
	}

	toGrid(pos: Phaser.Types.Math.Vector2Like): Slot {
		const x = pos.x - (this.x - this.width/2);
		const y = pos.y - (this.y - this.height/2);
		return new Slot(
			Phaser.Math.Clamp(Math.floor(x / this.scene.GRID_SIZE), 0, GRID_COLUMNS-1),
			Phaser.Math.Clamp(Math.floor(y / this.scene.GRID_SIZE), 0, GRID_ROWS-1)
		);
	}

	getRandomFreeSlot(): Slot | null {
		if (this.isBoardFull()) {
			return null;
		}

		while (true) {
			const slot = new Slot(randInt(0, GRID_COLUMNS-1), randInt(0, GRID_ROWS-1));
			if (!this.items.get(slot.toKey())) {
				return slot;
			}
		}
	}

	getClosestFreeSlot(targetSlot: Slot): Slot {
		if (this.isBoardFull()) {
			throw "Board full!";
		}

		let record = 100;
		let results: Slot[] = [];
		for (let cx = 0; cx < GRID_COLUMNS; cx++) {
			for (let cy = 0; cy < GRID_ROWS; cy++) {
				const slot = new Slot(cx, cy);
				if (!this.items.get(slot.toKey())) {
					let dist = targetSlot.distanceTo(slot);
					if (dist < record) {
						results = [];
						record = dist;
					}
					if (dist == record) {
						results.push(slot);
					}
				}
			}
		}

		return results[Math.floor(Math.random() * results.length)];
	}

	// Returns a map of the highest tier for each available category
	getMaxTierMap(): Partial<Record<ItemCategory, number>> {
		let map: Partial<Record<ItemCategory, number>> = {};

		this.items.forEach((item: Item) => {
			if (!item.blocked) {
				if (item.tier > (map[item.category] ?? 0)) {
					map[item.category] = item.tier;
				}
			}
		});

		return map;
	}

	// Return a list of available generator tiers
	getAvailableGeneratorLevels(): Partial<AvailableGeneratorLevels> {
		const levels: Partial<AvailableGeneratorLevels> = {};
		this.items.forEach(item => {
			if (item.blocked || !TASK_GENERATOR_CATEGORIES.some(category => category === item.category)) {
				return;
			}
			if (item.itemData.generator || item.itemData.dispenser) {
				const category = item.category as TaskGeneratorCategory;
				levels[category] = Math.max(levels[category] ?? 0, item.tier);
			}
		});
		return levels;
	}


	/* Tasks */

	findItems(category: ItemCategory, tier: number, mustBeVisible: boolean = true): Item[] {
		let result: Item[] = [];

		this.items.forEach((item: Item) => {
			if (item.category == category && item.tier == tier) {
				if (!mustBeVisible || !item.blocked) {
					result.push(item);
				}
			}
		});

		return result;
	}

	getTaskItems(task: Task): Item[][] {
		const used = new Set<Item>();
		return task.items.map(item => {
			const found = this.findItems(item.category, item.tier).filter(candidate => !used.has(candidate));
			found.slice(0, item.amount ?? 1).forEach(candidate => used.add(candidate));
			return found;
		});
	}

	checkTask(task: Task): TaskCheckResult {
		let success = true;
		let count: number[] = [];
		let found = this.getTaskItems(task);

		for (let i = 0; i < task.items.length; i++) {
			count[i] = found[i].length;
			if (found[i].length < (task.items[i].amount || 1)) {
				success = false;
			}
		}

		// Show green background for all cells with completed mission
		if (success) {
			found.forEach((taskItem, index) => {
				taskItem.forEach(item => {
					if (item.slot) {
						let cell = this.cells.get(item.slot.toKey());
						if (cell) {
							cell.setTint(COLOR.SUCCESS);
						}
					}
				});
			});
		}

		// Show checkmarks for all task related items found
		found.forEach((taskItem, index) => {
			taskItem.forEach(item => {
				item.showCheckmark(true);
			});
		});

		return { success, count };
	}

	checkTasks() {
		// Clear cell backgrounds
		this.cells.forEach(cell => {
			cell.setTint(COLOR.CELL);
		});
		this.items.forEach((item) => {
			item.showCheckmark(false);
			let cell = this.cells.get(item.slot.toKey());
			if (cell && !item.blocked) {
				if (item.drops?.length && !item.chargeBlock) {
					cell.setTint(COLOR.GENERATOR);
				} else if (item.itemData.dispenser && item.dispenserCharges > 0) {
					cell.setTint(COLOR.DISPENSER);
				}
			}
		});

		// Return list of successful tasks
		let result: TaskCheckResult[] = [];
		for (let task of this.tasks) {
			result.push(this.checkTask(task));
		}
		this.emit("checkTasks", result);
	}

	completeTask(task: Task) {
		if (!task || !this.checkTask(task).success) {
			return false;
		}

		let items = this.getTaskItems(task);

		// Remove task items
		for (let i = 0; i < task.items.length; i++) {
			for (let j = 0; j < (task.items[i].amount || 1); j++) {
				let item = items[i][j];

				this.spawnRing(item.x, item.y);
				this.items.delete(item.slot.toKey());
				item.destroy();
				if (this.selected == item) {
					this.selected = undefined;
				}
			}
		}

		this.dirty();
		return true;
	}

	updateTasks(tasks: Task[]) {
		this.tasks = tasks;
		this.emit("tasksChanged");
		this.checkTasks();
	}

	updateCellColors() {
		this.checkTasks();
	}

	spawnLevelUpReward(level: number) {
		console.log("TODO: Add level up reward to item queue");
		// let slot = this.getRandomFreeSlot();
		// if (slot) {
		// 	let maxTiers = this.getMaxTierMap();
		// 	let chestKey = "levelUpRewardChest";
		// 	if ((maxTiers.ruin ?? 0) > 3) {
		// 		chestKey = ["martChest", "ruinChest"][level%2];
		// 	}
		// 	if ((maxTiers.construction ?? 0) > 3) {
		// 		chestKey = ["martChest", "ruinChest", "constructionChest"][level%3];
		// 	}
		// 	let newItem = this.createItem(slot.x, slot.y, chestKey, 1);
		// 	if (newItem) {
		// 		newItem.setSpawn(new Phaser.Math.Vector2(this.scene.CX, this.scene.H));
		// 	}
		// }
		// else {
		// 	console.error("Unintended");
		// }
	}


	/* Utils */

	isBoardFull(): boolean {
		return this.items.size >= GRID_COLUMNS*GRID_ROWS;
	}

	dirty() {
		this.hintCache = null;
		this.checkTasks();
		this.emit("changed");
	}

	set selected(item: Item | undefined) {
		this._selected = item;
		this.selection.setVisible(this.visible && !!item);
		this.emit("selection", item);
	}

	get selected(): Item | undefined {
		return this._selected;
	}
}
