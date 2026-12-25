import { GameScene } from "@/scripts/scenes/GameScene";
import { COLOR } from "@/scripts/constants";
import { itemData } from "@/scripts/items";
import { colorToString } from "@/scripts/utils";
import { ItemCell } from "@/scripts/items/ItemCell";
import type { TaskId, TaskItem, TaskReward, TaskCheckResult } from "@/scripts/tasks";

interface TaskBubbleData {
	items?: TaskItem[];
	reward?: TaskReward[];
}

export class MapTaskBubble extends Phaser.GameObjects.Container {
	public scene: GameScene;

	private background: Phaser.GameObjects.Graphics;
	private title: Phaser.GameObjects.Text;
	private arrow: Phaser.GameObjects.Image;
	private taskBoxImages: ItemCell[] = [];
	private rewardBoxImages: ItemCell[] = [];
	private taskId?: TaskId;
	private task?: TaskBubbleData;
	private showRewards = false;
	private itemCount = 0;
	private rewardCount = 0;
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

		this.arrow = scene.add.image(0, 0, "arrow");
		this.arrow.setTint(COLOR.BORDER).setVisible(false);
		this.add(this.arrow);
	}

	setTask(taskId: TaskId, task: TaskBubbleData, showRewards = false) {
		if (this.taskId === taskId && this.task === task && this.showRewards === showRewards) return;
		this.taskId = taskId;
		this.task = task;
		this.showRewards = showRewards;
		this.title.setText(String(taskId));

		const rewards = showRewards ? task.reward ?? [] : [];
		this.itemCount = task.items?.length ?? 0;
		this.rewardCount = rewards.length;
		this.updateBoxes(this.taskBoxImages, task.items ?? []);
		this.updateBoxes(this.rewardBoxImages, rewards, true);
		this.arrow.setVisible(this.itemCount > 0 && this.rewardCount > 0);
		this.needsLayout = true;
	}

	private updateBoxes(boxes: ItemCell[], items: TaskReward[], reward = false) {
		items.forEach((item, index) => {
			if (!boxes[index]) {
				const box = new ItemCell(this.scene, 0, 0, 100, {
					color: COLOR.CELL,
					labels: { tier: true, count: true },
					interactive: false,
				});
				boxes.push(box);
				this.add(box);
			}
			const box = boxes[index];
			const tier = item.tier ?? 1;
			const amount = item.amount ?? 1;
			const data = itemData[item.category]?.[tier - 1];
			if (data) {
				box.setItem(data, { tier, count: reward ? amount : 0, maxCount: reward ? undefined : amount });
			} else {
				box.setUnknown();
			}
			box.setLabels({ count: !reward || amount !== 1 });
			box.setVisible(true);
		});
		for (let i = items.length; i < boxes.length; i++) {
			boxes[i].setVisible(false);
		}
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
		const showArrow = this.itemCount > 0 && this.rewardCount > 0;
		const arrowSize = showArrow ? 0.45 * size : 0;
		const boxCount = this.itemCount + this.rewardCount;
		const gapCount = Math.max(0, boxCount + (showArrow ? 1 : 0) - 1);
		const rowWidth = boxCount * size + arrowSize + gapCount * gap;

		this.title.setFontSize(0.16 * height);
		this.title.setPosition(0, -height / 2 + padding);
		this.width = Math.max(rowWidth, this.title.width) + 2 * padding;

		const boxes = [
			...this.taskBoxImages.slice(0, this.itemCount),
			...this.rewardBoxImages.slice(0, this.rewardCount),
		];
		let left = -rowWidth / 2;
		const y = -height / 2 + padding + titleHeight + size / 2;
		boxes.forEach((box, index) => {
			if (showArrow && index === this.itemCount) {
				this.arrow.setPosition(left + arrowSize / 2, y);
				this.arrow.setScale(arrowSize / this.arrow.width);
				left += arrowSize + gap;
			}
			box.setPosition(left + size / 2, y);
			box.resize(size, height / 100);
			left += size + gap;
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
