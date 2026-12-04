import { GameScene } from "../scenes/GameScene";
import type ItemData from "../items/ItemData";
import { COLOR } from "../constants";
import { colorToString } from "../utils";
import { ItemImage } from "./ItemImage";

export class InfoItemPreview extends Phaser.GameObjects.Container {
	public scene: GameScene;
	public size: number;

	private bg: Phaser.GameObjects.Image;
	private image: ItemImage;
	private text: Phaser.GameObjects.Text;

	constructor(
		scene: GameScene,
		x: number,
		y: number,
		size: number,
		radius: number,
		color: number,
		showTier = false,
	) {
		super(scene, x, y);
		this.scene = scene;
		this.size = size;

		this.bg = scene.add.image(0, 0, "cell");
		this.bg.setTint(color);
		this.bg.setInteractive({ useHandCursor: true })
			.on("pointerdown", () => this.emit("click"), this);
		this.add(this.bg);

		this.image = new ItemImage(scene, 0, 0, size);
		this.add(this.image);

		this.text = scene.createText(
			0,
			0,
			1,
			scene.weights.bold,
			colorToString(COLOR.BORDER),
			"0",
		);
		this.text.setOrigin(0.5, 0);
		this.text.setAlpha(0.6);
		this.text.setVisible(showTier);
		this.add(this.text);
	}

	resize(size: number, unit: number) {
		this.size = size;

		this.bg.setScale(size / this.bg.width);

		this.text.x = 0;
		this.text.y = 0.52 * size;
		this.text.setFontSize(0.2 * size);

		this.image.resize(size);
	}

	setImage(itemData: ItemData) {
		this.image.setItemData(itemData);
		this.setVisible(true);
	}

	setTier(tier: number) {
		this.text.setText(tier.toString());
	}

	setExplored(discovered: boolean) {
		this.image.setTint(discovered ? 0xffffff : 0);
		this.image.setAlpha(discovered ? 1.0 : 0.5);
	}
}
