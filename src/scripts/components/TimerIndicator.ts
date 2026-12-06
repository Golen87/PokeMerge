interface TimerIndicatorStyle {
	tint: number;
	radiusRatio: number;
	borderRatio: number;
	verticalDirection: -1 | 1;
}

// Displays caller-owned progress without managing time or charge state.
export class TimerIndicator extends Phaser.GameObjects.Container {
	private background: Phaser.GameObjects.Image;
	private fill: Phaser.GameObjects.Image;
	private style: TimerIndicatorStyle;

	constructor(scene: Phaser.Scene, style: TimerIndicatorStyle) {
		super(scene, 0, 0);
		scene.add.existing(this);
		this.style = style;

		this.background = scene.add.image(0, 0, "timer");
		this.add(this.background);

		this.fill = scene.add.image(0, 0, "timer_arc", 0);
		this.fill.setTint(style.tint);
		this.add(this.fill);

		this.setVisible(false);
	}

	resize(size: number): this {
		const radius = this.style.radiusRatio * size;
		const border = this.style.borderRatio * size;
		const x = 0.5 * size - radius;
		const y = this.style.verticalDirection * (0.5 * size - radius);
		const arcSize = 30;

		this.setPosition(x, y);
		this.background.setScale((4 * radius) / this.background.width);
		this.fill.setScale((2 * (radius - border)) / arcSize);
		return this;
	}

	setProgress(progress: number): this {
		const lastFrame = 255; // timer_arc frames 0 through 255
		const frame = Math.round(
			Phaser.Math.Clamp(progress || 0, 0, 1) * lastFrame,
		);
		this.fill.setFrame(frame);
		return this;
	}
}
