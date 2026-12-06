export type AutoMergeEffectPhase = "recharging" | "merging";

/** Presentation only. Ending an effect never changes its merge job or reservations. */
export interface AutoMergeEffect {
	update(progress: number, phase?: AutoMergeEffectPhase): void;
	complete(): void;
	interrupt(): void;
	destroy(): void;
}

export interface ManagedAutoMergeEffect extends AutoMergeEffect {
	refresh(): void;
}

/** Shares disposal and interruption fading between the small effect factories. */
export function createAutoMergeEffect(
	scene: Phaser.Scene,
	objects: (Phaser.GameObjects.Image | Phaser.GameObjects.Graphics)[],
	targets: Phaser.GameObjects.GameObject[],
	isValid: () => boolean,
	render: (progress: number, phase: AutoMergeEffectPhase) => void,
	interruptDuration: number,
	onDispose: (effect: ManagedAutoMergeEffect) => void,
): ManagedAutoMergeEffect {
	let destroyed = false;
	let progress = 0;
	let phase: AutoMergeEffectPhase = "merging";
	let fadeStart: number | undefined;
	let fadeAlpha: number[] = [];

	const effect: ManagedAutoMergeEffect = {
		update: (value, nextPhase = "merging") => {
			if (destroyed || fadeStart !== undefined) {
				return;
			}
			progress = Number.isFinite(value) ? Phaser.Math.Clamp(value, 0, 1) : 0;
			phase = nextPhase;
			effect.refresh();
		},
		refresh: () => {
			if (destroyed) {
				return;
			}
			if (fadeStart !== undefined) {
				// Freeze the rendered geometry. A fade never reads its former targets.
				const fade = 1 - (scene.time.now - fadeStart) / interruptDuration;
				if (fade <= 0) {
					effect.destroy();
					return;
				}
				objects.forEach((object, index) =>
					object.setAlpha(fadeAlpha[index] * fade),
				);
				return;
			}
			if (!isValid()) {
				effect.destroy();
				return;
			}
			render(progress, phase);
		},
		complete: () => effect.destroy(),
		interrupt: () => {
			if (destroyed || fadeStart !== undefined) {
				return;
			}
			if (interruptDuration <= 0) {
				effect.destroy();
				return;
			}
			fadeStart = scene.time.now;
			fadeAlpha = objects.map((object) => object.alpha);
		},
		destroy: () => {
			if (destroyed) {
				return;
			}
			destroyed = true;
			for (const target of targets) {
				target.off("destroy", effect.destroy);
			}
			for (const object of objects) {
				object.off("destroy", effect.destroy);
				if (!object.isDestroyed) {
					object.destroy();
				}
			}
			onDispose(effect);
		},
	};

	// Also watch children: Phaser destroys a container's children before emitting
	// the parent's destroy event. This keeps scene cleanup safe in either order.
	for (const target of targets) {
		target.once("destroy", effect.destroy);
	}
	for (const object of objects) {
		object.once("destroy", effect.destroy);
	}
	return effect;
}
