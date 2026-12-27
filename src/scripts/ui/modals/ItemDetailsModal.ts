import { GameScene } from "@/scripts/scenes/GameScene";
import { gameState } from "@/scripts/GameState";
import { Modal } from "@/scripts/ui/modals/Modal";
import { ItemCell } from "@/scripts/items/ItemCell";
import { itemData } from "@/scripts/items";
import type { ItemCategory } from "@/scripts/items";
import { itemCategoryDetails } from "@/scripts/items/definitions/categoryDetails";
import { COLOR } from "@/scripts/constants";
import { colorToString } from "@/scripts/utils";

const COLUMNS = 4;

interface ChainItem {
	box: ItemCell;
	tierLabel: Phaser.GameObjects.Text;
}

interface DetailsSection {
	container: Phaser.GameObjects.Container;
	title: Phaser.GameObjects.Text;
	boxes: ItemCell[];
}

export class ItemDetailsModal extends Modal {
	private content: Phaser.GameObjects.Container;
	private chainItems: ChainItem[] = [];
	private chainLength = 0;
	private sections: DetailsSection[] = [];
	private layoutBounds?: Phaser.Geom.Rectangle;
	private layoutUnit = 1;

	constructor(scene: GameScene) {
		super(scene);

		this.content = this.scene.add.container(0, 0);
		this.add(this.content);
	}

	onScreenResize(bounds: Phaser.Geom.Rectangle, unit: number) {
		this.layoutBounds = bounds;
		this.layoutUnit = unit;

		const width = bounds.width - 4 * unit;
		const padding = 8 * unit;
		const innerWidth = width - 2 * padding;
		const gap = 6 * unit;
		const size = (innerWidth - gap * (COLUMNS - 1)) / COLUMNS;
		const gridHeight = (count: number) => {
			const rows = Math.ceil(count / COLUMNS);
			return rows * size + Math.max(0, rows - 1) * gap;
		};

		this.resizeGrid(this.chainItems.map(({ box }) => box), padding, size, gap, unit);
		this.chainItems.forEach(({ box, tierLabel }) => {
			tierLabel.setPosition(box.x, box.y + 0.52 * size);
			tierLabel.setFontSize(size / 5);
		});
		let top = padding + gridHeight(this.chainLength);

		for (const section of this.sections) {
			section.container.setPosition(0, top);
			section.title.setPosition(0, 6 * unit);
			section.title.setFontSize(4 * unit);
			section.title.setWordWrapWidth(innerWidth);

			const gridTop = section.title.y + section.title.height + 3 * unit;
			this.resizeGrid(section.boxes, gridTop, size, gap, unit, true);
			top += gridTop + gridHeight(section.boxes.length);
		}

		const height = top + padding;
		// Keep longer chains and multiple sections inside the available bounds,
		// reserving space above the background for the modal title.
		const scale = Math.min(1, (bounds.height - 12 * unit) / height);
		this.width = width * scale;
		this.height = height * scale;
		this.content.setScale(scale);
		this.content.setPosition(bounds.centerX, bounds.centerY - this.height / 2);

		super.onScreenResize(bounds, unit * scale);
	}

	update(time: number, delta: number) {
		super.update(time, delta);
		this.chainItems.forEach(({ box }) => box.update(time, delta));
		this.sections.forEach((section) => {
			section.boxes.forEach((box) => box.update(time, delta));
		});
	}

	setCategory(category: ItemCategory) {
		this.chainItems.forEach(({ box, tierLabel }) => {
			box.setVisible(false);
			tierLabel.setVisible(false);
		});

		this.chainLength = itemData[category].length;
		let highestDiscoveredTier = 0;
		itemData[category].forEach((_, index) => {
			if (gameState.isDiscovered(category, index + 1)) {
				highestDiscoveredTier = index + 1;
			}
		});

		itemData[category].forEach((item, index) => {
			if (!this.chainItems[index]) {
				const box = this.createPreview();
				const tierLabel = this.scene.addText({
					size: 1,
					weight: this.scene.weights.bold,
					color: colorToString(COLOR.BORDER),
					text: (index + 1).toString(),
					alpha: 0.6,
					origin: [0.5, 0],
				});
				this.chainItems.push({ box, tierLabel });
				this.content.add([box, tierLabel]);
			}
			const { box, tierLabel } = this.chainItems[index];
			box.setItem(item, { tier: index + 1 }).setVisible(true);
			box.setExplored(
				gameState.isDiscovered(category, index + 1),
				index + 1 <= highestDiscoveredTier,
			);
			tierLabel.setVisible(true);
		});

		this.sections.forEach((section) => section.container.destroy());
		this.sections = [];

		for (const details of itemCategoryDetails[category] ?? []) {
			if (details.categories.length === 0) {
				continue;
			}

			const container = this.scene.add.container(0, 0);
			this.content.add(container);
			const title = this.scene.addText({
				size: 40,
				weight: this.scene.weights.bold,
				color: "#000",
				text: details.title,
				origin: [0.5, 0],
			});
			container.add(title);

			const boxes = details.categories.map((relatedCategory) => {
				const items = itemData[relatedCategory];
				const tier = details.produces
					? 1
					: Math.max(1, items.findIndex(item => item.generator || item.dispenser) + 1);

				const box = this.createPreview();
				box.setItem(items[tier - 1], { tier, category: relatedCategory });
				box.setExplored(
					gameState.isDiscovered(relatedCategory, tier),
					!details.produces,
				);
				box.on("showDetails", () => {
					if (this.isOpen) {
						this.setCategory(relatedCategory);
					}
				});
				container.add(box);
				return box;
			});
			this.sections.push({ container, title, boxes });
		}

		this.title.setText(category.charAt(0).toUpperCase() + category.slice(1));
		if (this.layoutBounds) {
			this.onScreenResize(this.layoutBounds, this.layoutUnit);
		}
	}

	private createPreview(): ItemCell {
		return new ItemCell(
			this.scene,
			0,
			0,
			100,
			{ color: COLOR.BUTTON },
		);
	}

	private resizeGrid(
		boxes: ItemCell[],
		top: number,
		size: number,
		gap: number,
		unit: number,
		centerRows = false,
	) {
		boxes.forEach((box, i) => {
			const col = i % COLUMNS;
			const row = Math.floor(i / COLUMNS);
			const columns = centerRows
				? Math.min(COLUMNS, boxes.length - row * COLUMNS)
				: COLUMNS;
			const rowWidth = columns * size + (columns - 1) * gap;
			box.x = -rowWidth / 2 + (col + 0.5) * size + col * gap;
			box.y = top + (row + 0.5) * size + row * gap;
			box.resize(size, unit);
		});
	}
}
