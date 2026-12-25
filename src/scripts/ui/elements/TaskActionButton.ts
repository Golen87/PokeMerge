import { COLOR } from "@/scripts/constants";
import { BaseScene } from "@/scripts/scenes/BaseScene";
import { colorToString, interpolateColor } from "@/scripts/utils";
import { RoundRectangle } from "@/scripts/ui/elements/RoundRectangle";
import { WideButton } from "@/scripts/ui/elements/WideButton";

export class TaskActionButton extends WideButton {
	private outline: RoundRectangle;
	private layoutUnit = 1;

	constructor(
		scene: BaseScene,
		x: number,
		y: number,
		width: number,
		height: number,
		text: string,
	) {
		super(scene, x, y, width, height, text, COLOR.SUCCESS);

		this.text.setColor("white");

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

	setReady(ready: boolean) {
		this.color = ready ? COLOR.SUCCESS : COLOR.CELL;
		this.bg.setColor(this.color);
		this.updateTextOutline();
	}

	override resize(width: number, height: number, unit: number = 1) {
		super.resize(width, height);
		this.layoutUnit = unit;
		this.bg.setRadius(0.4 * height);

		const outlineWidth = 1 * unit;
		this.outline.setWidth(width + 2 * outlineWidth);
		this.outline.setHeight(height + 2 * outlineWidth);
		this.outline.setRadius(0.4 * height + outlineWidth);
		this.updateTextOutline();
	}

	private updateTextOutline() {
		this.text.setStroke(
			colorToString(interpolateColor(0x000000, this.color, 0.5)),
			1.5 * this.layoutUnit,
		);
	}
}
