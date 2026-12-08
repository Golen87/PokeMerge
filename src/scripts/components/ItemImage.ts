import { itemData } from "../items";
import type { ItemCategory } from "../items";
import type ItemData from "../items/ItemData";

export class ItemImage extends Phaser.GameObjects.Image {
	private itemData?: ItemData;
	private size: number;
	private showQuestion = false;

	constructor(scene: Phaser.Scene, x: number, y: number, size: number) {
		super(scene, x, y, "question");
		scene.add.existing(this);
		this.resize(size);
	}

	setItem(category: ItemCategory, tier: number): this {
		// Item tiers are one-based.
		const data = itemData[category]?.[tier - 1];
		if (!data) {
			console.warn(`ItemImage: Cannot find itemData for (${category}:${tier})`);
		}
		return this.setItemData(data);
	}

	setItemData(data?: ItemData): this {
		this.itemData = data;
		return this.updateTexture();
	}

	setExplored(discovered: boolean, showSilhouette = true): this {
		this.showQuestion = !discovered && !showSilhouette;
		this.setTint(discovered ? 0xffffff : 0);
		this.setAlpha(discovered ? 1.0 : 0.5);
		return this.updateTexture();
	}

	private updateTexture(): this {
		const data = this.showQuestion ? undefined : this.itemData;
		this.setTexture(data?.textureKey ?? data?.key ?? "question", data?.frame);

		const height = Math.max(this.width, this.height);
		this.setOrigin(0.5, data ? 1 - this.width / height / 2 : 0.5);
		return this.resize(this.size);
	}

	resize(size: number): this {
		this.size = size;
		return this.setScale(this.baseScale);
	}

	get isQuestion(): boolean {
		return this.texture.key === "question";
	}

	// Keep the item's normal scale separate from caller-owned animations.
	get baseScale(): number {
		if (this.itemData && !this.showQuestion) {
			return (this.itemData.scale || 1.0) * this.size / this.width;
		}
		// Unknown items fit the question placeholder inside the available size.
		return this.size / Math.max(this.width, this.height);
	}
}
