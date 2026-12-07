import { createAutoMergeEffect } from "./AutoMergeEffect";
import type { ManagedAutoMergeEffect } from "./AutoMergeEffect";

/** Item-local layers inherit movement, visibility, and depth from their parent. */
export function createAuraEffect(
	scene: Phaser.Scene,
	parent: Phaser.GameObjects.Container,
	getSize: () => number,
	isValid: () => boolean,
	onDispose: (effect: ManagedAutoMergeEffect) => void,
): ManagedAutoMergeEffect {
	const textures = ["squiggle2", "squiggle1"];
	const colors = [0x005bba, 0x63a0ff];
	const fadeDuration = 1000;
	let alpha = 0;
	let lastTime = scene.time.now;

	const layers = textures.map((texture, index) => {
		const image = scene.add.image(0, 0, texture);
		image.setTint(colors[index]).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0);
		parent.addAt(image, 0);
		return image;
	});

	return createAutoMergeEffect(scene, layers, [parent], isValid, (active) => {
		const time = scene.time.now;
		const step = Math.max(0, time - lastTime) / fadeDuration;
		lastTime = time;
		alpha = active > 0 ? Math.min(1, alpha + step) : Math.max(0, alpha - step);

		const phase = time / 150;
		const size = getSize();
		layers[0].setScale((size * (0.9 + 0.05 * Math.sin(0.4 * phase))) / layers[0].width);
		layers[0].setRotation(0.11 * phase);
		layers[0].setAlpha(0.4 * alpha);
		layers[1].setScale((size * (0.8 + 0.05 * Math.sin(0.4 * phase))) / layers[1].width);
		layers[1].setRotation(-0.15 * phase);
		layers[1].setAlpha(0.4 * alpha);
	}, fadeDuration, onDispose);
}
