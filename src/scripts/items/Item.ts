import { GameScene } from "../scenes/GameScene";
import { itemData } from ".";
import type { ItemCategory } from ".";
import type { ItemState } from "../save";
import { COLOR, DEPTH } from "../constants";
import ItemData from "./ItemData";
import { ItemImage } from "./ItemImage";
import { TimerIndicator } from "./TimerIndicator";
import type { Grid } from "@/scripts/board/Grid";
import { Slot } from "@/scripts/board/Slot";
import { createAbilityBehavior } from "./abilities";
import type { AbilityBehavior } from "./abilities";

const MIN_DRAG_DISTANCE_RATIO = 0.15;

export class Item extends Phaser.GameObjects.Container {
	public scene: GameScene;
	private image: ItemImage;
	private grass: Phaser.GameObjects.Image;
	private bolt: Phaser.GameObjects.Image;
	private checkmark: Phaser.GameObjects.Image;
	private generatorTimer: TimerIndicator;
	private dispenserTimer: TimerIndicator;
	private debugText: Phaser.GameObjects.Text;
	private grid?: Grid;
	private ability?: AbilityBehavior;

	private _hold: boolean;
	public liftSmooth: number;
	public holdSmooth: number;
	private holdTween: Phaser.Tweens.Tween;
	private liftTween: Phaser.Tweens.Tween;
	private mergeTween: Phaser.Tweens.Tween;
	private hintTween: Phaser.Tweens.Tween;
	private shakeTween: Phaser.Tweens.Tween;

	private offset: Phaser.Math.Vector2;
	public goalPos: Phaser.Math.Vector2;
	private stickPos: Phaser.Math.Vector2;
	private isSticky: boolean;
	private clickBlock: boolean;
	private blockedDragAttempted = false;
	private hintAnimation: number;
	private mergeAnimation: number;
	private wobbleAnimation: number;
	private shakeProgress = 0;

	private _slot: Slot;
	private _category: ItemCategory;
	public tier: number;
	public cycle: number;
	public charges: number;
	public dispenserCharges: number;
	public spawnBlocked: boolean; // Used to present accidental clicks on newly spawned items
	public blocked: boolean;
	public sightBlocked: boolean;

	private rechargeTimestamp: number;
	private dispenserTimestamp: number;

	constructor(scene: GameScene, category: ItemCategory, tier: number, blocked: boolean) {
		super(scene, 0, 0);
		this.scene = scene;
		scene.add.existing(this);

		this._hold = false;

		this.liftSmooth = 0;
		this.holdSmooth = 0;

		this.offset = new Phaser.Math.Vector2();
		this.goalPos = new Phaser.Math.Vector2();
		this.stickPos = new Phaser.Math.Vector2();
		this.isSticky = true;
		this.clickBlock = false;

		this._slot = new Slot(0, 0);
		this._category = category;
		this.tier = tier;
		this.blocked = blocked;
		this.sightBlocked = blocked;
		this.cycle = 0;
		this.charges = 0;
		this.dispenserCharges = 0;
		this.spawnBlocked = false;

		if (this.itemData.generator) {
			if (!this.itemData.generator.depletable) {
				this.charges = this.itemData.generator.maxCharges;
				this.rechargeTimestamp = 0;
			}
			else {
				this.rechargeTimestamp = Date.now() + (this.itemData.generator.rechargeTime ?? 0);
			}
		}

		this.dispenserTimestamp = Date.now() + (this.itemData.dispenser?.rechargeTime ?? 0);


		// Image
		this.image = new ItemImage(scene, 0, 0, this.scene.GRID_SIZE);
		this.add(this.image);

		this.hintAnimation = 1;
		this.mergeAnimation = 1;
		this.wobbleAnimation = 1;

		// Grass
		this.grass = scene.add.image(0, this.scene.CELL_SIZE/2, "grass_1");
		this.grass.setVisible(false);
		// this.grass.setOrigin(0.5, 0.54);
		this.grass.setOrigin(0.5, 1.0);
		this.add(this.grass);

		// Bolt
		this.bolt = scene.add.image(0, 0, "bolt");
		this.bolt.setTint(COLOR.ITEM_BOLT);
		this.bolt.setVisible(false);
		this.bolt.setBlendMode(Phaser.BlendModes.ADD);
		this.bolt.setDepth(DEPTH.ITEM_BOLTS);

		// Checkmark
		this.checkmark = scene.add.image(0, 0, "checkmark");
		this.checkmark.setVisible(false);
		this.add(this.checkmark);

		// Timers
		this.generatorTimer = new TimerIndicator(scene, {
			tint: 0xFA9425,
			radiusRatio: 0.18,
			borderRatio: 0.045,
			verticalDirection: -1,
		});
		this.add(this.generatorTimer);

		this.dispenserTimer = new TimerIndicator(scene, {
			tint: 0xED51A4,
			radiusRatio: 0.12,
			borderRatio: 0.03,
			verticalDirection: 1,
		});
		this.add(this.dispenserTimer);

		// Debug
		this.debugText = scene.addText({
			size: 10,
			weight: scene.weights.bold,
			color: "white",
			alpha: 0,
			origin: [0, 1]
		});
		this.add(this.debugText);

		this.recoverTimers(Date.now(), false);
		this.updateText();
		// this.text.setVisible(false);


		this.makeInteractive();

		this.onScreenResize();
	}

	onScreenResize() {
		this.checkmark.x = 0.33*this.scene.GRID_SIZE;
		this.checkmark.y = 0.3*this.scene.GRID_SIZE;
		this.checkmark.setScale(0.7*this.scene.GRID_SIZE / this.checkmark.width);

		this.debugText.x = -this.scene.GRID_SIZE/2;
		this.debugText.y = this.scene.GRID_SIZE/2;
		this.debugText.setFontSize(this.scene.GRID_SIZE/4);
		this.debugText.setStroke("black", this.scene.GRID_SIZE/20);

		this.generatorTimer.resize(this.scene.GRID_SIZE);
		this.dispenserTimer.resize(this.scene.GRID_SIZE);
		this.redrawTimer();
		this.updateImage();
	}

	update(time: number, delta: number) {
		const { generator, dispenser } = this.itemData;

		let targetX = this.goalPos.x;
		let targetY = this.goalPos.y;

		if (this.isSticky && this.hold) {
			// Follow part of the drag distance until the item unsticks.
			targetX = this.stickPos.x + (this.goalPos.x - this.stickPos.x) / 3;
			targetY = this.stickPos.y + (this.goalPos.y - this.stickPos.y) / 3;
		}

		const lerpResistence = this.spawnBlocked ? 6.0 : this.hold ? 1.1 : 3.0;
		const lerpFactor = 1 - Math.pow(1 - 1 / lerpResistence, delta * 60 / 1000);
		this.x += (targetX - this.x) * lerpFactor;
		this.y += (targetY - this.y) * lerpFactor;
		if (Math.hypot(targetX - this.x, targetY - this.y) < 0.25) {
			this.x = targetX;
			this.y = targetY;
		}

		let scale = this.image.baseScale; // Image specific scale
		scale *= this.hintAnimation * this.mergeAnimation; // Animations
		scale *= 1 - 0.08 * this.holdSmooth; // Holding animation
		if (!this.blocked && generator && !this.chargeBlock) { // Generator animation
			scale *= 1.0 + 0.03 * Math.sin(6*time/1000) * this.bolt.alpha;
		}
		const scaleX = scale * this.wobbleAnimation;
		const scaleY = scale * (2-this.wobbleAnimation);
		if (this.image.scaleX != scaleX || this.image.scaleY != scaleY) {
			this.image.setScale(scaleX, scaleY);
		}

		if (this.isSticky && this.hold) {
			const minDragDist = MIN_DRAG_DISTANCE_RATIO * this.scene.GRID_SIZE;
			if (Phaser.Math.Distance.BetweenPoints(this.goalPos, this.stickPos) > minDragDist) {
				this.isSticky = false;
				this.goalPos.add(this.offset);
				this.clickBlock = true;

				this.emit("grab");

				this.clearTweens();
				this.liftTween = this.scene.tweens.add({
					targets: this,
					liftSmooth: { from: this.liftSmooth, to: 1 },
					ease: 'Cubic',
					duration: 200
				});
			}
		}

		// Checkmark
		// this.checkmark.x = this.x + 0.33*this.scene.GRID_SIZE;
		// this.checkmark.y = this.y + 0.3*this.scene.GRID_SIZE;

		// Recharging generators
		if (generator || dispenser) {
			this.recoverTimers();
		}
		if (generator) {
			this.image.setTint(this.chargeBlock ? 0x777777 : 0xFFFFFF);
			this.generatorTimer.setVisible(this.chargeBlock);
		}

		// Automatic dispensers
		if (dispenser) {
			this.dispenserTimer.setVisible(this.dispenserCharges == 0);
		}

		// All generators
		if (this.bolt.x != this.x || this.bolt.y != this.y) {
			this.bolt.setPosition(this.x, this.y);
		}
		const boltDepth = this.hold || this.spawnBlocked ? DEPTH.RAISED_ITEM_BOLTS : DEPTH.ITEM_BOLTS;
		if (this.bolt.depth != boltDepth) {
			this.bolt.setDepth(boltDepth);
		}
		const boltVisible = this.visible && !!generator && !this.blocked && !this.chargeBlock;
		if (this.bolt.visible != boltVisible) {
			this.bolt.setVisible(boltVisible);
		}
		if (generator && !this.blocked) {
			if (this.bolt.visible) {
				this.bolt.setScale(0.75 * this.scene.GRID_SIZE / this.bolt.width * (0.9 + 0.1 * Math.sin(1*time/1000)));
				this.bolt.setAlpha(2.0 + 2.0*Math.sin(1*time/1000));
			}
		}

		// Timer
		if ((generator && this.generatorTimer.visible) || (dispenser && this.dispenserTimer.visible)) {
			this.redrawTimer();
		}

		// 	if (this.drops && (!this.chargeBlock || this.isFinal || this.itemData.recharge)) {
		// 		this.emit('click');
		// 		this.emit('click');
		// 	}
		// }

		if (dispenser && this.dispenserCharges > 0) {
			this.emit('dispense');
		}
		this.ability?.update();
	}

	updatePassive(now: number) {
		this.recoverTimers(now);
		if (this.itemData.dispenser && this.dispenserCharges > 0) {
			this.emit('dispense');
		}
	}

	private recoverCharges(
		charges: number,
		timestamp: number,
		generator: {
			maxCharges: number;
			rechargeCount?: number;
			rechargeTime?: number;
			depletable?: boolean;
		},
		now: number,
	): { charges: number, timestamp: number } {
		const { maxCharges, rechargeTime = 0, depletable } = generator;

		// Fully charged
		charges = Math.max(0, Math.min(charges, maxCharges));
		if (charges >= maxCharges) { return { charges, timestamp: 0 }; }

		// Depletable items charge once before use; partially used items never refill.
		if (depletable && charges > 0) { return { charges, timestamp: 0 }; }

		// Items without a recharge delay are ready immediately.
		if (rechargeTime <= 0) { return { charges: maxCharges, timestamp: 0 }; }

		// Set timestamp if generator was idling
		if (timestamp <= 0) { timestamp = now + rechargeTime; }

		// Still busy charging
		if (now < timestamp) { return { charges, timestamp }; }

		// Increase charges
		const count = Math.max(1, generator.rechargeCount || 1);
		const intervals = depletable ? 1 : Math.floor((now - timestamp) / rechargeTime) + 1;
		charges = Math.min(maxCharges, charges + intervals * count);
		timestamp = charges >= maxCharges || depletable ? 0 : timestamp + intervals * rechargeTime;

		return { charges, timestamp };
	}

	private recoverTimers(now: number = Date.now(), notify: boolean = true) {
		const { generator, dispenser } = this.itemData;
		const previousCharges = this.charges;
		const previousDispenserCharges = this.dispenserCharges;

		if (generator) {
			const recovered = this.recoverCharges(this.charges, this.rechargeTimestamp, generator, now);
			this.charges = recovered.charges;
			this.rechargeTimestamp = recovered.timestamp;
		}
		if (dispenser) {
			const recovered = this.recoverCharges(this.dispenserCharges, this.dispenserTimestamp, dispenser, now);
			this.dispenserCharges = recovered.charges;
			this.dispenserTimestamp = recovered.timestamp;
		}
		if (previousCharges != this.charges || previousDispenserCharges != this.dispenserCharges) {
			this.updateText();
			const becameReady = (previousCharges == 0 && this.charges > 0)
				|| (previousDispenserCharges == 0 && this.dispenserCharges > 0);
			if (notify && becameReady) {
				this.emit("recharged");
			}
		}
	}

	redrawTimer(now: number = Date.now()) {
		if (this.itemData.generator && this.generatorTimer.visible) {
			const end = this.rechargeTimestamp;
			const duration = this.itemData.generator.rechargeTime ?? 0;
			const start = end - duration;
			this.generatorTimer.setProgress(duration > 0 ? (now - start) / duration : 1);
		}

		if (this.itemData.dispenser && this.dispenserTimer.visible) {
			const end = this.dispenserTimestamp;
			const duration = this.itemData.dispenser.rechargeTime ?? 0;
			const start = end - duration;
			this.dispenserTimer.setProgress(duration > 0 ? (now - start) / duration : 1);
		}
	}

	upgrade(other: Item) {
		this._category = this.category;
		this.tier += 1;

		this.bolt.setVisible(false);
		this.image.setTint(0xFFFFFF);
		this.generatorTimer.setVisible(false);
		this.dispenserTimer.setVisible(false);

		this.charges = this.itemData.generator?.maxCharges ?? 0;
		this.rechargeTimestamp = 0;

		if (this.itemData.dispenser) {
			this.dispenserCharges = Math.min(
				this.dispenserCharges + other.dispenserCharges + 1,
				this.itemData.dispenser.maxCharges
			);
			this.dispenserTimestamp = Date.now() + (this.itemData.dispenser.rechargeTime ?? 0);
		}

		this.cycle = 0;
		this.updateText();
		this.updateImage();

		this.ability?.destroy();
		this.ability = undefined;
		this.refreshAbility();
	}

	attachToGrid(grid?: Grid) {
		if (this.grid == grid) { return; }
		this.ability?.destroy();
		this.ability = undefined;
		this.grid = grid;
		this.refreshAbility();
	}

	private refreshAbility() {
		this.ability?.destroy();
		this.ability = undefined;
		const definition = this.itemData.ability;
		if (this.grid && definition) {
			this.ability = createAbilityBehavior(this, this.grid, definition);
		}
	}

	updateImage() {
		this.image.setItem(this.category, this.tier).resize(this.scene.GRID_SIZE);
		this.image.setTint(this.itemData.generator && this.chargeBlock ? 0x777777 : 0xFFFFFF);

		this.grass.y = this.scene.CELL_SIZE/2;

		if (this.sightBlocked) {
			this.grass.setVisible(true);
			this.grass.setOrigin(0.5, 1.0);
			this.grass.setScale(1.9 * this.scene.CELL_SIZE / this.grass.width);
			this.grass.setAlpha(0.95);
			this.image.setTint(0xBBBBBB);
		}
		else {
			if (this.blocked) {
				this.grass.setVisible(true);
				this.grass.setOrigin(0.5, 1.0);
				this.grass.setScale(1.4 * this.scene.CELL_SIZE / this.grass.width);
				this.grass.setAlpha(0.45);
				// this.image.setTint(0x999999);
				this.image.setTint(0xBBBBBB);
				this.image.setAlpha(0.85);
			}
			else {
				this.grass.setVisible(false);
			}
		}

		if (this.input) {
			this.input.hitArea.setTo(-this.scene.GRID_SIZE/2, -this.scene.GRID_SIZE/2, this.scene.GRID_SIZE, this.scene.GRID_SIZE);
		}
	}

	updateText() {
		this.debugText.setVisible(this.hasCharges ? true : false);
		this.debugText.setText(`${this.charges} / ${this.itemData?.generator?.maxCharges}`);
	}

	get slot(): Slot {
		return this._slot;
	}

	place(slot: Slot, pos: Phaser.Math.Vector2, strict: boolean=false) {
		this._slot = slot;
		this.stickPos.copy(pos);
		this.goalPos.copy(pos);
		if (strict) {
			this.x = pos.x;
			this.y = pos.y;
		}
		this.bolt.setPosition(this.x, this.y);

		if (this.blocked) {
			const grassIndex = (2*slot.x + slot.y) % 3;
			const grassKey = ["tall_grass_1", "tall_grass_2", "tall_grass_3"][grassIndex];
			this.grass.setTexture(grassKey);
			this.grass.scaleX *= ((slot.x + 2*slot.y) % 2 == 0) ? 1 : -1;
		}
	}

	setSpawn(pos: Phaser.Math.Vector2) {
		const hasMoved = !(this.x == pos.x && this.y == pos.y);
		this.x = pos.x;
		this.y = pos.y;
		this.bolt.setPosition(this.x, this.y);
		
		// Block input for 230 ms to prevent misclicks
		this.input!.enabled = false;
		this.spawnBlocked = true;

		this.scene.addEvent(230, () => {
			if (this.scene) {
				this.input!.enabled = true;
				this.spawnBlocked = false;

				if (hasMoved) {
					this.startWobbleAnimation();
				}
			}
		}, this);

		if (!hasMoved) {
			this.startWobbleAnimation();
		}
	}

	openSight() {
		this.sightBlocked = false;
		this.updateImage();
	}

	use() {
		if (this.itemData.generator) {
			this.cycle = (this.cycle + 1) % (this.drops?.length || 1);
			this.charges -= 1;
			this.updateText();

			if (this.rechargeTimestamp == 0) {
				this.rechargeTimestamp = Date.now() + (this.itemData.generator.rechargeTime ?? 0);
			}
	
			if (this.charges <= 0) {
				this.emit("depleted", !this.itemData.generator.depletable);
			}
		}
	}

	dispense() {
		if (this.itemData.dispenser) {
			this.dispenserCharges -= 1;
			this.updateText();
	
			if (this.dispenserTimestamp == 0) {
				this.dispenserTimestamp = Date.now() + (this.itemData.dispenser.rechargeTime ?? 0);
			}

			if (this.dispenserCharges <= 0 && this.itemData.dispenser.depletable) {
				this.emit("depleted", false);
			}
		}
	}

	recharge() {
		const generator = this.itemData.generator;
		if (generator) {
			const count = Math.max(1, generator.rechargeCount || 1);
			this.charges = Math.min(generator.maxCharges, this.charges + count);
			this.rechargeTimestamp = this.charges >= generator.maxCharges || generator.depletable
				? 0 : Date.now() + (generator.rechargeTime ?? 0);
			this.updateText();
			this.emit("recharged");
		}
	}

	startHintAnimation(repeat: number=1) {
		this.clearTweens();

		this.hintTween = this.scene.tweens.add({
			targets: this,
			hintAnimation: { from: 1, to: 1.35 },
			yoyo: true,
			ease: 'Sine.Out',
			duration: 300,
			repeat,
			onComplete: () => {
				if (this.scene) {
					this.hintTween = this.scene.tweens.add({
						targets: this,
						hintAnimation: { from: 1, to: 1.15 },
						yoyo: true,
						ease: 'Sine.Out',
						duration: 200,
						onComplete: () => {
							if (this.scene && repeat == 1) {
								this.hintTween = this.scene.tweens.add({
									targets: this,
									hintAnimation: { from: 1, to: 1.03 },
									yoyo: true,
									ease: 'Sine.Out',
									duration: 100
								});
							}
						}
					});
				}
			}
		});
	}

	startMergeAnimation() {
		this.clearTweens();

		this.mergeTween = this.scene.tweens.add({
			targets: this,
			mergeAnimation: { from: 1, to: 1.25 },
			yoyo: true,
			ease: 'Sine.Out',
			duration: 200,
			onComplete: () => {
				if (this.scene) {
					this.mergeTween = this.scene.tweens.add({
						targets: this,
						mergeAnimation: { from: 1, to: 1.05 },
						yoyo: true,
						ease: 'Sine.Out',
						duration: 120,
					});
				}
			}
		});
	}

	startWobbleAnimation() {
		this.clearTweens();

		this.mergeTween = this.scene.tweens.add({
			targets: this,
			wobbleAnimation: { from: 1, to: 0.92 },
			yoyo: true,
			ease: 'Sine.Out',
			duration: 70,
			onComplete: () => {
				if (this.scene) {
					this.mergeTween = this.scene.tweens.add({
						targets: this,
						wobbleAnimation: { from: 1, to: 1.02 },
						yoyo: true,
						ease: 'Sine.Out',
						duration: 40,
					});
				}
			}
		});
	}

	startShakeAnimation() {
		this.clearTweens();

		this.shakeTween = this.scene.tweens.add({
			targets: this,
			shakeProgress: { from: 0, to: 1 },
			duration: 400,
			ease: 'Linear',
			onUpdate: () => {
				const progress = this.shakeProgress;
				const fade = (1 - progress) ** 2;
				this.image.x = Math.sin(progress * Math.PI * 8) * fade * 0.12 * this.scene.GRID_SIZE;
			},
			onComplete: () => {
				this.image.x = 0;
			}
		});
	}

	clearTweens() {
		if (this.mergeTween) {
			this.mergeTween.stop();
			this.mergeAnimation = 1;
			this.wobbleAnimation = 1;
		}
		if (this.hintTween) {
			this.hintTween.stop();
			this.hintAnimation = 1;
		}
		if (this.shakeTween) {
			this.shakeTween.stop();
			this.shakeProgress = 0;
			this.image.x = 0;
		}
	}

	showCheckmark(visible: boolean) {
		this.checkmark.setVisible(visible);
	}

	setVisible(visible: boolean): this {
		super.setVisible(visible);
		if (!visible) { this.grid?.autoMerges.interruptFor(this, "hidden"); }
		this.ability?.wake();
		this.bolt.setVisible(visible && !!this.drops && !this.blocked && !this.chargeBlock);
		// if (!visible) { this.showCheckmark(false); }
		return this;
	}

	destroy(fromScene?: boolean) {
		if (!this.scene) { return; }
		this.attachToGrid(undefined);
		this.scene.tweens.killTweensOf(this);
		this.bolt.destroy(fromScene);
		super.destroy(fromScene);
	}

	canMerge(other: Item) {
		return this.category == other.category
			&& this.tier == other.tier
			&& !this.isFinal
			&& !this.sightBlocked
			&& !other.sightBlocked;
	}

	get canAutoMerge(): boolean {
		const { generator, ability } = this.itemData;
		return !generator && !ability;
	}

	get chargeBlock(): boolean {
		return (this.charges == 0);
	}

	get rechargeTimeRemaining(): number {
		const generator = this.itemData.generator;
		if (!generator
			|| this.charges >= generator.maxCharges
			|| (generator.depletable && this.charges > 0)
			|| !this.rechargeTimestamp) {
			return 0;
		}
		return Math.max(0, this.rechargeTimestamp - Date.now());
	}

	get rechargeCost(): number {
		// TODO: Rebalance
		return Math.ceil(this.rechargeTimeRemaining / (60 * 1000));
	}

	get hasCharges(): boolean {
		return !!this.itemData.generator || !!this.itemData.dispenser;
	}

	get isGeneratorCategory(): boolean | undefined {
		const finalItem = itemData[this.category][itemData[this.category].length-1];
		return (finalItem.generator && !finalItem.generator.depletable);
	}

	get canDepleteInSlot(): boolean {
		const generator = this.itemData?.generator;
		if (generator) {
			return this.charges == 1 && !!generator.depletable && !generator.depleteDrop && generator.depleteInSlot !== false;
		}
		return false;
	}

	get canDispenseInSlot(): boolean {
		return this.dispenserCharges == 1 && !!this.itemData.dispenser?.depletable;
	}

	get isFinal(): boolean {
		return this.tier == itemData[this.category].length;
	}

	get category(): ItemCategory {
		return this.itemData.categoryAlias ?? this._category;
	}

	get itemData(): ItemData {
		let d = itemData[this._category][this.tier-1];
		if (d === undefined) {
			console.warn(`Item: Cannot find itemData for (${this._category}:${this.tier})`);
		}
		return d;
	}

	get drops() {
		if (this.ability?.drops) {
			return this.ability.drops;
		}

		const generator = this.itemData.generator;
		if (!generator?.unlockedOnly) {
			return generator?.items;
		}

		const categories = this.scene.getUnlockedItemCategories();
		return generator.items.filter(item => categories.has(item.category));
	}

	get depleteDrop() {
		return this.itemData.generator?.depleteDrop;
	}

	get nextTier(): ItemData | null {
		if (!this.isFinal) {
			return itemData[this.category][this.tier];
		}
		return null;
	}

	makeInteractive() {
		this.removeInteractive();
		this.setInteractive({
			useHandCursor: true,
			draggable: true,
			hitArea: new Phaser.Geom.Rectangle(-this.scene.GRID_SIZE/2, -this.scene.GRID_SIZE/2, this.scene.GRID_SIZE, this.scene.GRID_SIZE),
			hitAreaCallback: Phaser.Geom.Rectangle.Contains
		})
			.on('pointerout', this.onOut, this)
			.on('pointerdown', this.onDown, this)
			.on('pointerup', this.onUp, this)
			.on('dragstart', this.onDragStart, this)
			.on('drag', this.onDrag, this)
			.on('dragend', this.onDragEnd, this);
	}

	get hold(): boolean {
		return this._hold;
	}

	get drag(): boolean {
		return !this.isSticky && this.hold;
	}

	set hold(value: boolean) {
		const changed = value != this._hold;
		if (value != this._hold) {
			if (this.holdTween) {
				this.holdTween.stop();
			}
			if (value) {
				this.holdTween = this.scene.tweens.add({
					targets: this,
					holdSmooth: { from: 0.0, to: 1.0 },
					ease: 'Cubic.Out',
					duration: 100
				});
			}
			else {
				this.holdTween = this.scene.tweens.add({
					targets: this,
					holdSmooth: { from: 1.0, to: 0.0 },
					ease: (v: number) => {
						return Phaser.Math.Easing.Elastic.Out(v, 1.5, 0.5);
					},
					duration: 500
				});
			}
		}

		this._hold = value;
		if (changed) { this.emit("holdChanged"); }
	}

	onOut(pointer: Phaser.Input.Pointer, event: Phaser.Types.Input.EventData) {
		this.hold = false;
	}

	onDown(pointer: Phaser.Input.Pointer, localX: number, localY: number, event: Phaser.Types.Input.EventData) {
		this.hold = true;
	}

	onUp(pointer: Phaser.Input.Pointer, localX: number, localY: number, event: Phaser.Types.Input.EventData) {
		if (this.hold) {
			this.hold = false;

			if (!this.clickBlock) {
				this.emit("click");
			}
		}
		this.clickBlock = false;
	}

	cancelDrag() {
		if (this.hold) { this.clickBlock = true; }
		this.hold = false;
		this.isSticky = true;
		if (this.liftTween) { this.liftTween.stop(); }
		this.liftSmooth = 0;
	}

	onDragStart(pointer, dragX, dragY) {
		this.blockedDragAttempted = false;
		if (!this.blocked) {
			this.offset.set(dragX, dragY);
		}
	}

	onDrag(pointer, dragX, dragY) {
		if (!this.blocked) {
			this.goalPos.set(
				dragX,
				dragY
			);
			// this.goalPos.add(this.isSticky ? this.stickPos : this.offset);
			if (!this.isSticky) {
				this.goalPos.add(this.offset);
			}

			this.emit("move", this.goalPos);
		}
		else if (!this.blockedDragAttempted && pointer.getDistance() > MIN_DRAG_DISTANCE_RATIO * this.scene.GRID_SIZE) {
			this.blockedDragAttempted = true;
			this.startShakeAnimation();
		}
	}

	onDragEnd(pointer, dragX, dragY, dropped) {
		if (!this.blocked) {
			if (this.isSticky) {
				this.goalPos.copy(this.stickPos);
			}
			else {
				this.hold = false;
				this.stickPos.copy(this.goalPos);
				this.emit("drop", this.goalPos, new Phaser.Math.Vector2(pointer.worldX, pointer.worldY));
			}
			this.isSticky = true;

			if (this.scene) {
				this.liftTween = this.scene.tweens.add({
					targets: this,
					liftSmooth: { from: this.liftSmooth, to: 0 },
					ease: 'Cubic',
					duration: 200
				});
			}
		}
	}


	serialize(): ItemState {
		const data: ItemState = {
			category: this._category,
			tier: this.tier,
		};
		if (this.blocked) { data.blocked = true; }
		if (this.itemData.generator) {
			data.cycle = this.cycle;
			data.charges = this.charges;
			data.rechargeTimestamp = this.rechargeTimestamp;
		}
		if (this.itemData.dispenser) {
			data.dispenserCharges = this.dispenserCharges;
			data.dispenserTimestamp = this.dispenserTimestamp;
		}
		return data;
	}

	deserialize(data: ItemState, now: number = Date.now()) {
		this.blocked = data.blocked ?? false;
		this.sightBlocked = this.blocked;
		if (this.itemData.generator) {
			this.cycle = (data.cycle ?? 0) % (this.itemData.generator.items.length || 1);
			this.charges = data.charges ?? this.charges;
			this.rechargeTimestamp = data.rechargeTimestamp ?? this.rechargeTimestamp;
		}
		if (this.itemData.dispenser) {
			this.dispenserCharges = data.dispenserCharges ?? this.dispenserCharges;
			this.dispenserTimestamp = data.dispenserTimestamp ?? this.dispenserTimestamp;
		}
		this.recoverTimers(now, false);
		this.updateText();
		this.updateImage();
		this.refreshAbility();
	}
}
