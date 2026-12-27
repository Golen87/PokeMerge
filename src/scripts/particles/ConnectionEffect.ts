import { DEPTH } from "@/scripts/constants";
import { createAutoMergeEffect } from "@/scripts/particles/AutoMergeEffect";
import type { ManagedAutoMergeEffect } from "@/scripts/particles/AutoMergeEffect";

/** Scene-level connection; endpoints follow the two items while active. */
export function createConnectionEffect(
	scene: Phaser.Scene,
	first: Phaser.GameObjects.Container,
	second: Phaser.GameObjects.Container,
	getSize: () => number,
	isValid: () => boolean,
	onDispose: (effect: ManagedAutoMergeEffect) => void,
): ManagedAutoMergeEffect {
	const color = 0xff6bc9;
	const coreColor = 0x3687ff;
	const interruptDuration = 150;
	const segments = 50;

	const line = scene.add
		.graphics()
		.setDepth(DEPTH.EFFECTS)
		.setBlendMode(Phaser.BlendModes.SCREEN);
	const points = Array.from(
		{ length: segments + 1 },
		() => new Phaser.Math.Vector2(),
	);

	return createAutoMergeEffect(
		scene,
		[line],
		[first, second],
		isValid,
		(progress) => {
			const time = scene.time.now / 2000;
			const size = getSize();
			const amplitude = 0.2 * size * progress;
			const phase = 10 * time;
			const phase2 = 20 * time + 30 * progress * progress;
			const alpha = Phaser.Math.Easing.Expo.Out(progress);
			const dx = second.x - first.x;
			const dy = second.y - first.y;
			const distance = Math.max(1, Math.hypot(dx, dy));
			for (let i = 0; i <= segments; i++) {
				const t = i / segments;
				const shake =
					Math.sin(Math.PI * t) *
					amplitude *
					Math.sin(0.1 * distance * t - phase2);
				points[i].set(
					Phaser.Math.Linear(first.x, second.x, t) - (dy / distance) * shake,
					Phaser.Math.Linear(first.y, second.y, t) + (dx / distance) * shake,
				);
			}

			line.clear();
			line.lineStyle((1 + progress) * 0.1 * size, color, 0.6 * alpha);
			line.strokePoints(points);
			line.lineStyle((1 + progress) * 0.03 * size, coreColor, 0.9 * alpha);
			line.strokePoints(points);
			const radius = size * (0.15 + 0.02 * Math.sin(phase));
			line.fillStyle(color, 0.6 * alpha);
			line.fillCircle(first.x, first.y, radius);
			line.fillCircle(second.x, second.y, radius);
			line.fillStyle(coreColor, 0.8 * alpha);
			line.fillCircle(first.x, first.y, radius/2);
			line.fillCircle(second.x, second.y, radius/2);
		},
		interruptDuration,
		onDispose,
	);
}
