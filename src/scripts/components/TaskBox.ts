import { GameScene } from "../scenes/GameScene";
import { Button } from "./Button";
import { RoundRectangle } from "./RoundRectangle";
import { ItemCell } from "./ItemCell";
import { TaskActionButton } from "./TaskActionButton";
import { itemData } from "../items";
import { colorToString } from "../utils";
import { COLOR } from "../constants";
import { Task, TaskId } from "./TaskManager";

export class TaskBox extends Button {
	public scene: GameScene;

	private background: RoundRectangle;
	private title: Phaser.GameObjects.Text;

	private taskBoxImages: ItemCell[];
	private goButton: TaskActionButton;

	private taskId: TaskId;
	private taskItemCount: number;

	constructor(scene: GameScene, x: number, y: number, width: number, height: number) {
		super(scene, x, y);
		this.scene = scene;

		this.background = new RoundRectangle(scene, 0, 0, width, height, 25, COLOR.PANEL);
		this.add(this.background);

		this.title = scene.addText({
			size: 26,
			weight: scene.weights.bold,
			color: "#000",
			text: "Title",
			origin: [0, 0.5],
			outline: { solid: true },
		});
		this.add(this.title);

		this.taskItemCount = 0;
		this.taskBoxImages = [];
		for (let i = 0; i < 5; i++) {
			let image = new ItemCell(scene, 0, 0.1*height, 100, {
				color: COLOR.BUTTON,
				labels: { tier: true, count: true },
			});
			image.setVisible(false);
			image.on("showDetails", category => this.emit("showDetails", category));
			this.add(image);
			this.taskBoxImages.push(image);
		}

		this.goButton = new TaskActionButton(scene, 0, 0, 100, 40, "Go");
		this.goButton.on("click", () => this.emit("selectTask", this.taskId));
		this.add(this.goButton);

		this.makeInteractive(this.background);
		this.on("click", () => {
			this.emit("selectTask", this.taskId);
		});
	}

	update(time, delta) {
		this.setScale(1.0 - 0.1 * this.holdSmooth);
		this.taskBoxImages.forEach((box) => box.update(time, delta));
		this.goButton.update(time, delta);
	}


	resize(bounds: Phaser.Geom.Rectangle, unit: number) {
		this.width = bounds.width;
		this.height = bounds.height;

		this.background.setRadius(2*unit);
		this.background.setWidth(this.width);
		this.background.setHeight(this.height);
		this.background.input!.hitArea.setTo(0, 0, this.width, this.height);

		const buttonWidth = 16*unit;
		const buttonHeight = 8*unit;
		this.goButton.resize(buttonWidth, buttonHeight, unit);
		this.goButton.setPosition(
			// bounds.right - 2*unit - buttonWidth/2,
			bounds.right - 0.4 * buttonWidth,
			bounds.bottom - 0.25 * buttonHeight
		);

		const inner = new Phaser.Geom.Rectangle(
			bounds.left + 3*unit,
			bounds.top + 3*unit,
			bounds.width - 6*unit,
			bounds.height - 6*unit
		);

		// const size = 0.6 * height;

		const boxSize = inner.height;
		const boxSep = 3*unit;
		this.taskBoxImages.forEach((boxImage, index) => {
			boxImage.x = inner.centerX + (index-2)*boxSize/2 + (index-2)*boxSep;
			boxImage.y = inner.centerY;
			boxImage.resize(boxSize, unit);
		});

		this.title.x = inner.left;
		this.title.y = bounds.top;
		this.title.setFontSize(4*unit);
		this.title.setStroke(colorToString(this.background.getColor()), 2*unit);
	}

	getWhichBoxes(itemCount) {
		switch (itemCount) {
			case 1:
				return [2];
			case 2:
				return [1, 3];
			case 3:
				return [0, 2, 4];
			default:
				console.error("Unintended");
				return [2];
		}
	}

	setTask(task: Task) {
		this.title.setText(`${task.location} — ${task.name}`);
		this.taskId = task.id;
		this.taskItemCount = task.items.length;

		this.taskBoxImages.forEach((image) => {
			image.setVisible(false);
		});

		const boxesToUse = this.getWhichBoxes(this.taskItemCount);
		boxesToUse.forEach((boxIndex, itemIndex) => {
			const box = this.taskBoxImages[boxIndex];
			let item = task.items[itemIndex];

			const data = itemData[item.category]?.[item.tier - 1];
			if (!data) {
				return console.error(`Item not found: ${item.category}:${item.tier}`);
			}

			box.setVisible(true);
			box.setItem(data, { tier: item.tier, maxCount: item.amount || 1, category: item.category });
		});
	}

	updateTask(success: boolean, count: number[]) {
		console.assert(this.taskBoxImages.length >= count.length);

		const boxesToUse = this.getWhichBoxes(this.taskItemCount);
		boxesToUse.forEach((boxIndex, itemIndex) => {
			const box = this.taskBoxImages[boxIndex];
			box.setCount(count[itemIndex]);
		});

		this.background.setColor(success ? COLOR.PANEL_SUCCESS : COLOR.PANEL);
		this.title.setStroke(colorToString(this.background.getColor()), 2*this.scene.layout.unit);
	}
}
