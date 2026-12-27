import { DEPTH } from "@/scripts/constants";
import type { CollectionResource } from "@/scripts/GameState";
import type { Item as ItemReference } from "@/scripts/items/ItemData";
import type { Grid } from "@/scripts/board/Grid";
import type { Item } from "@/scripts/items/Item";
import { ItemImage } from "@/scripts/items/ItemImage";
import { SunEffect } from "@/scripts/particles/SunEffect";
import type { AutoMergeEffect, ManagedAutoMergeEffect } from "@/scripts/particles/AutoMergeEffect";
import { createConnectionEffect } from "@/scripts/particles/ConnectionEffect";

const COLLECTION_TEXTURES: Record<CollectionResource, string> = {
	gold: "coin_spin",
	experience: "experience_spin",
};

interface CollectionOptions {
	source: CollectionResource | ItemReference;
	count: number;
	position: Phaser.Types.Math.Vector2Like;
	getTarget: () => Phaser.Types.Math.Vector2Like;
	onArrival: () => void;
	duration?: number;
	durationVariation?: number;
	burstDuration?: number;
	burstDurationVariation?: number;
	burstRadius?: number;
	burstRadiusVariation?: number;
	easing?: (progress: number) => number;
	burstEasing?: (progress: number) => number;
}

interface CollectionParticle {
	sprite: Phaser.GameObjects.Sprite | ItemImage;
	tween: Phaser.Tweens.Tween;
	size: number;
	refresh: () => void;
}

interface RingOptions {
	x: number;
	y: number;
	radius: number;
	thickness: number;
	duration: number;
	color?: number;
	easing?: (progress: number) => number;
	getPosition?: () => Phaser.Types.Math.Vector2Like;
}

interface RingEffect extends RingOptions {
	color: number;
	easing: (progress: number) => number;
	time: number;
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
	private ringGraphics: Phaser.GameObjects.Graphics;
	private rings: RingEffect[] = [];
	private suns = new Set<SunHighlight>();
	private disposed = false;
	private cellSize: number;
	private particleSize;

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

		this.ringGraphics = scene.add.graphics().setDepth(DEPTH.RINGS);
	}

	onScreenResize(cellSize: number) {
		this.cellSize = cellSize;
		this.particleSize = 0.4 * cellSize;
		for (const particle of this.particles) {
			if (particle.sprite instanceof ItemImage) {
				particle.sprite.resize(cellSize);
			} else {
				const size = this.particleSize * particle.size;
				particle.sprite.setDisplaySize(size, size);
			}
		}
		this.update(this.scene.time.now);
	}

	update(time: number) {
		this.ringGraphics.clear();
		for (let i = this.rings.length - 1; i >= 0; i--) {
			const ring = this.rings[i];
			const progress = Math.max(0, (time - ring.time) / ring.duration);
			if (progress >= 1) {
				this.rings.splice(i, 1);
				continue;
			}
			const position = ring.getPosition?.() ?? ring;
			const radius = ring.radius * ring.easing(progress);
			const thickness = ring.thickness * (1 - Phaser.Math.Easing.Sine.In(progress));
			this.ringGraphics.lineStyle(thickness, ring.color);
			this.ringGraphics.strokeCircle(position.x, position.y, radius + thickness);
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
		// Refresh collection flights for layout and target changes
		for (const particle of this.particles) {
			particle.refresh();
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

	spawnRing({
		x,
		y,
		radius,
		thickness,
		duration,
		color = 0xFFFFFF,
		easing = Phaser.Math.Easing.Cubic.Out,
		getPosition,
	}: RingOptions) {
		if (this.disposed) { return; }
		this.rings.push({ x, y, radius, thickness, duration, color, easing, getPosition, time: this.scene.time.now });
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

	spawnCollectParticles({
		source,
		count,
		position,
		getTarget,
		onArrival,
		duration = 1250,
		durationVariation = 350,
		burstDuration = 500,
		burstDurationVariation = 100,
		burstRadius = 1,
		burstRadiusVariation = 0.5,
		easing = Phaser.Math.Easing.Expo.In,
		burstEasing = Phaser.Math.Easing.Sine.Out,
	}: CollectionOptions): Phaser.Tweens.Tween[] {
		if (this.disposed) { return []; }
		const originX = position.x / this.scene.scale.width;
		const originY = position.y / this.scene.scale.height;
		const tweens: Phaser.Tweens.Tween[] = [];

		for (let i = 0; i < count; i++) {
			const angle = Phaser.Math.FloatBetween(0, 2 * Math.PI);
			const radius = Math.max(0, Phaser.Math.FloatBetween(
				burstRadius - burstRadiusVariation,
				burstRadius + burstRadiusVariation,
			));
			const burstX = Math.cos(angle) * radius;
			const burstY = Math.sin(angle) * radius;
			const burstTime = Math.max(1, Phaser.Math.FloatBetween(
				burstDuration - burstDurationVariation,
				burstDuration + burstDurationVariation,
			));
			const flightDuration = Math.max(1, Phaser.Math.FloatBetween(
				duration - durationVariation,
				duration + durationVariation,
			));
			const size = typeof source == "string" ? Phaser.Math.FloatBetween(1, 1.25) : 1;

			let sprite: Phaser.GameObjects.Sprite | ItemImage;
			if (typeof source == "string") {
				const texture = COLLECTION_TEXTURES[source];
				sprite = this.scene.add.sprite(position.x, position.y, texture);
				sprite.setDepth(DEPTH.EFFECTS);
				sprite.setDisplaySize(this.particleSize * size, this.particleSize * size);
				sprite.play({ key: texture, randomFrame: true });
			} else {
				// Use the board's item sizing and atlas frames, independently of map zoom.
				sprite = new ItemImage(this.scene, position.x, position.y, this.cellSize);
				sprite.setItem(source.category, source.tier);
				sprite.setDepth(DEPTH.REWARD_FLIGHTS);
			}
			sprite.setAlpha(0);

			const motion = { progress: 0 };
			const particle: CollectionParticle = {
				sprite,
				size,
				refresh: () => {
					const progress = motion.progress;
					// Let the target pull build while the outward burst slows down.
					const burst = burstEasing(Math.min(1, progress * flightDuration / burstTime));
					const flight = easing(progress);
					const x = originX * this.scene.scale.width + burstX * this.cellSize * burst;
					const y = originY * this.scene.scale.height + burstY * this.cellSize * burst;
					const target = getTarget();
					sprite.setPosition(
						Phaser.Math.Linear(x, target.x, flight),
						Phaser.Math.Linear(y, target.y, flight),
					);
					sprite.setAlpha(
						Math.min(1, progress / 0.05, (1 - progress) / 0.05),
					);
				},
				tween: this.scene.tweens.add({
					targets: motion,
					progress: 1,
					duration: flightDuration,
					ease: "Linear",
					onComplete: () => {
						this.particles.delete(particle);
						sprite.destroy();
						onArrival();
					},
				}),
			};
			this.particles.add(particle);
			tweens.push(particle.tween);
		}
		return tweens;
	}

	clearRewardFlights() {
		for (const particle of this.particles) {
			if (!(particle.sprite instanceof ItemImage)) { continue; }
			particle.tween.remove();
			particle.sprite.destroy();
			this.particles.delete(particle);
		}
	}

	clear() {
		for (const sun of this.suns) {
			if (!sun.effect.isDestroyed) { sun.effect.destroy(); }
		}
		this.suns.clear();
		for (const effect of this.autoMergeEffects.keys()) { effect.destroy(); }
		this.rings.length = 0;
		if (!this.ringGraphics.isDestroyed) { this.ringGraphics.clear(); }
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
		if (!this.ringGraphics.isDestroyed) { this.ringGraphics.destroy(); }
		super.destroy();
	}
}
