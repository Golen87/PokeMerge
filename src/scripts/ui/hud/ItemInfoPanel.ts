import { GameScene } from "@/scripts/scenes/GameScene";
import { gameState } from "@/scripts/GameState";
import { Item } from "@/scripts/items/Item";
import { itemData } from "@/scripts/items";
import { RoundRectangle } from "@/scripts/ui/elements/RoundRectangle";
import { ItemCell } from "@/scripts/items/ItemCell";
import { WideButton } from "@/scripts/ui/elements/WideButton";
import { COLOR } from "@/scripts/constants";

export class ItemInfoPanel extends Phaser.GameObjects.Container {
	public scene: GameScene;
	public selected?: Item;
	public prevTier?: number;

	private border: RoundRectangle;
	private background: RoundRectangle;
	private itemName: Phaser.GameObjects.Text;
	private itemDesc: Phaser.GameObjects.Text;
	private emptyText: Phaser.GameObjects.Text;

	private preview: ItemCell;

	private sellButton: WideButton;
	private rechargeButton: WideButton;


	constructor(scene: GameScene) {
		super(scene, 0, 0);
		this.scene = scene;
		scene.add.existing(this);

		this.width = this.scene.W;
		this.height = 0.15 * this.scene.H;

		this.border = new RoundRectangle(this.scene, 0, 0, 100, 100, 25, COLOR.BORDER);
		this.border.setInteractive();
		this.add(this.border);

		this.background = new RoundRectangle(this.scene, 0, 0, 100, 100, 25, COLOR.PANEL);
		this.add(this.background);


		this.itemName = this.scene.addText({
			size: 40,
			weight: this.scene.weights.bold,
			color: "#000",
			text: "Name",
		});
		this.add(this.itemName);

		this.itemDesc = this.scene.addText({
			size: 30,
			color: "#000",
			text: "Desc"
		});
		this.add(this.itemDesc);

		this.emptyText = this.scene.addText({
			size: 30,
			color: "#000",
			text: "Select an item to see more information!",
		});
		this.add(this.emptyText);


		// Selected item preview

		this.preview = new ItemCell(this.scene, 0, 0, 100, { fullCellInteractive: true });
		this.preview.on("showDetails", this.showDetails, this);
		this.add(this.preview);


		this.sellButton = new WideButton(this.scene, 0, 0, 100, 100, "Trash", COLOR.DANGER);
		this.add(this.sellButton);
		this.sellButton.on("click", () => {
			this.emit("sell");
		}, this);


		this.rechargeButton = new WideButton(this.scene, 0, 0, 100, 100, "Recharge", COLOR.SUCCESS);
		this.add(this.rechargeButton);
		this.rechargeButton.on("click", () => {
			this.emit("recharge");
		}, this);


		gameState.on("discovered", this.updateInfo, this);
		this.updateInfo();
	}

	onScreenResize(bounds: Phaser.Geom.Rectangle, unit: number) {
		this.x = bounds.centerX;
		this.y = bounds.centerY;
		this.width = bounds.width - 2*unit;
		this.height = bounds.height - 2*unit;

		const inner = new Phaser.Geom.Rectangle(
			-this.width/2 + 2*unit,
			-this.height/2 + 2*unit,
			this.width - 4*unit,
			this.height - 4*unit
		);


		// Resize border
		this.border.setRadius(4*unit);
		this.border.setWidth(this.width + unit);
		this.border.setHeight(this.height + unit);

		// Resize background
		this.background.setRadius(3*unit);
		this.background.setWidth(this.width - unit);
		this.background.setHeight(this.height - unit);


		// Sell and recharge buttons

		const sellWidth = 9*unit;
		const sellHeight = 3.5*unit;

		this.sellButton.x = inner.right - sellWidth/2;
		this.sellButton.y = inner.bottom - sellHeight/2;
		this.sellButton.resize(sellWidth, sellHeight);


		const rechargeWidth = 12*unit;
		const rechargeHeight = 3.5*unit;

		this.rechargeButton.x = inner.right - sellWidth - 2*unit - rechargeWidth/2;
		this.rechargeButton.y = inner.bottom - rechargeHeight/2;
		this.rechargeButton.resize(rechargeWidth, rechargeHeight);


		// Selected item preview

		const stacked = bounds.height > bounds.width;
		const gap = 2 * unit;
		const previewSize = stacked ? 0.6 * inner.width : inner.height;
		const previewTop = stacked ? inner.top + (inner.width - previewSize)/2 : inner.top;

		this.preview.x = stacked ? inner.centerX : inner.left + previewSize/2;
		this.preview.y = previewTop + previewSize * 0.5;
		this.preview.resize(previewSize, unit);


		// Item name and description

		const textX = stacked ? inner.left : inner.left + previewSize + gap;
		const textY = stacked ? previewTop + previewSize + gap : inner.centerY - gap/2;
		const textWidth = inner.right - textX;
		const descriptionWidth = stacked ? textWidth : textWidth - sellWidth - rechargeWidth - 2*gap;
		const padding = Math.ceil(0.5*unit);

		// Compensate for canvas padding so the visible text keeps its intended position.
		this.itemName.setOrigin(0, stacked ? 0 : 1);
		this.itemName.setPadding(padding);
		this.itemName.setPosition(textX - padding, textY + (stacked ? -padding : 2*padding));
		this.itemName.setFontSize(3.4*unit);
		this.itemName.setWordWrapWidth(textWidth, true);
		this.itemName.setLineSpacing(unit);

		this.itemDesc.setOrigin(0, 0);
		this.itemDesc.setPadding(padding);
		this.itemDesc.x = textX - padding;
		this.itemDesc.setFontSize(2.45*unit);
		this.itemDesc.setWordWrapWidth(descriptionWidth, true);
		this.itemDesc.setLineSpacing(0.5*unit);

		this.emptyText.setOrigin(0, 0);
		this.emptyText.setPadding(padding);
		this.emptyText.x = textX - padding;
		this.emptyText.setFontSize(2.45*unit);
		this.emptyText.setWordWrapWidth(descriptionWidth, true);
		this.emptyText.setLineSpacing(0.5*unit);

		this.updateDescriptionPosition(unit);
	}


	update(time, delta) {
		this.sellButton.update(time, delta);
		this.rechargeButton.update(time, delta);
		this.preview.update(time, delta);
	}


	setSelected(item: Item | undefined) {
		if (this.selected != item || (this.selected && this.selected.tier != this.prevTier)) {
			this.selected = item;
			this.updateInfo();
		}
	}

	updateInfo() {
		// Reset
		this.itemName.setText("No selection");
		this.emptyText.setVisible(true);
		this.itemDesc.setText("");
		this.preview.setEmpty();
		this.sellButton.enabled = false;
		this.rechargeButton.enabled = false;

		// Fill in selected data
		if (this.selected) {
			const data = itemData[this.selected.category][this.selected.tier - 1];

			this.itemName.setText(data.name);
			this.emptyText.setVisible(false);
			this.rechargeButton.enabled = this.selected.chargeBlock;

			this.sellButton.enabled = this.scene.activeGrid.canSellItem(this.selected);

			this.preview.setItem(data, { tier: this.selected.tier, category: this.selected.category });

			const next = this.selected.nextTier;
			const collectible = data.collectible;
			if (collectible) {
				const resourceName = collectible.resource == "gold" ? "Gold" : "Experience";
				const reward = `${collectible.amount} ${resourceName}`;
				if (next) {
					this.itemDesc.setText(`Merge this item to the next rank or tap to collect ${reward}.`);
				}
				else {
					this.itemDesc.setText(`Tap to collect ${reward}. This item is at max rank.`);
				}
			}
			else if (next) {
				this.itemDesc.setText(`Merge to create ${next.name}!`);
			}
			else {
				this.itemDesc.setText("This item is at max level and can no longer be merged.");
			}

			this.prevTier = this.selected.tier;
		}

		this.updateDescriptionPosition(this.scene.layout.unit);
	}

	private updateDescriptionPosition(unit: number) {
		const padding = this.itemName.padding.bottom ?? 0;
		const titleBottom = this.itemName.originY === 1
			? this.itemName.y - padding
			: this.itemName.y + this.itemName.height - padding;
		this.itemDesc.y = titleBottom + 1*unit - padding;
		this.emptyText.y = this.itemDesc.y;
	}

	updateItem(item: Item) {
		if (item == this.selected) {
			this.rechargeButton.enabled = this.selected.chargeBlock;
		}
	}

	showDetails() {
		if (this.selected) {
			this.emit("showDetails", this.selected.category);
		}
	}
}
