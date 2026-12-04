import { GameScene } from "../scenes/GameScene";
import { Button } from "./Button";
import { ItemImage } from "./ItemImage";
import type ItemData from "../items/ItemData";
import type { ItemCategory } from "../items";
import { COLOR } from "../constants";

export type ItemCellLabel = "tier" | "count";

export interface ItemCellOptions {
	color?: number;
	backgroundAlpha?: number;
	labels?: Partial<Record<ItemCellLabel, boolean>>;
	interactive?: boolean;
	clickEvent?: "pointerdown" | "pointerup";
}

export interface ItemCellContentOptions {
	tier?: number;
	category?: ItemCategory;
	count?: number;
	// With a maximum, show progress and highlight completion; otherwise show ×count.
	maxCount?: number;
}

export class ItemCell extends Button {
	public scene: GameScene;
	public size: number;

	private background: Phaser.GameObjects.Image;
	private image: ItemImage;
	private labels: Record<ItemCellLabel, Phaser.GameObjects.Text>;
	private visibleLabels: Record<ItemCellLabel, boolean>;
	private cellColor: number;
	private interactive: boolean;
	private clickEvent: "pointerdown" | "pointerup";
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
		this.clickEvent = options.clickEvent ?? "pointerup";
		this.visibleLabels = { tier: false, count: false, ...options.labels };

		this.background = scene.add.image(0, 0, "cell");
		this.background.setAlpha(options.backgroundAlpha ?? 1);
		this.add(this.background);
		this.makeInteractive(this.background);

		this.image = new ItemImage(scene, 0, 0, size);
		this.add(this.image);

		this.labels = {
			tier: scene.createText(0, 0, 1, scene.weights.bold, "#000"),
			count: scene.createText(0, 0, 1, scene.weights.bold, "#000"),
		};
		this.labels.tier.setOrigin(0);
		this.labels.count.setOrigin(1);
		this.add(Object.values(this.labels));

		this.on("click", () => {
			if (this.detailsCategory) {
				this.emit("showDetails", this.detailsCategory);
			}
		});

		this.setUnknown();
		this.resize(size);
	}

	resize(size: number) {
		this.size = size;
		this.setSize(size, size);
		this.background.setScale(size / this.background.width);
		this.image.resize(size);

		this.labels.tier.setPosition(-size / 2, -size / 2);
		this.labels.tier.setFontSize(size / 5).setStroke("#FFF", size / 20);
		this.labels.count.setPosition(size / 2, size / 2);
		this.labels.count.setFontSize(size / 4).setStroke("#FFF", size / 16);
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

	setTier(tier?: number): this {
		this.tier = tier;
		this.labels.tier.setText(tier === undefined ? "" : `lvl. ${tier}`);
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

	setBackgroundAlpha(alpha: number): this {
		this.background.setAlpha(alpha);
		return this;
	}

	setExplored(discovered: boolean): this {
		this.image.setTint(discovered ? 0xffffff : 0);
		this.image.setAlpha(discovered ? 1.0 : 0.5);
		return this;
	}

	setEnabled(enabled: boolean): this {
		this.interactive = enabled;
		this.updateInteractivity();
		return this;
	}

	override onDown(
		pointer: Phaser.Input.Pointer,
		localX: number,
		localY: number,
		event: Phaser.Types.Input.EventData,
	) {
		if (this.clickEvent === "pointerdown") {
			this.emit("click");
		} else {
			super.onDown(pointer, localX, localY, event);
		}
	}

	private updateLabelVisibility() {
		this.labels.tier.setVisible(
			this.known && this.tier !== undefined && this.visibleLabels.tier,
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
		this.background.input!.enabled = this.interactive && this.known;
		if (!this.background.input!.enabled) {
			this.hold = false;
		}
	}
}
