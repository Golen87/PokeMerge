import { BaseScene } from "@/scripts/scenes/BaseScene";

const TEXTURE_KEY = "round_rectangle";
const TEXTURE_RADIUS = 128;
const TEXTURE_SIZE = 512;
const UV_CUTS = [0, TEXTURE_RADIUS / TEXTURE_SIZE, 1 - TEXTURE_RADIUS / TEXTURE_SIZE, 1];

export class RoundRectangle extends Phaser.GameObjects.NineSlice {
	constructor(scene: BaseScene, x: number, y: number, width: number, height: number, radius: number, color: number, alpha: number=1.0) {
		// Nonzero initial cuts select nine-slice mode, including when the requested radius is zero.
		super(scene, x, y, TEXTURE_KEY, undefined, Math.max(width, 2 * radius), Math.max(height, 2 * radius),
			TEXTURE_RADIUS, TEXTURE_RADIUS, TEXTURE_RADIUS, TEXTURE_RADIUS);
		scene.add.existing(this);
		this.setRadius(radius);
		this.setColor(color);
		this.setAlpha(alpha);
	}

	setWidth(value: number) {
		this.width = value;
		this.updateHitArea();
		return this;
	}

	setHeight(value: number) {
		this.height = value;
		this.updateHitArea();
		return this;
	}

	setRadius(value: number) {
		// Geometry cuts are in local pixels; UV cuts always address the full source corners.
		// Resizing therefore preserves the radius without consuming scaleX / scaleY.
		this.setSlices(this.width, this.height, value, value, value, value);
		this.updateHitArea();
		return this;
	}

	setColor(value: number) {
		return this.setTint(value);
	}

	getColor() {
		return this.tint;
	}

	override updateUVs() {
		for (let row = 0; row < 3; row++) {
			for (let column = 0; column < 3; column++) {
				this.updateQuadUVs((row * 3 + column) * 6,
					UV_CUTS[column], UV_CUTS[row], UV_CUTS[column + 1], UV_CUTS[row + 1]);
			}
		}
	}

	private updateHitArea() {
		this.updateDisplayOrigin();
		if (this.input && !this.input.customHitArea) {
			this.input.hitArea.width = this.width;
			this.input.hitArea.height = this.height;
		}
	}
}
