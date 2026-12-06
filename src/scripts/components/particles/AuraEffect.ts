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
	const interruptDuration = 150;

	const layers = textures.map((texture, index) => {
		const image = scene.add.image(0, 0, texture);
		image.setTint(colors[index]).setBlendMode(Phaser.BlendModes.ADD);
		parent.addAt(image, 0);
		return image;
	});

	return createAutoMergeEffect(scene, layers, [parent], isValid, (progress, state) => {
		const fade = state == "recharging" ? progress : 1;
		// Recharge ends where merging starts, preserving the prototype's rotation.
		const phase = 20 * (state == "recharging" ? progress - 1 : progress);
		const size = getSize();
		layers[0].setScale((size * (0.9 + 0.05 * Math.sin(0.4 * phase))) / layers[0].width);
		layers[0].setRotation(0.11 * phase);
		layers[0].setAlpha(fade * (0.4 + 0.1 * Math.sin(phase / 2)));
		layers[1].setScale((size * (0.8 + 0.05 * Math.sin(0.4 * phase))) / layers[1].width);
		layers[1].setRotation(-0.15 * phase);
		layers[1].setAlpha(fade * (0.4 - 0.1 * Math.sin(phase / 2)));
	}, interruptDuration, onDispose);
}
