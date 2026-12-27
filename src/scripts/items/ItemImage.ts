import { itemData } from ".";
import type { ItemCategory } from ".";
import type ItemData from "./ItemData";

export class ItemImage extends Phaser.GameObjects.Image {
	private itemData?: ItemData;
	private size: number;
	private discovered = true;
	private showBlank = false;

	constructor(scene: Phaser.Scene, x: number, y: number, size: number) {
		super(scene, x, y, "blank");
		scene.add.existing(this);
		this.size = size;
		this.updateTexture();
	}

	setItem(category: ItemCategory, tier: number): this {
		// Item tiers are one-based.
		const data = itemData[category]?.[tier - 1];
		if (!data) {
			console.warn(`ItemImage: Cannot find itemData for (${category}:${tier})`);
		}
		return this.setItemData(data, tier);
	}

	setItemData(data?: ItemData, tier = 1): this {
		this.itemData = data?.categoryAlias
			? itemData[data.categoryAlias]?.[tier - 1] ?? data
			: data;
		return this.updateTexture();
	}

	setExplored(discovered: boolean, showSilhouette = true): this {
		this.discovered = discovered;
		this.showBlank = !discovered && !showSilhouette;
		return this.updateTexture();
	}

	private updateTexture(): this {
		const data = this.showBlank ? undefined : this.itemData;
		const explored = !!data && this.discovered;
		this.setTexture(data?.textureKey ?? data?.key ?? "blank", data?.frame);
		this.setTint(explored ? 0xFFFFFF : 0x000000);
		this.setAlpha(explored ? 1.0 : 0.25);

		const height = Math.max(this.width, this.height);
		this.setOrigin(0.5, data ? 1 - this.width / height / 2 : 0.5);
		return this.resize(this.size);
	}

	resize(size: number): this {
		this.size = size;
		return this.setScale(this.baseScale);
	}

	get isBlank(): boolean {
		return this.texture.key === "blank";
	}

	// Keep the item's normal scale separate from caller-owned animations.
	get baseScale(): number {
		if (this.itemData && !this.isBlank) {
			return (this.itemData.scale || 1.0) * this.size / this.width;
		}
		// Blank placeholders fit inside the available size.
		return this.size / Math.max(this.width, this.height);
	}
}
