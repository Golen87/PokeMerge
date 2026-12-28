import { GameScene } from "@/scripts/scenes/GameScene";
import { COLOR } from "@/scripts/constants";
import { itemData } from "@/scripts/items";
import { Modal } from "@/scripts/ui/modals/Modal";
import { RoundRectangle } from "@/scripts/ui/elements/RoundRectangle";
import { TaskActionButton } from "@/scripts/ui/elements/TaskActionButton";
import { ItemCell } from "@/scripts/items/ItemCell";
import type { Task, TaskCheckResult, TaskId, TaskReward } from "@/scripts/tasks/TaskManager";
import { colorToString } from "@/scripts/utils";

const COLUMNS = 3;

export class TaskModal extends Modal {
	public taskId?: TaskId;

	private content: Phaser.GameObjects.Container;
	private taskName: Phaser.GameObjects.Text;
	private itemsBackground: RoundRectangle;
	private rewardsBackground: RoundRectangle;
	private itemsLabel: Phaser.GameObjects.Text;
	private rewardsLabel: Phaser.GameObjects.Text;
	private itemBoxes: ItemCell[] = [];
	private rewardBoxes: ItemCell[] = [];
	private actionButton: TaskActionButton;
	private layoutBounds?: Phaser.Geom.Rectangle;
	private layoutUnit = 1;

	constructor(scene: GameScene) {
		super(scene);
		this.title.setText("");

		this.content = scene.add.container(0, 0);
		this.add(this.content);

		this.itemsBackground = new RoundRectangle(
			scene,
			0,
			0,
			100,
			100,
			10,
			COLOR.PANEL,
		);
		this.rewardsBackground = new RoundRectangle(
			scene,
			0,
			0,
			100,
			100,
			10,
			COLOR.PANEL,
		);
		this.content.add([this.itemsBackground, this.rewardsBackground]);

		this.taskName = scene.addText({
			size: 40,
			weight: scene.weights.bold,
			color: "#000",
			origin: [0.5, 0]
		});
		this.taskName.setAlign("center");
		this.content.add(this.taskName);

		this.itemsLabel = scene.addText({
			size: 40,
			weight: scene.weights.bold,
			color: "#000",
			text: "Mission",
			origin: 0.5,
			outline: { solid: true },
		});
		this.content.add(this.itemsLabel);

		this.rewardsLabel = scene.addText({
			size: 40,
			weight: scene.weights.bold,
			color: "#000",
			text: "Rewards",
			origin: 0.5,
			outline: { solid: true },
		});
		this.content.add(this.rewardsLabel);

		this.actionButton = new TaskActionButton(
			scene,
			0,
			0,
			100,
			10,
			"Play",
		);
		this.actionButton.on("click", () => {
			if (
				!this.isOpen ||
				this.scene.itemDetailsModal.isOpen ||
				this.taskId === undefined
			) {
				return;
			}
			this.emit("button", this.taskId);
		});
		this.content.add(this.actionButton);
	}

	onScreenResize(bounds: Phaser.Geom.Rectangle, unit: number) {
		this.layoutBounds = bounds;
		this.layoutUnit = unit;

		const width = bounds.width - 4 * unit;
		const innerWidth = width - 16 * unit;
		let top = 8 * unit;

		this.taskName.setPosition(0, top);
		this.taskName.setFontSize(6 * unit);
		this.taskName.setWordWrapWidth(innerWidth);
		top += this.taskName.height + 7 * unit;

		top = this.resizeSection(
			this.itemsBackground,
			this.itemsLabel,
			this.itemBoxes,
			top,
			innerWidth,
			unit,
		);

		top = this.resizeSection(
			this.rewardsBackground,
			this.rewardsLabel,
			this.rewardBoxes,
			top + 7 * unit,
			innerWidth,
			unit,
		);

		const buttonHeight = 12 * unit;
		this.actionButton.resize(50 * unit, buttonHeight, unit);
		this.actionButton.setPosition(0, top + 8 * unit + buttonHeight / 2);

		const buttonOverhang = buttonHeight / 4;
		const height = this.actionButton.y + buttonHeight / 2 - buttonOverhang;
		const scale = Math.min(
			1,
			(bounds.height - 12 * unit) / (height + buttonOverhang),
		);
		this.width = width * scale;
		this.height = height * scale;
		this.content.setScale(scale);
		this.content.setPosition(bounds.centerX, bounds.centerY - this.height / 2);
		super.onScreenResize(bounds, unit * scale);
		if (this.title.width > this.width) {
			this.title.setFontSize(
				(10 * unit * scale * this.width) / this.title.width,
			);
		}
	}

	setTask(task: Task, result: TaskCheckResult) {
		this.taskId = task.id;
		this.taskName.setText(task.title);
		this.title.setText(task.location);
		this.rewardsLabel.setText(
			task.reward.length > 0 ? "Rewards" : "No rewards",
		);

		this.itemBoxes.forEach((box) => box.destroy());
		this.rewardBoxes.forEach((box) => box.destroy());
		this.itemBoxes = task.items.map((item) => this.createItemBox(item));
		this.rewardBoxes = task.reward.map((reward) =>
			this.createItemBox(reward, true),
		);
		this.updateTask(result);

		if (this.layoutBounds) {
			this.onScreenResize(this.layoutBounds, this.layoutUnit);
		}
	}

	updateTask(result?: TaskCheckResult) {
		const taskReady = result?.success ?? false;
		const itemsColor = taskReady ? COLOR.PANEL_SUCCESS : COLOR.PANEL;
		this.itemsBackground.setColor(itemsColor);
		this.itemsLabel.setStroke(colorToString(itemsColor), 2 * this.layoutUnit);
		this.actionButton.setText(taskReady ? "Complete" : "Merge");
		this.actionButton.setReady(taskReady);
		this.itemBoxes.forEach((box, index) => {
			box.setCount(result?.count[index] ?? 0);
			box.setTierBackgroundColor(itemsColor);
			box.setTierTextColor(taskReady ? 0xFFFFFF : COLOR.BORDER);
		});
	}

	update(time: number, delta: number) {
		super.update(time, delta);
		this.actionButton.update(time, delta);
		this.itemBoxes.forEach((box) => box.update(time, delta));
		this.rewardBoxes.forEach((box) => box.update(time, delta));
	}

	private createItemBox(item: TaskReward, reward = false): ItemCell {
		const box = new ItemCell(this.scene, 0, 0, 100, {
			tierBackgroundColor: COLOR.PANEL,
			labels: { tier: true, count: true },
		});
		const tier = item.tier ?? 1;
		const data = itemData[item.category]?.[tier - 1];
		if (!data) {
			box.setUnknown();
		} else {
			box.setItem(data, {
				tier: reward ? item.tier : tier,
				category: item.category,
				count: reward ? item.amount ?? 1 : 0,
				maxCount: reward ? undefined : item.amount ?? 1,
			});
			if (reward) {
				box.setLabels({ count: (item.amount ?? 1) !== 1 });
				// box.setExplored(gameState.isDiscovered(item.category, tier));
			}
		}
		box.on("showDetails", (category) => {
			if (this.isOpen && !this.scene.itemDetailsModal.isOpen) {
				this.emit("showDetails", category);
			}
		});
		this.content.add(box);
		return box;
	}

	private resizeSection(
		background: RoundRectangle,
		label: Phaser.GameObjects.Text,
		boxes: ItemCell[],
		top: number,
		width: number,
		unit: number,
	): number {
		label.setPosition(0, top);
		label.setFontSize(5.2 * unit);
		label.setStroke(colorToString(background.getColor()), 2 * unit);
		const bottom =
			this.resizeItems(
				boxes,
				top + label.height / 2 + 1 * unit,
				width - 8 * unit,
				unit,
			) +
			3 * unit;
		background.setPosition(0, (top + bottom) / 2);
		background.setWidth(width);
		background.setHeight(bottom - top);
		background.setRadius(3 * unit);
		return bottom;
	}

	private resizeItems(
		boxes: ItemCell[],
		top: number,
		width: number,
		unit: number,
	): number {
		const gap = 6 * unit;
		const size = Math.min(18 * unit, (width - (COLUMNS - 1) * gap) / COLUMNS);
		boxes.forEach((box, index) => {
			const row = Math.floor(index / COLUMNS);
			const column = index % COLUMNS;
			const columns = Math.min(COLUMNS, boxes.length - row * COLUMNS);
			const rowWidth = columns * size + (columns - 1) * gap;
			box.setPosition(
				-rowWidth / 2 + size / 2 + column * (size + gap),
				top + size / 2 + row * (size + gap),
			);
			box.resize(size, unit);
		});
		const rows = Math.ceil(boxes.length / COLUMNS);
		return top + rows * size + Math.max(0, rows - 1) * gap;
	}
}
