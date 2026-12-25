import type { BaseScene } from "@/scripts/scenes/BaseScene";
import { DEPTH } from "@/scripts/constants";

export class CutsceneOverlay extends Phaser.GameObjects.Container {
	public scene: BaseScene;

	private blocker: Phaser.GameObjects.Rectangle;
	private topBar: Phaser.GameObjects.Rectangle;
	private bottomBar: Phaser.GameObjects.Rectangle;
	private shown = false;
	private barsShown = false;
	private speed = 1;
	private progress = 0;
	private transition?: Phaser.Tweens.Tween;

	constructor(scene: BaseScene) {
		super(scene, 0, 0);
		this.scene = scene;
		scene.add.existing(this);
		this.setDepth(DEPTH.CUTSCENE);
		this.setVisible(false);

		this.blocker = scene.add.rectangle(0, 0, 1, 1, 0x000000, 0);
		this.blocker.setOrigin(0);
		this.blocker.setVisible(false);
		this.blocker.setInteractive(
			new Phaser.Geom.Rectangle(0, 0, 1, 1),
			Phaser.Geom.Rectangle.Contains,
		);
		this.blocker.input!.enabled = false;
		this.blocker.on("pointerdown", this.blockPointer, this);
		this.blocker.on("pointermove", this.blockPointer, this);
		this.blocker.on("pointerup", this.blockPointer, this);
		this.blocker.on("wheel", (_p, _dx, _dy, _dz, event) => event.stopPropagation());
		this.blocker.on("pointerdown", () => {
			if (this.shown) {
				this.emit("click");
			}
		});

		this.add(this.blocker);

		this.topBar = scene.add.rectangle(0, 0, 1, 1, 0x000000);
		this.topBar.setOrigin(0);
		this.bottomBar = scene.add.rectangle(0, 0, 1, 1, 0x000000);
		this.bottomBar.setOrigin(0);
		this.add([this.topBar, this.bottomBar]);
	}

	private blockPointer(
		_pointer: Phaser.Input.Pointer,
		_localX: number,
		_localY: number,
		event: Phaser.Types.Input.EventData,
	) {
		event.stopPropagation();
	}

	onScreenResize(width: number, height: number, barHeight: number) {
		this.setSize(width, height);
		this.blocker.setSize(width, height);
		this.blocker.input!.hitArea.setTo(0, 0, width, height);
		this.topBar.setSize(width, barHeight);
		this.bottomBar.setSize(width, barHeight);
		this.updateBars();
	}

	private updateBars() {
		const height = this.topBar.height;
		this.topBar.y = -height * (1 - this.progress);
		this.bottomBar.y = this.height - height * this.progress;
		this.emit("progress", this.progress);
	}

	setShown(shown: boolean) {
		if (!this.scene || this.isDestroyed || this.shown === shown) { return; }
		this.shown = shown;
		this.blocker.input!.enabled = shown;
		this.blocker.setVisible(shown);
		this.setVisible(shown || this.barsShown || this.progress > 0);
	}

	setBarsShown(shown: boolean) {
		if (!this.scene || this.isDestroyed || this.barsShown === shown) { return; }
		this.setVisible(true);
		this.barsShown = shown;

		this.transition?.remove();
		this.transition = this.scene.tweens.add({
			targets: this,
			progress: shown ? 1 : 0,
			duration: 500,
			ease: "Sine.InOut",
			onStart: () => this.updateBars(),
			onUpdate: () => this.updateBars(),
			onComplete: () => {
				this.transition = undefined;
				this.setVisible(this.shown || this.barsShown);
			},
		});
		this.transition.setTimeScale(this.speed);
	}

	// Speed multiplier
	setSpeed(speed: number) {
		this.speed = Math.max(1, speed);
		this.transition?.setTimeScale(speed);
	}

	clear() {
		if (!this.scene || this.isDestroyed) { return; }
		this.transition?.remove();
		this.transition = undefined;
		this.shown = false;
		this.barsShown = false;
		this.speed = 1;
		this.blocker.input!.enabled = false;
		this.blocker.setVisible(false);
		this.progress = 0;
		this.updateBars();
		this.setVisible(false);
	}

	destroy(fromScene?: boolean) {
		if (!this.scene) { return; }
		this.clear();
		super.destroy(fromScene);
	}
}
