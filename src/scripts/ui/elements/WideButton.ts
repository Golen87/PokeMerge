import { BaseScene } from "@/scripts/scenes/BaseScene";
import { Button } from "@/scripts/ui/elements/Button";
import { RoundRectangle } from "@/scripts/ui/elements/RoundRectangle";
import { colorToString } from "@/scripts/utils";

export class WideButton extends Button {
	public scene: BaseScene;

	protected bg: RoundRectangle;
	protected text: Phaser.GameObjects.Text;
	protected color: number;

	constructor(scene: BaseScene, x: number, y: number, width: number, height: number, text: string, color: number) {
		super(scene, x, y);
		this.scene = scene;
		this.width = width;
		this.height = height;
		this.color = color;

		this.bg = new RoundRectangle(scene, 0, 0, width, height, height/2, color);
		this.add(this.bg);
		this.makeInteractive(this.bg, {
			hitArea: new Phaser.Geom.Rectangle(0, 0, this.bg.width, this.bg.height),
			hitAreaCallback: Phaser.Geom.Rectangle.Contains,
		});
		this.text = scene.addText({
			size: 0.5*height,
			weight: scene.weights.bold,
			color: "#000",
			text,
			origin: 0.5,
			outline: { solid: true },
		});
		this.add(this.text);
	}

	update(time, delta) {
		this.setScale(1.0 - 0.1 * this.holdSmooth);
		this.setAlpha(this.enabled ? 1.0 : 0.25);
		this.bg.setColor(this.enabled ? this.color : 0xC9AC7F);
	}

	resize(width: number, height: number) {
		this.width = width;
		this.height = height;

		this.bg.setRadius(height/2);
		this.bg.setWidth(width);
		this.bg.setHeight(height);
		const pad = height/4;
		this.bg.input!.hitArea.setTo(-pad, -pad, width+2*pad, height+2*pad);
		this.text.setFontSize(0.5*height);
	}

	setText(text: string) {
		this.text.setText(text);
	}

	setColor(color: number) {
		this.color = color;
		if (this.enabled) {
			this.bg.setColor(color);
		}
	}

	get enabled() {
		return this.bg.input!.enabled;
	}

	set enabled(value: boolean) {
		this.bg.input!.enabled = value;
	}

	// set color(value: number) {
		// this.bg.setColor(value);
	// }

	// set textColor(value: number) {
		// this.text.setColor(colorToString(value));
	// }
}
