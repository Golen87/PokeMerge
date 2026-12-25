const FADE_DURATION = 1000;

/** Item-local layers inherit movement, visibility, and depth from their parent. */
export class AuraEffect extends Phaser.GameObjects.Container {
	private layers: Phaser.GameObjects.Image[];
	private getSize: () => number;
	private lastTime: number;

	constructor(parent: Phaser.GameObjects.Container, getSize: () => number) {
		super(parent.scene);
		this.scene.add.existing(this);
		parent.addAt(this, 0);
		this.setAlpha(0);
		this.getSize = getSize;
		this.lastTime = this.scene.time.now;

		const textures = ["squiggle2", "squiggle1"];
		const colors = [0x005bba, 0x63a0ff];
		this.layers = textures.map((texture, index) => {
			const image = this.scene.add.image(0, 0, texture);
			image.setTint(colors[index]).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.4);
			this.addAt(image, 0);
			return image;
		});
	}

	update(active: boolean) {
		const time = this.scene.time.now;
		const step = Math.max(0, time - this.lastTime) / FADE_DURATION;
		this.lastTime = time;
		this.setAlpha(active ? Math.min(1, this.alpha + step) : Math.max(0, this.alpha - step));

		const phase = time / 150;
		const size = this.getSize();
		this.layers[0].setScale((size * (0.9 + 0.05 * Math.sin(0.4 * phase))) / this.layers[0].width);
		this.layers[0].setRotation(0.11 * phase);
		this.layers[1].setScale((size * (0.8 + 0.05 * Math.sin(0.4 * phase))) / this.layers[1].width);
		this.layers[1].setRotation(-0.15 * phase);
	}
}
