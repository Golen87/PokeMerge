import { GameScene } from "@/scripts/scenes/GameScene";
import { gameState } from "@/scripts/GameState";
import { Button } from "@/scripts/ui/elements/Button";
import { ItemImage } from "@/scripts/items/ItemImage";
import { RoundRectangle } from "@/scripts/ui/elements/RoundRectangle";
import { COLOR, DEPTH } from "@/scripts/constants";
import { Task } from "@/scripts/components/TaskManager";
import type { TaskCheckResult } from "@/scripts/components/TaskManager";

export class NavigationPanel extends Phaser.GameObjects.Container {
	public scene: GameScene;

	public debug: Phaser.GameObjects.Graphics;
	private mapActive = false;

	private taskButton: Button;
	private taskIcon: Phaser.GameObjects.Image;
	private taskCountPill: RoundRectangle;
	private taskCount: Phaser.GameObjects.Text;
	private taskCountCheckmark: Phaser.GameObjects.Image;

	private inventoryButton: Button;
	private inventoryIcon: Phaser.GameObjects.Image;

	private mapButton: Button;
	private mapIcon: Phaser.GameObjects.Image;

	private pokedexButton: Button;
	private pokedexIcon: Phaser.GameObjects.Image;

	private queueButton: Button;
	private queueIcon: ItemImage;
	private queueCountPill: RoundRectangle;
	private queueCount: Phaser.GameObjects.Text;
	private visibleQueueCount = 0;
	private pendingQueueItems = 0;

	private hintTween: Phaser.Tweens.Tween;
	private hintAnimation: number;

	private cutsceneProgress = 0;

	constructor(scene: GameScene) {
		super(scene, 0, 0);
		this.scene = scene;
		scene.add.existing(this);


		this.hintAnimation = 1;


		this.debug = this.scene.add.graphics();
		this.add(this.debug);


		/* Task list button */

		this.taskButton = new Button(this.scene, 0, 0);
		this.add(this.taskButton);
		this.taskIcon = this.scene.add.image(0, 0, "gymleadernotes");
		this.taskButton.add(this.taskIcon);
		this.taskButton.makeInteractive(this.taskIcon);
		this.taskButton.on("click", () => {
			this.emit("tasks");
		});

		this.taskCountPill = new RoundRectangle(this.scene, 0, 0, 100, 100, 25, 0xFFFFFF);
		this.taskButton.add(this.taskCountPill);

		this.taskCount = this.scene.addText({
			size: 40,
			weight: this.scene.weights.bold,
			color: "#000",
			text: "0",
			origin: 0.5,
		});
		this.taskButton.add(this.taskCount);

		this.taskCountCheckmark = this.scene.add.image(0, 0, "checkmark_inv");
		this.taskButton.add(this.taskCountCheckmark);


		/* Inventory button */

		this.inventoryButton = new Button(this.scene, 0, 0);
		this.add(this.inventoryButton);
		this.inventoryIcon = this.scene.add.image(0, 0, "eject_pack");
		this.inventoryButton.add(this.inventoryIcon);
		this.inventoryButton.makeInteractive(this.inventoryIcon);
		this.inventoryButton.on("click", () => {
			this.emit("inventory");
		});


		/* Map button */
	
		this.mapButton = new Button(this.scene, 0, 0);
		this.add(this.mapButton);
		this.mapIcon = this.scene.add.image(0, 0, "town_map");
		this.mapButton.add(this.mapIcon);
		this.mapButton.makeInteractive(this.mapIcon);
		this.mapButton.on("click", () => {
			this.emit("map");
		});


		/* Pokedex button */
	
		this.pokedexButton = new Button(this.scene, 0, 0);
		this.add(this.pokedexButton);
		this.pokedexIcon = this.scene.add.image(0, 0, "pokedex");
		this.pokedexButton.add(this.pokedexIcon);
		this.pokedexButton.makeInteractive(this.pokedexIcon);
		this.pokedexButton.on("click", () => {
			this.emit("pokedex");
		});


		/* Item queue button */

		this.queueButton = new Button(this.scene, 0, 0);
		this.add(this.queueButton);
		this.queueIcon = new ItemImage(this.scene, 0, 0, 1);
		this.queueButton.setVisible(false);
		this.queueButton.add(this.queueIcon);
		this.queueButton.makeInteractive(this.queueIcon);
		this.queueButton.on("click", () => {
			this.emit("queue");
		});

		this.queueCountPill = new RoundRectangle(this.scene, 0, 0, 100, 100, 25, 0xFFFFFF);
		this.queueButton.add(this.queueCountPill);

		this.queueCount = this.scene.addText({
			size: 40,
			weight: this.scene.weights.bold,
			color: "#000",
			text: "0",
			origin: 0.5,
		});
		this.queueButton.add(this.queueCount);

		gameState.on("queueChanged", this.updateQueue, this);
		this.updateQueue();
	}

	onScreenResize(bounds: Phaser.Geom.Rectangle, unit: number, isVertical: boolean) {
		this.width = bounds.width - 2*unit;
		this.height = bounds.height - 2*unit;

		const buttonRects = this.getButtonRects(bounds, unit, isVertical);
		
		
		// Resize task list button
		
		const task = buttonRects[1];
		this.taskButton.x = task.centerX;
		this.taskButton.y = task.centerY;
		this.taskIcon.setScale(task.width / this.taskIcon.width);

		const w = this.taskIcon.width;
		const k = 0.1 * w;
		this.taskIcon.input!.hitArea.setTo(-k, -k, w+2*k, w+2*k);

		this.taskCountPill.x = task.width * 5/16;
		this.taskCountPill.y = task.height * 5/16;
		this.taskCountPill.setRadius(1.75*unit);
		this.taskCountPill.setWidth(5.5*unit);
		this.taskCountPill.setHeight(0); // Make radius determine height
		this.taskCount.setPosition(this.taskCountPill.x + (this.taskCountCheckmark.visible ? -.4*unit : 0), this.taskCountPill.y);
		this.taskCount.setFontSize(2.5*unit);
		this.taskCountCheckmark.setPosition(this.taskCountPill.x + 2.3*unit, this.taskCountPill.y);
		this.taskCountCheckmark.setScale(3.5*unit / this.taskCountCheckmark.width);


		// Resize inventory button

		const inventory = buttonRects[3];
		this.inventoryButton.x = inventory.centerX;
		this.inventoryButton.y = inventory.centerY;
		this.inventoryIcon.setScale(1.0 * inventory.width / this.inventoryIcon.width);


		// Resize map button

		const map = buttonRects[0];
		this.mapButton.x = map.centerX;
		this.mapButton.y = map.centerY;
		this.mapIcon.setScale(1.2 * map.width / this.mapIcon.width);


		// Resize pokedex button

		const pokedex = buttonRects[4];
		this.pokedexButton.x = pokedex.centerX;
		this.pokedexButton.y = pokedex.centerY;
		this.pokedexIcon.setScale(1.2 * pokedex.width / this.pokedexIcon.width);


		// Resize queue button

		const queue = buttonRects[2];
		this.queueButton.width = queue.width;
		this.queueButton.x = queue.centerX;
		this.queueButton.y = queue.centerY;
		this.queueIcon.resize(1.2 * queue.width);

		this.queueCountPill.x = queue.width * 5/16;
		this.queueCountPill.y = queue.height * 5/16;
		this.queueCountPill.setRadius(1.75*unit);
		this.queueCountPill.setWidth(5.5*unit);
		this.queueCountPill.setHeight(0); // Make radius determine height
		this.queueCount.setPosition(this.queueCountPill.x, this.queueCountPill.y);
		this.queueCount.setFontSize(2.5*unit);

		// Button backgrounds

		this.debug.clear();
		this.debug.fillStyle(0x000000, this.mapActive ? 0.5 : 0.2);
		buttonRects.forEach(rect => {
			this.debug.fillCircle(
				rect.centerX,
				rect.centerY,
				rect.width/2.5 * (this.mapActive ? 1.5 : 1)
			);
		});

		this.setCutsceneProgress(this.cutsceneProgress);
	}

	setCutsceneProgress(progress: number) {
		if (!this.scene || this.isDestroyed) { return; }
		this.cutsceneProgress = progress;
		this.y = 0.25 * this.height * progress;
		this.setAlpha(1 - progress);
	}

	update(time, delta) {
		let taskScale = 1.0;
		taskScale -= 0.1 * this.taskButton.holdSmooth;
		taskScale *= this.hintAnimation;
		this.taskButton.setScale(taskScale);

		let inventoryScale = 1.0 - 0.1 * this.inventoryButton.holdSmooth;
		this.inventoryButton.setScale(inventoryScale);

		let mapScale = 1.0 - 0.1 * this.mapButton.holdSmooth;
		this.mapButton.setScale(mapScale);

		let pokedexScale = 1.0 - 0.1 * this.pokedexButton.holdSmooth;
		this.pokedexButton.setScale(pokedexScale);

		let queueScale = 1.0 - 0.1 * this.queueButton.holdSmooth;
		this.queueButton.setScale(queueScale);
	}


	getButtonRects(bounds: Phaser.Geom.Rectangle, unit: number, isVertical: boolean): Phaser.Geom.Rectangle[] {
		const rects: Phaser.Geom.Rectangle[] = [];

		for (let i = 0; i < 5; i++) {

			if (isVertical) {
				const size = this.height;
				const sep = (this.width - 5*size) / 4;
				rects.push(new Phaser.Geom.Rectangle(
					bounds.left + i*size + i*sep + unit,
					bounds.top + 0*unit,
					size,
					size
				));
			}
			else {
				const size = this.width;
				const sep = 4*unit;
				rects.push(new Phaser.Geom.Rectangle(
					bounds.left + 0*unit,
					bounds.centerY - (i-5/2+1)*size - (i-5/2+0.5)*sep,
					size,
					size
				));
			}
		}
		return rects;
	}

	updateTasks(tasks: Task[]) {
		this.taskCount.setText(tasks.length.toString());
	}

	visualizeTasks(result: TaskCheckResult[]) {
		const anyTasksCompleted = result.some(task => task.success);

		if (anyTasksCompleted && !this.hasTaskCompleted) {
			this.showHint();
			// Do circle animation
		}
		else if (!anyTasksCompleted && this.hasTaskCompleted) {
			this.clearTweens();
		}

		this.taskCountPill.setColor(anyTasksCompleted ? COLOR.SUCCESS : 0xFFFFFF);
		this.taskCount.setColor(anyTasksCompleted ? "#FFF" : "#000");
		this.taskCountCheckmark.setVisible(anyTasksCompleted);
	}

	get hasTaskCompleted(): boolean {
		return this.taskCountCheckmark.visible;
	}

	clearTweens() {
		if (this.hintTween) {
			this.hintTween.stop();
			this.hintAnimation = 1;
		}
	}

	showHint() {
		this.clearTweens();

		this.hintTween = this.scene.tweens.add({
			targets: this,
			hintAnimation: { from: 1, to: 1+.35/2 },
			yoyo: true,
			ease: 'Sine.Out',
			duration: 300,
			repeat: 1,
			onComplete: () => {
				if (this.scene) {
					this.hintTween = this.scene.tweens.add({
						targets: this,
						hintAnimation: { from: 1, to: 1+.15/2 },
						yoyo: true,
						ease: 'Sine.Out',
						duration: 200,
						onComplete: () => {
							if (this.scene) {
								this.hintTween = this.scene.tweens.add({
									targets: this,
									hintAnimation: { from: 1, to: 1+.03/2 },
									yoyo: true,
									ease: 'Sine.Out',
									duration: 100
								});
							}
						}
					});
				}
			}
		});
	}

	deferQueueCollection(amount: number) {
		this.pendingQueueItems += amount;
	}

	collectQueueItem() {
		if (this.pendingQueueItems <= 0) { return; }
		this.pendingQueueItems--;
		this.updateQueue();
	}

	clearQueueCollections() {
		this.pendingQueueItems = 0;
		this.updateQueue();
	}

	private updateQueue() {
		if (!this.scene || this.isDestroyed) { return; }
		const count = Math.max(0, gameState.queuedItemCount - this.pendingQueueItems);
		const item = count > 0 ? gameState.nextQueuedItem : undefined;
		const added = count > this.visibleQueueCount;
		this.visibleQueueCount = count;
		this.queueCountPill.setVisible(count >= 2);
		this.queueCount.setText(count.toString()).setVisible(count >= 2);

		if (item) {
			this.queueIcon.setItem(item.category, item.tier);
			this.queueButton.setVisible(true);
			this.scene.particles.showSun(this, this.queueButton, () => this.queueButton.width, this);
			if (added) {
				this.queueButton.hold = true;
				this.queueButton.hold = false;
			}
		}
		else {
			this.queueButton.setVisible(false);
			this.scene.particles.hideSun(this);
		}
	}

	getQueueItemPosition(): { x: number, y: number } {
		return {
			x: this.x + this.queueButton.x,
			y: this.y + this.queueButton.y
		};
	}

	isInventoryDropTarget(position: Phaser.Types.Math.Vector2Like): boolean {
		return this.visible && this.inventoryIcon.getBounds().contains(position.x, position.y);
	}

	setInventoryActive(value: boolean) {
		this.inventoryIcon.setFlipX(value);
	}

	setMapActive(value: boolean) {
		this.mapActive = value;
		this.setDepth(value ? DEPTH.MAP_NAVIGATION : DEPTH.NAVIGATION);
	}

	destroy(fromScene?: boolean) {
		if (!this.scene) { return; }
		gameState.off("queueChanged", this.updateQueue, this);
		this.scene.particles.clearSun(this);
		super.destroy(fromScene);
	}
}
