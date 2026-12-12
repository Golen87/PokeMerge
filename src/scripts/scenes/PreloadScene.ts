import { BaseScene } from "./BaseScene";
import { images, atlases, spritesheets, sounds } from "../assets/assets";
import { BlurPostFilterNode } from "../pipelines/BlurPostFilter";

export class PreloadScene extends BaseScene {
	constructor() {
		super({ key: "PreloadScene" });
	}

	init() {
		this.scale.setGameSize(window.innerWidth, window.innerHeight);
		this.scale.refresh();

		let renderer = this.renderer as Phaser.Renderer.WebGL.WebGLRenderer;
		if (!renderer.renderNodes.hasNode("BlurPostFilter")) {
			renderer.renderNodes.addNodeConstructor(
				"BlurPostFilter",
				BlurPostFilterNode
			);
		}
	}

	preload() {
		// Loading bar
		let width = 0.5 * this.W;
		let x = this.CX - width / 2;
		let y = this.CY;
		let bg = this.add.rectangle(x, y, width, 4, 0x666666).setOrigin(0, 0.5);
		let bar = this.add.rectangle(x, y, 1, 8, 0xdddddd).setOrigin(0, 0.5);

		// Loading text
		this.addText({
			x,
			y,
			text: "Loading...",
			size: 3 * bar.height,
			weight: this.weights.bold,
			color: "#DDD",
			origin: [0, 1.5],
		});

		// Listener
		this.load.on("progress", (progress) => {
			bar.width = progress * width;
		});

		// Load assets
		for (let image of images) {
			this.load.image(image.key, image.path);
		}

		// Use imported image URLs so Vite can rewrite production asset paths.
		for (let atlas of atlases) {
			this.load.atlas(atlas.key, atlas.path, atlas.data);
		}

		for (let image of spritesheets) {
			this.load.spritesheet(image.key, image.path, {
				frameWidth: image.width,
				frameHeight: image.height,
				margin: image.margin ?? 0,
				spacing: image.spacing ?? 0,
			});
		}
		for (let sound of sounds) {
			this.load.audio(sound.key, sound.path, { volume: sound.volume });
		}
	}

	create() {
		this.fade(true, 100, 0x000000);
		this.addEvent(110, () => {
			this.scene.start("GameScene");
		});
	}
}
