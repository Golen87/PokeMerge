import { FONT_FAMILY } from "../constants";
import { OutlinedText } from "@/scripts/ui/elements/OutlinedText";

export enum Weights {
	thin = "100",
	light = "300",
	regular = "400",
	bold = "700",
	black = "900"
}

export interface TextOptions {
	fontFamily?: string;
	x?: number;
	y?: number;
	size?: number;
	weight?: number | string;
	color?: string;
	alpha?: number;
	origin?: number | [number, number];
	text?: string;
	padding?: number;
	outline?: {
		color?: string;
		thickness?: number;
		// Layer strokes to prevent gaps in very thick outlines.
		solid?: boolean;
	};
}

export class BaseScene extends Phaser.Scene {
	public readonly weights = Weights;

	// Start a camera fade effect to a specific color
	fade(fadeOut: boolean, time: number, hexColor: number) {
		let c = Phaser.Display.Color.ColorToRGBA(hexColor);
		this.cameras.main.fadeEffect.start(fadeOut, time, c.r, c.g, c.b);
	}

	// Start a white camera flash effect
	flash(time: number, hexColor: number=0xFFFFFF) {
		let c = Phaser.Display.Color.ColorToRGBA(hexColor);
		this.cameras.main.flashEffect.start(time, c.r, c.g, c.b);
	}

	// Creates a timer event
	addEvent(delay: number, callback: () => void, callbackScope: any=this): Phaser.Time.TimerEvent {
		return this.time.addEvent({delay, callback, callbackScope});
	}

	// Creates Phaser text object
	addText({
		fontFamily = `${FONT_FAMILY}, sans-serif`,
		x = 0,
		y = 0,
		size = 20,
		weight = Weights.regular,
		color = "#FFF",
		alpha = 1,
		origin = 0,
		text = "",
		padding = 0,
		outline,
	}: TextOptions = {}): Phaser.GameObjects.Text {
		const Text = outline?.solid ? OutlinedText : Phaser.GameObjects.Text;
		const [originX, originY] = Array.isArray(origin) ? origin : [origin, origin];
		return this.add.existing(new Text(this, x, y, text, {
			fontFamily,
			fontSize: Math.max(size, 1) + "px",
			fontStyle: weight.toString(),
			color,
			stroke: outline?.color ?? "#FFF",
			strokeThickness: outline?.thickness ?? 0,
		}))
			.setAlpha(alpha)
			.setLineSpacing(0.4*size)
			.setPadding(padding)
			.setOrigin(originX, originY);
	}

	// The image keeps its aspect ratio, but is resized to fit within the given dimension
	fitToScreen(image: Phaser.GameObjects.Image): void {
		image.setScale(Math.max(this.W / image.width, this.H / image.height));
	}

	// The image keeps its aspect ratio and fills the given dimension. The image will be clipped to fit
	containToScreen(image: Phaser.GameObjects.Image): void {
		image.setScale(Math.min(this.W / image.width, this.H / image.height));
	}


	// Returns width of screen
	get W(): number {
		return this.cameras.main.displayWidth;
	}

	// Returns height of screen
	get H(): number {
		return this.cameras.main.displayHeight;
	}

	// Returns horizontal center of screen
	get CX(): number {
		return this.cameras.main.centerX;
	}

	// Returns vertical center of screen
	get CY(): number {
		return this.cameras.main.centerY;
	}
}
