const FADE_DURATION = 100;

export class SunEffect extends Phaser.GameObjects.Container {
	private sun1: Phaser.GameObjects.Image;
	private sun2: Phaser.GameObjects.Image;
	private sun3: Phaser.GameObjects.Image;
	private fadeFrom = 0;
	private fadeTarget = 0;
	private fadeStart = 0;

	constructor(scene: Phaser.Scene) {
		super(scene);
		scene.add.existing(this);
		this.setAlpha(0);
		this.setVisible(false);

		this.sun1 = scene.add.image(0, 0, "sun");
		this.sun1.setAlpha(0.7);
		this.sun1.setScale(0.8);
		this.sun1.setBlendMode(Phaser.BlendModes.ADD);
		this.add(this.sun1);

		this.sun2 = scene.add.image(0, 0, "sun");
		this.sun2.setAlpha(0.7);
		this.sun2.setScale(0.9);
		this.sun2.setBlendMode(Phaser.BlendModes.ADD);
		this.add(this.sun2);

		this.sun3 = scene.add.image(0, 0, "sun");
		this.sun3.setAlpha(0.7);
		this.sun3.setScale(1.0);
		this.sun3.setBlendMode(Phaser.BlendModes.ADD);
		this.add(this.sun3);
	}

	resize(size: number) {
		this.setScale(2 * size / this.sun3.width);
	}

	setShown(shown: boolean) {
		const target = shown ? 1 : 0;
		if (target == this.fadeTarget) { return; }
		const now = this.scene.time.now;
		this.updateFade(now);
		this.fadeFrom = this.alpha;
		this.fadeTarget = target;
		this.fadeStart = now;
		this.setVisible(true);
	}

	private updateFade(time: number) {
		const progress = Phaser.Math.Clamp((time - this.fadeStart) / FADE_DURATION, 0, 1);
		this.setAlpha(Phaser.Math.Linear(this.fadeFrom, this.fadeTarget, Phaser.Math.Easing.Sine.InOut(progress)));
		this.setVisible(this.alpha > 0);
	}

	update(time: number) {
		this.updateFade(time);
		const k = 0.003;
		this.sun1.setAngle(7.6 * k * time);
		this.sun2.setAngle(-3.1 * k * time);
		this.sun3.setAngle(3.4 * k * time);
	}
}
