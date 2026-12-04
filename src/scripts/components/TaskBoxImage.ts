import { GameScene } from "../scenes/GameScene";
import { Button } from "./Button";
import type ItemData from "../items/ItemData";
import type { ItemCategory } from "../items";
import { COLOR } from "../constants";

export class TaskBoxImage extends Button {
	public scene: GameScene;

	public size: number;
	private background: Phaser.GameObjects.Image;
	private image: Phaser.GameObjects.Image;
	private countText: Phaser.GameObjects.Text;
	private tierText: Phaser.GameObjects.Text;
	private itemData?: ItemData;
	private maxCount: number;
	private cellColor: number;
	private detailsCategory?: ItemCategory;

	constructor(scene: GameScene, x: number, y: number, size: number, cellColor = COLOR.BUTTON) {
		super(scene, x, y);
		this.scene = scene;
		this.size = size;
		this.cellColor = cellColor;

		this.background = scene.add.image(0, 0, "cell");
		this.background.setTint(0xAAAAAA);
		this.background.setAlpha(0.5);
		this.add(this.background);

		this.image = scene.add.image(0, 0, "selection");
		this.image.setScale(size / this.image.width);
		this.add(this.image);

		this.tierText = scene.createText(-size/2, -size/2, 0.2*size, scene.weights.bold, "#000", "lvl");
		this.tierText.setOrigin(0);
		this.add(this.tierText);

		this.countText = scene.createText(size/2, size/2, 0.25*size, scene.weights.bold, "#000", "0/1");
		this.countText.setOrigin(1);
		this.add(this.countText);

		this.on("click", () => {
			if (this.detailsCategory) {
				this.emit("showDetails", this.detailsCategory);
			}
		});
	}


	resize(size: number, unit: number) {
		this.size = size;

		this.background.setScale(size / this.background.width);

		this.tierText.x = -size/2;
		this.tierText.y = -size/2;
		this.tierText.setFontSize(size/5);
		this.tierText.setStroke("#FFF", size/5/4);

		this.countText.x = size/2;
		this.countText.y = size/2;
		this.countText.setFontSize(size/4);
		this.countText.setStroke("#FFF", size/4/4);

		this.updateImage();
	}

	setItem(itemData: ItemData, tier: number, maxCount: number, category?: ItemCategory) {
		this.itemData = itemData;
		this.detailsCategory = category;
		if (category && !this.background.input) {
			this.makeInteractive(this.background);
		}
		if (this.background.input) { this.background.input.enabled = !!category; }
		this.updateImage();

		this.tierText.setVisible(true);
		this.countText.setVisible(true);
		this.tierText.setText(`lvl. ${tier}`);
		this.maxCount = maxCount;
		this.setCount(0);
	}

	setReward(itemData: ItemData, tier: number | undefined, amount: number, category: ItemCategory) {
		this.setItem(itemData, tier ?? 1, amount, category);
		this.tierText.setVisible(tier !== undefined);
		this.countText.setText(`×${amount}`);
	}

	setUnknown() {
		this.itemData = undefined;
		this.detailsCategory = undefined;
		if (this.background.input) { this.background.input.enabled = false; }
		this.updateImage();
		this.tierText.setVisible(false);
		this.countText.setVisible(false);
		this.background.setTint(this.cellColor);
	}

	updateImage() {
		if (this.itemData) {
			this.image.setTexture(this.itemData.key);
			this.image.clearTint();
			this.image.setAlpha(1);
			this.image.setScale((this.itemData.scale || 1.0) * this.size / this.image.width);
			let h = Math.max(this.image.width, this.image.height);
			let origY = 1 - this.image.width / h / 2;
			this.image.setOrigin(0.5, origY);
		} else {
			this.image.setTexture("question");
			this.image.setTint(0x000000);
			this.image.setAlpha(0.5);
			this.image.setOrigin(0.5);
			this.image.setScale(this.size / Math.max(this.image.width, this.image.height));
		}
	}

	setCount(amount: number) {
		let success = (amount >= this.maxCount);
		amount = Math.min(amount, this.maxCount);

		this.countText.setText(`${amount}/${this.maxCount}`);
		this.background.setTint(success ? COLOR.SUCCESS : this.cellColor);
	}
}
