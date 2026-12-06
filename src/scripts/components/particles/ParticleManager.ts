import { DEPTH } from "../../constants";
import type { CollectionResource } from "../../GameState";
import type { Grid } from "../Grid";
import type { Item } from "../Item";
import { SunEffect } from "../SunEffect";
import type { AutoMergeEffect, ManagedAutoMergeEffect } from "./AutoMergeEffect";
import { createAuraEffect } from "./AuraEffect";
import { createConnectionEffect } from "./ConnectionEffect";

const COLLECTION_TEXTURES: Record<CollectionResource, string> = {
	gold: "coin_spin",
	experience: "experience_spin",
};

interface CollectionParticle {
	sprite: Phaser.GameObjects.Sprite;
	tween: Phaser.Tweens.Tween;
	size: number;
}

interface GridRings {
	graphics: Phaser.GameObjects.Graphics;
	rings: { x: number; y: number; time: number }[];
}

interface SunHighlight {
	owner: Phaser.GameObjects.Container;
	target: Phaser.GameObjects.Container;
	effect: SunEffect;
	getSize: () => number;
	showing: boolean;
}

export class ParticleManager extends Phaser.Events.EventEmitter {
	private scene: Phaser.Scene;
	private particles = new Set<CollectionParticle>();
	private autoMergeEffects = new Map<ManagedAutoMergeEffect, { grid: Grid; targets: Item[] }>();
	private gridRings = new Map<Grid, GridRings>();
	private suns = new Set<SunHighlight>();
	private disposed = false;
	private particleSize;
	private burstRadius;

	constructor(scene: Phaser.Scene) {
		super();
		this.scene = scene;

		for (const texture of Object.values(COLLECTION_TEXTURES)) {
			if (!scene.anims.exists(texture)) {
				scene.anims.create({
					key: texture,
					frames: scene.anims.generateFrameNumbers(texture),
					frameRate: 24,
					repeat: -1,
				});
			}
		}
	}

	onScreenResize(cellSize: number) {
		this.particleSize = 0.4 * cellSize;
		this.burstRadius = 1.0 * cellSize;
		for (const particle of this.particles) {
			const size = this.particleSize * particle.size;
			particle.sprite.setDisplaySize(size, size);
		}
		this.update(this.scene.time.now);
	}

	update(time: number) {
		for (const [grid, effects] of this.gridRings) {
			if (!grid.scene || !grid.visible) {
				this.clearGrid(grid);
				continue;
			}
			const size = grid.scene.GRID_SIZE;
			effects.graphics.clear();
			for (let i = effects.rings.length - 1; i >= 0; i--) {
				const ring = effects.rings[i];
				const t = Math.max(0, (time - ring.time) / 300);
				if (t > 1) {
					effects.rings.splice(i, 1);
					continue;
				}
				const radius = 0.9 * size * Phaser.Math.Easing.Cubic.Out(t);
				const width = 0.15 * size * (1 - Phaser.Math.Easing.Sine.In(t));
				effects.graphics.lineStyle(width, 0xFFFFFF);
				effects.graphics.strokeCircle(grid.x + ring.x * size, grid.y + ring.y * size, radius + width);
			}
			if (!effects.rings.length) {
				effects.graphics.destroy();
				this.gridRings.delete(grid);
			}
		}
		for (const [effect, { grid }] of this.autoMergeEffects) {
			if (!grid.scene || !grid.visible) { effect.destroy(); }
			else { effect.refresh(); }
		}

		for (const sun of this.suns) {
			if (!sun.owner.scene || sun.owner.isDestroyed || !sun.owner.visible || sun.effect.isDestroyed) {
				if (!sun.effect.isDestroyed) { sun.effect.destroy(); }
				this.suns.delete(sun);
				continue;
			}
			// Outgoing highlights keep their last geometry, even if a merge has
			// destroyed the target or a transfer has moved it to another board.
			if (sun.showing) {
				if (!sun.target.scene || sun.target.isDestroyed || !sun.target.visible) {
					sun.showing = false;
					sun.effect.setShown(false);
				} else {
					sun.effect.setPosition(sun.target.x, sun.target.y);
					sun.effect.resize(sun.getSize());
				}
			}
			sun.effect.update(time);
			if (!sun.showing && sun.effect.alpha == 0) {
				sun.effect.destroy();
				this.suns.delete(sun);
			}
		}
	}

	/** The optional parent keeps navigation highlights behind their button. */
	showSun(
		owner: Phaser.GameObjects.Container,
		target: Phaser.GameObjects.Container,
		getSize: () => number,
		parent?: Phaser.GameObjects.Container,
	) {
		if (this.disposed || !owner.scene || owner.isDestroyed || !owner.visible ||
			!target.scene || target.isDestroyed || !target.visible) { return; }
		let current: SunHighlight | undefined;
		for (const sun of this.suns) {
			if (sun.owner != owner) { continue; }
			if (sun.target == target && !sun.effect.isDestroyed) {
				current = sun;
			} else if (sun.showing) {
				sun.showing = false;
				sun.effect.setShown(false);
			}
		}
		if (!current) {
			const effect = new SunEffect(this.scene);
			if (parent) { parent.addAt(effect, Math.max(0, parent.getIndex(target))); }
			else { effect.setDepth(DEPTH.GRID); }
			current = { owner, target, effect, getSize, showing: true };
			this.suns.add(current);
		}
		current.getSize = getSize;
		current.showing = true;
		current.effect.setPosition(target.x, target.y);
		current.effect.resize(getSize());
		current.effect.setShown(true);
	}

	hideSun(owner: Phaser.GameObjects.Container) {
		for (const sun of this.suns) {
			if (sun.owner == owner && sun.showing && !sun.effect.isDestroyed) {
				sun.showing = false;
				sun.effect.setShown(false);
			}
		}
	}

	clearSun(owner: Phaser.GameObjects.Container) {
		for (const sun of this.suns) {
			if (sun.owner == owner) {
				if (!sun.effect.isDestroyed) { sun.effect.destroy(); }
				this.suns.delete(sun);
			}
		}
	}

	spawnRing(grid: Grid, x: number, y: number) {
		if (this.disposed || !grid.scene || !grid.visible) { return; }
		let effects = this.gridRings.get(grid);
		if (!effects) {
			effects = { graphics: this.scene.add.graphics().setDepth(DEPTH.EFFECTS), rings: [] };
			this.gridRings.set(grid, effects);
		}
		// Store offsets in cell units so a resize follows the board, even after
		// the item that triggered the ring has already been consumed.
		const size = grid.scene.GRID_SIZE;
		effects.rings.push({ x: (x - grid.x) / size, y: (y - grid.y) / size, time: this.scene.time.now });
	}

	createAura(grid: Grid, item: Item): AutoMergeEffect | undefined {
		if (this.disposed || !grid.visible || !grid.ownsItem(item)) { return; }
		const effect = createAuraEffect(this.scene, item, () => grid.scene.GRID_SIZE,
			() => grid.visible && grid.ownsItem(item) && item.visible,
			effect => this.autoMergeEffects.delete(effect));
		this.autoMergeEffects.set(effect, { grid, targets: [item] });
		effect.update(0, "recharging");
		return effect;
	}

	createConnection(
		grid: Grid,
		first: Item,
		second: Item,
	): AutoMergeEffect | undefined {
		if (this.disposed || !grid.visible || !grid.ownsItem(first) || !grid.ownsItem(second)) { return; }
		const effect = createConnectionEffect(this.scene, first, second, () => grid.scene.GRID_SIZE,
			() => grid.visible && grid.ownsItem(first) && grid.ownsItem(second) && first.visible && second.visible,
			effect => this.autoMergeEffects.delete(effect));
		this.autoMergeEffects.set(effect, { grid, targets: [first, second] });
		effect.update(0);
		return effect;
	}

	/** Quiet board cleanup must not affect effects or resource deliveries elsewhere. */
	clearGrid(grid: Grid) {
		this.clearSun(grid);
		this.gridRings.get(grid)?.graphics.destroy();
		this.gridRings.delete(grid);
		for (const [effect, scope] of this.autoMergeEffects) {
			if (scope.grid == grid) { effect.destroy(); }
		}
	}

	clearItem(grid: Grid, item: Item) {
		for (const sun of this.suns) {
			if (sun.owner == grid && sun.target == item && sun.showing) { this.hideSun(grid); }
		}
		for (const [effect, scope] of this.autoMergeEffects) {
			if (scope.grid == grid && scope.targets.includes(item)) { effect.destroy(); }
		}
	}

	spawnCollectParticles(
		resource: CollectionResource,
		count: number,
		position: Phaser.Types.Math.Vector2Like,
		getTarget: () => Phaser.Types.Math.Vector2Like,
		onArrival: () => void,
	) {
		if (this.disposed) { return; }
		const texture = COLLECTION_TEXTURES[resource];
		const originX = position.x / this.scene.scale.width;
		const originY = position.y / this.scene.scale.height;

		for (let i = 0; i < count; i++) {
			const angle = Phaser.Math.FloatBetween(0, 2 * Math.PI);
			const radius = this.burstRadius * Phaser.Math.FloatBetween(0.5, 1.5);
			const burstX = originX + (Math.cos(angle) * radius) / this.scene.scale.width;
			const burstY = originY + (Math.sin(angle) * radius) / this.scene.scale.height;
			const burstDuration = Phaser.Math.FloatBetween(0.3, 0.5);
			const size = Phaser.Math.FloatBetween(1, 1.25);

			const sprite = this.scene.add.sprite(position.x, position.y, texture);
			sprite.setDepth(DEPTH.EFFECTS);
			sprite.setDisplaySize(this.particleSize * size, this.particleSize * size);
			sprite.setAlpha(0);
			sprite.play({ key: texture, randomFrame: true });

			const motion = { progress: 0 };
			const particle: CollectionParticle = {
				sprite,
				size,
				tween: this.scene.tweens.add({
					targets: motion,
					progress: 1,
					duration: Phaser.Math.Between(900, 1600),
					ease: "Linear",
					onUpdate: () => {
						const progress = motion.progress;
						const width = this.scene.scale.width;
						const height = this.scene.scale.height;
						// Let the target pull build while the outward burst slows down.
						const burst = Phaser.Math.Easing.Sine.Out(
							Math.min(1, progress / burstDuration),
						);
						const flight = Phaser.Math.Easing.Expo.In(progress);
						const x = Phaser.Math.Linear(originX, burstX, burst) * width;
						const y = Phaser.Math.Linear(originY, burstY, burst) * height;
						const target = getTarget();
						sprite.setPosition(
							Phaser.Math.Linear(x, target.x, flight),
							Phaser.Math.Linear(y, target.y, flight),
						);
						sprite.setAlpha(
							Math.min(1, progress / 0.05, (1 - progress) / 0.05),
						);
					},
					onComplete: () => {
						this.particles.delete(particle);
						sprite.destroy();
						onArrival();
					},
				}),
			};
			this.particles.add(particle);
		}
	}

	clear() {
		for (const sun of this.suns) {
			if (!sun.effect.isDestroyed) { sun.effect.destroy(); }
		}
		this.suns.clear();
		for (const effect of this.autoMergeEffects.keys()) { effect.destroy(); }
		for (const effects of this.gridRings.values()) { effects.graphics.destroy(); }
		this.gridRings.clear();
		for (const particle of this.particles) {
			particle.tween.remove();
			particle.sprite.destroy();
		}
		this.particles.clear();
	}

	destroy() {
		if (this.disposed) { return; }
		this.disposed = true;
		this.clear();
		super.destroy();
	}
}
