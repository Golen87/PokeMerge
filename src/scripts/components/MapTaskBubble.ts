import { GameScene } from "../scenes/GameScene";
import { COLOR } from "../constants";
import { itemData } from "../items";
import { colorToString } from "../utils";
import { ItemCell } from "./ItemCell";
import type { Task, TaskCheckResult } from "./TaskManager";

export class MapTaskBubble extends Phaser.GameObjects.Container {
	public scene: GameScene;

	private background: Phaser.GameObjects.Graphics;
	private title: Phaser.GameObjects.Text;
	private taskBoxImages: ItemCell[] = [];
	private taskId?: string;
	private task?: Task;
	private itemCount = 0;
	private needsLayout = true;

	constructor(scene: GameScene) {
		super(scene, 0, 0);
		this.scene = scene;

		this.background = scene.add.graphics();
		this.add(this.background);

		this.title = scene.addText({
			size: 16,
			weight: scene.weights.bold,
			color: colorToString(COLOR.BORDER),
			origin: [0.5, 0],
		});
		this.add(this.title);
	}

	setTask(taskId: string) {
		const task = this.scene.task.getTask(taskId);
		if (this.taskId === taskId && this.task === task) return;
		this.taskId = taskId;
		this.task = task;
		this.title.setText(taskId);

		// Check the ID as well so arbitrary strings such as "constructor" stay unknown.
		const items = task?.id === taskId ? task.items : [undefined];
		this.itemCount = items.length;

		items.forEach((item, index) => {
			if (!this.taskBoxImages[index]) {
				const box = new ItemCell(this.scene, 0, 0, 100, {
					color: COLOR.CELL,
					labels: { tier: true, count: true },
					interactive: false,
				});
				this.taskBoxImages.push(box);
				this.add(box);
			}
			const box = this.taskBoxImages[index];
			const data = item && itemData[item.category]?.[item.tier - 1];
			if (item && data) {
				box.setItem(data, { tier: item.tier, maxCount: item.amount ?? 1 });
			} else {
				box.setUnknown();
			}
			box.setVisible(true);
		});
		for (let i = this.itemCount; i < this.taskBoxImages.length; i++) {
			this.taskBoxImages[i].setVisible(false);
		}
		this.needsLayout = true;
	}

	updateTask(result?: TaskCheckResult) {
		for (let i = 0; i < this.itemCount; i++) {
			this.taskBoxImages[i].setCount(result?.count[i] ?? 0);
		}
	}

	resize(height: number) {
		if (!this.needsLayout && this.height === height) return;
		this.height = height;

		const padding = 0.08 * height;
		const gap = 0.06 * height;
		const titleHeight = 0.22 * height;
		const size = height - 2 * padding - titleHeight;
		const rowWidth = this.itemCount * size + Math.max(0, this.itemCount - 1) * gap;

		this.title.setFontSize(0.16 * height);
		this.title.setPosition(0, -height / 2 + padding);
		this.width = Math.max(rowWidth, this.title.width) + 2 * padding;

		this.taskBoxImages.slice(0, this.itemCount).forEach((box, index) => {
			box.setPosition(-rowWidth / 2 + size / 2 + index * (size + gap),
				-height / 2 + padding + titleHeight + size / 2);
			box.resize(size, height / 100);
		});

		const border = 0.02 * height;
		const radius = 0.1 * height;
		const tailWidth = 0.09 * height;
		const tailHeight = 0.12 * height;
		this.background.clear();
		this.background.fillStyle(COLOR.BORDER);
		this.background.fillRoundedRect(-this.width / 2 - border, -height / 2 - border,
			this.width + 2 * border, height + 2 * border, radius + border);
		this.background.fillTriangle(-tailWidth - border, height / 2 - border,
			tailWidth + border, height / 2 - border, 0, height / 2 + tailHeight + border);
		this.background.fillStyle(COLOR.GRID);
		this.background.fillRoundedRect(-this.width / 2, -height / 2, this.width, height, radius);
		this.background.fillTriangle(-tailWidth, height / 2 - border,
			tailWidth, height / 2 - border, 0, height / 2 + tailHeight);

		this.needsLayout = false;
	}

	placeAbove(x: number, top: number) {
		// Leave room for the downward pointer and a small gap above the node.
		this.setPosition(x, top - this.height / 2 - 0.18 * this.height);
	}
}
