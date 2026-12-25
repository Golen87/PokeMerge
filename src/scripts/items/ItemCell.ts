import { GameScene } from "../scenes/GameScene";
import { Button } from "@/scripts/ui/elements/Button";
import { ItemImage } from "./ItemImage";
import type ItemData from "./ItemData";
import type { ItemCategory } from ".";
import { COLOR } from "../constants";

export type ItemCellLabel = "tier" | "count";

export interface ItemCellOptions {
	color?: number;
	labels?: Partial<Record<ItemCellLabel, boolean>>;
	interactive?: boolean;
	fullCellInteractive?: boolean;
}

export interface ItemCellContentOptions {
	tier?: number;
	category?: ItemCategory;
	count?: number;
	// With a maximum, show progress and highlight completion; otherwise show ×count.
	maxCount?: number;
}

export class ItemCell extends Phaser.GameObjects.Container {
	public scene: GameScene;
	public size: number;

	private background: Phaser.GameObjects.Image;
	private image: ItemImage;
	private infoButton: InfoButton;
	private labels: Record<ItemCellLabel, Phaser.GameObjects.Text>;
	private visibleLabels: Record<ItemCellLabel, boolean>;
	private cellColor: number;
	private interactive: boolean;
	private discovered = false;
	private known = false;
	private tier?: number;
	private detailsCategory?: ItemCategory;
	private currentCount = 0;
	private maxCount?: number;

	constructor(
		scene: GameScene,
		x: number,
		y: number,
		size: number,
		options: ItemCellOptions = {},
	) {
		super(scene, x, y);
		this.scene = scene;
		this.cellColor = options.color ?? COLOR.BUTTON;
		this.interactive = options.interactive ?? true;
		this.visibleLabels = { tier: false, count: false, ...options.labels };

		this.background = scene.add.image(0, 0, "cell");
		this.add(this.background);

		this.image = new ItemImage(scene, 0, 0, size);
		this.add(this.image);

		this.labels = {
			tier: scene.addText({
				size: 1,
				weight: scene.weights.bold,
				color: "#000",
			}),
			count: scene.addText({
				size: 1,
				weight: scene.weights.bold,
				color: "#000",
				origin: 1,
			}),
		};
		this.add(Object.values(this.labels));

		this.infoButton = new InfoButton(
			scene,
			options.fullCellInteractive ? this.background : undefined,
		);
		this.add(this.infoButton);
		this.infoButton.on("click", () => {
			if (this.detailsCategory) {
				this.emit("showDetails", this.detailsCategory);
			}
		});

		this.setUnknown();
		this.resize(size);
	}

	update(time: number, delta: number) {
		this.infoButton.update(time, delta);
	}

	resize(size: number, unit: number = this.scene.layout.unit) {
		this.size = size;
		this.setSize(size, size);
		this.background.setScale(size / this.background.width);
		this.image.resize(size);

		const offset = 0.55 * size;
		this.labels.tier.setPosition(-offset, -offset);
		this.labels.tier.setFontSize(size / 5).setStroke("#FFF", size / 20);
		this.labels.count.setPosition(offset, offset);
		this.labels.count.setFontSize(size / 4).setStroke("#FFF", size / 16);

		const radius = 0.12 * size;
		const x = offset - radius;
		const y = -offset + radius;
		this.infoButton.setPosition(x, y).resize(radius, unit);

		return this;
	}

	setItem(data: ItemData, options: ItemCellContentOptions = {}): this {
		this.known = true;
		this.image.setItemData(data);
		this.detailsCategory = options.category;
		this.maxCount = options.maxCount;
		this.setTier(options.tier);
		this.setCount(options.count ?? 0);
		this.setExplored(true);
		this.updateInteractivity();
		return this;
	}

	setUnknown(): this {
		this.known = false;
		this.image.setItemData();
		this.detailsCategory = undefined;
		this.maxCount = undefined;
		this.setTier(undefined);
		this.setCount(0);
		this.setExplored(false);
		this.updateInteractivity();
		return this;
	}

	setEmpty(): this {
		return this.setUnknown();
	}

	setTier(tier?: number): this {
		this.tier = tier;
		this.labels.tier.setText(tier === undefined ? "" : `lv. ${tier}`);
		this.updateLabelVisibility();
		return this;
	}

	setCount(amount: number, maxCount = this.maxCount): this {
		this.maxCount = maxCount;
		this.currentCount =
			maxCount === undefined ? amount : Math.min(amount, maxCount);
		this.labels.count.setText(
			maxCount === undefined
				? `×${this.currentCount}`
				: `${this.currentCount}/${maxCount}`,
		);
		this.updateBackgroundColor();
		return this;
	}

	setLabels(labels: Partial<Record<ItemCellLabel, boolean>>): this {
		Object.assign(this.visibleLabels, labels);
		this.updateLabelVisibility();
		return this;
	}

	setBackgroundColor(color: number): this {
		this.cellColor = color;
		this.updateBackgroundColor();
		return this;
	}

	setExplored(discovered: boolean, showSilhouette = true): this {
		this.discovered = discovered;
		this.image.setExplored(discovered, showSilhouette);
		this.updateLabelVisibility();
		this.updateInteractivity();
		return this;
	}

	setEnabled(enabled: boolean): this {
		this.interactive = enabled;
		this.updateInteractivity();
		return this;
	}

	private updateLabelVisibility() {
		this.labels.tier.setVisible(
			this.known &&
				this.discovered &&
				this.tier !== undefined &&
				this.visibleLabels.tier,
		);
		this.labels.count.setVisible(this.known && this.visibleLabels.count);
	}

	private updateBackgroundColor() {
		const complete =
			this.known &&
			this.maxCount !== undefined &&
			this.currentCount >= this.maxCount;
		this.background.setTint(complete ? COLOR.SUCCESS : this.cellColor);
	}

	private updateInteractivity() {
		const enabled =
			this.interactive &&
			this.known &&
			this.discovered &&
			!this.image.isBlank &&
			this.detailsCategory !== undefined;
		this.infoButton.setEnabled(enabled);
	}
}

class InfoButton extends Button {
	private image: Phaser.GameObjects.Image;
	private outline: Phaser.GameObjects.Image;

	constructor(
		scene: GameScene,
		private cellBackground?: Phaser.GameObjects.Image,
	) {
		super(scene, 0, 0);
		this.outline = scene.add.image(0, 0, "circle").setTint(COLOR.MODAL);
		this.image = scene.add.image(0, 0, "info");
		this.add([this.outline, this.image]);

		this.makeInteractive(this.image, {
			hitArea: new Phaser.Geom.Circle(),
			hitAreaCallback: Phaser.Geom.Circle.Contains,
		});
		// Only opt-in cells intercept clicks outside the info icon.
		if (cellBackground) {
			this.makeInteractive(cellBackground);
		}
	}

	resize(radius: number, unit: number): this {
		const outlineRadius = radius + 0.5 * unit;
		this.outline.setScale((2 * outlineRadius) / this.outline.width);
		const imageScale = (2 * radius) / this.image.width;
		this.image.setScale(imageScale);
		// Hit areas use unscaled texture coordinates.
		this.image.input!.hitArea.setTo(
			this.image.width / 2,
			this.image.height / 2,
			(2 * outlineRadius) / imageScale,
		);
		return this;
	}

	override update(time: number, delta: number) {
		this.setScale(1.0 - 0.2 * this.holdSmooth);
	}

	setEnabled(enabled: boolean): this {
		this.setVisible(enabled);
		this.image.input!.enabled = enabled;
		if (this.cellBackground) {
			this.cellBackground.input!.enabled = enabled;
		}
		if (!enabled) {
			this.hold = false;
		}
		return this;
	}

	override onOut(
		pointer: Phaser.Input.Pointer,
		event: Phaser.Types.Input.EventData,
	) {
		if (this.cellBackground) {
			// Moving between the cell and its icon keeps the same button press.
			const targets = [this.cellBackground, this.image];
			const hits = this.scene.input.manager.hitTest(
				pointer,
				targets,
				pointer.camera,
				[],
			);
			if (hits.length > 0) {
				return;
			}
		}
		super.onOut(pointer, event);
	}

	override onDown(
		pointer: Phaser.Input.Pointer,
		localX: number,
		localY: number,
		event: Phaser.Types.Input.EventData,
	) {
		event.stopPropagation();
		super.onDown(pointer, localX, localY, event);
	}

	override onUp(
		pointer: Phaser.Input.Pointer,
		localX: number,
		localY: number,
		event: Phaser.Types.Input.EventData,
	) {
		event.stopPropagation();
		super.onUp(pointer, localX, localY, event);
	}
}
