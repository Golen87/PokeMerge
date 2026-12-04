import { COLOR } from "../constants";
import { BaseScene } from "../scenes/BaseScene";
import { colorToString, interpolateColor } from "../utils";
import { RoundRectangle } from "./RoundRectangle";
import { WideButton } from "./WideButton";

export class TaskActionButton extends WideButton {
	private outline: RoundRectangle;
	private label: Phaser.GameObjects.Text;

	constructor(
		scene: BaseScene,
		x: number,
		y: number,
		width: number,
		height: number,
		text: string,
	) {
		super(scene, x, y, width, height, text, COLOR.SUCCESS);

		this.label = this.list.find(
			(child) => child instanceof Phaser.GameObjects.Text,
		)!;
		this.label.setColor("white");

		this.outline = new RoundRectangle(
			scene,
			0,
			0,
			width,
			height,
			0,
			COLOR.MODAL,
		);
		this.addAt(this.outline, 0);
		this.resize(width, height);
	}

	override resize(width: number, height: number, unit: number = 1) {
		super.resize(width, height);
		this.bg.setRadius(0.4 * height);

		const outlineWidth = 1 * unit;
		this.outline.setWidth(width + 2 * outlineWidth);
		this.outline.setHeight(height + 2 * outlineWidth);
		this.outline.setRadius(0.4 * height + outlineWidth);
		this.label.setStroke(
			colorToString(interpolateColor(0x000000, this.color, 0.5)),
			1.5 * unit,
		);
	}
}
