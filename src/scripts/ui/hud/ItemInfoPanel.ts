import { GameScene } from "@/scripts/scenes/GameScene";
import type { BaseScene } from "@/scripts/scenes/BaseScene";
import { gameState } from "@/scripts/GameState";
import { Item } from "@/scripts/items/Item";
import { itemData } from "@/scripts/items";
import type { SoldItem } from "@/scripts/board/Grid";
import { RoundRectangle } from "@/scripts/ui/elements/RoundRectangle";
import { ItemCell } from "@/scripts/items/ItemCell";
import { WideButton } from "@/scripts/ui/elements/WideButton";
import { COLOR } from "@/scripts/constants";
import { colorToString, interpolateColor } from "@/scripts/utils";


type ItemAction = "recharge" | "sell" | "undo";

const ACTION_BUTTON_BORDER = 0.3;


export class ItemInfoPanel extends Phaser.GameObjects.Container {
	public scene: GameScene;
	public selected?: Item;
	public prevTier?: number;
	public soldItem?: SoldItem;

	private border: RoundRectangle;
	private background: RoundRectangle;
	private itemName: Phaser.GameObjects.Text;
	private itemDesc: Phaser.GameObjects.Text;
	private emptyText: Phaser.GameObjects.Text;

	private preview: ItemCell;

	private actionButton: ItemActionButton;
	private actionLabel: Phaser.GameObjects.Text;
	private action?: ItemAction;

	private rechargeTimer: RechargeTimer;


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
			color: "black",
			text: "Name",
		});
		this.add(this.itemName);

		this.itemDesc = this.scene.addText({
			size: 30,
			color: "black",
			text: "Desc"
		});
		this.add(this.itemDesc);

		this.emptyText = this.scene.addText({
			size: 30,
			color: "black",
			text: "Select an item to see more information!",
		});
		this.add(this.emptyText);


		// Selected item preview

		this.preview = new ItemCell(this.scene, 0, 0, 100, {
			fullCellInteractive: true,
			tierBackgroundColor: this.background.getColor(),
			labels: { tier: true },
		});
		this.preview.on("showDetails", this.showDetails, this);
		this.add(this.preview);


		this.rechargeTimer = new RechargeTimer(this.scene);
		this.add(this.rechargeTimer);


		this.actionLabel = this.scene.addText({
			weight: this.scene.weights.bold,
			color: colorToString(COLOR.LABEL),
			text: "Recharge",
			origin: [0.5, 1],
		});
		this.add(this.actionLabel);

		this.actionButton = new ItemActionButton(this.scene, 0, 0, 100, 100);
		this.add(this.actionButton);
		this.actionButton.on("click", () => {
			const action = this.action;
			this.updateAction();
			if (action && action == this.action && this.actionButton.enabled) {
				this.emit(action);
			}
		}, this);


		gameState.on("discovered", this.updateInfo, this);
		this.once(Phaser.GameObjects.Events.DESTROY, () => {
			gameState.off("discovered", this.updateInfo, this);
			this.soldItem = undefined;
		});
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


		// Item action and recharge timer

		const border = ACTION_BUTTON_BORDER * unit;
		const stacked = bounds.height > bounds.width;
		const gap = 2 * unit;
		const actionWidth = (stacked ? inner.width : 23*unit) - 2*border;
		const actionHeight = 4.8*unit;
		const actionX = inner.right - border - actionWidth/2;

		this.actionButton.resize(actionWidth, actionHeight, unit);

		this.actionLabel.setFontSize(2.2*unit);
		this.actionLabel.setPadding(Math.ceil(0.25*unit));

		this.rechargeTimer.resize(actionWidth + 2*border, unit);
		const timerHeight = this.rechargeTimer.height;
		this.rechargeTimer.setPosition(actionX, inner.bottom - timerHeight/2);

		this.actionButton.setPosition(actionX, this.rechargeTimer.y - timerHeight/2 - 0.8*unit - border - actionHeight/2);
		this.actionLabel.setPosition(actionX, this.actionButton.y - actionHeight/2 - border - 0.6*unit);


		// Selected item preview

		const previewSize = stacked ? 0.6 * inner.width : inner.height;
		const previewTop = stacked ? inner.top + (inner.width - previewSize)/2 : inner.top;

		this.preview.x = stacked ? inner.centerX : inner.left + previewSize/2;
		this.preview.y = previewTop + previewSize * (stacked ? 0.4 : 0.5);
		this.preview.resize(previewSize, unit);


		// Item name and description

		const textX = stacked ? inner.left : inner.left + previewSize + gap;
		const textY = stacked ? previewTop + previewSize + gap : inner.centerY - gap/2;
		const textWidth = inner.right - textX - (stacked ? 0 : actionWidth + gap);
		const padding = Math.ceil(0.5*unit);

		// Compensate for canvas padding so the visible text keeps its intended position.
		this.itemName.setOrigin(0, stacked ? 0 : 1);
		this.itemName.setPadding(padding);
		this.itemName.setPosition(textX - padding, textY + (stacked ? -padding : 2*padding));
		this.itemName.setFontSize(3.4*unit);
		this.itemName.setWordWrapWidth(textWidth, true);
		this.itemName.setLineSpacing(0.5 * unit);

		this.itemDesc.setOrigin(0, 0);
		this.itemDesc.setPadding(padding);
		this.itemDesc.x = textX - padding;
		this.itemDesc.setFontSize(2.5*unit);
		this.itemDesc.setWordWrapWidth(textWidth, true);
		this.itemDesc.setLineSpacing(0.5*unit);

		this.emptyText.setOrigin(0, 0);
		this.emptyText.setPadding(padding);
		this.emptyText.x = textX - padding;
		this.emptyText.setFontSize(2.45*unit);
		this.emptyText.setWordWrapWidth(textWidth, true);
		this.emptyText.setLineSpacing(0.5*unit);

		this.updateDescriptionPosition(unit);
	}


	update(time, delta) {
		this.updateAction();
		this.actionButton.update(time, delta);
		this.preview.update(time, delta);
	}


	setSelected(item: Item | undefined) {
		const clearSoldItem = !!item && !!this.soldItem;
		if (item) { this.soldItem = undefined; }
		if (this.selected != item || clearSoldItem || (this.selected && this.selected.tier != this.prevTier)) {
			this.selected = item;
			this.updateInfo();
		}
	}

	setSoldItem(soldItem: SoldItem) {
		this.selected = undefined;
		this.prevTier = undefined;
		this.soldItem = soldItem;
		this.updateInfo();
	}

	clearSoldItem() {
		if (!this.soldItem) { return; }
		this.soldItem = undefined;
		this.updateInfo();
	}

	updateInfo() {
		// Reset
		this.itemName.setText("No selection");
		this.emptyText.setVisible(true);
		this.itemDesc.setText("");
		this.preview.setEmpty();
		this.actionButton.hold = false;

		// Fill in selected data
		if (this.selected) {
			const data = this.selected.itemData;

			this.itemName.setText(data.name);
			this.emptyText.setVisible(false);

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
		else if (this.soldItem) {
			const { data } = this.soldItem;
			this.itemName.setText("Removed");
			this.emptyText.setVisible(false);
			this.itemDesc.setText("Use Undo to get the item back");
			this.preview.setItem(itemData[data.category][data.tier - 1], data);
			this.preview.setExplored(false);
		}

		this.updateDescriptionPosition(this.scene.layout.unit);
		this.updateAction();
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
			this.updateAction();
		}
	}

	private updateAction() {
		const item = this.selected;
		const remaining = item?.rechargeTimeRemaining ?? 0;
		const action = this.soldItem ? "undo"
			: !item || item.blocked || (item.itemData.generator && item.charges > 0) ? undefined
			: remaining > 0 ? "recharge"
			: this.scene.activeGrid.canSellItem(item) ? "sell" : undefined;

		if (action != this.action) {
			this.actionButton.hold = false;
			this.action = action;
		}
		this.actionButton.setVisible(!!action);
		this.actionLabel.setVisible(!!action && action != "undo");
		this.rechargeTimer.setVisible(action == "recharge");
		if (action == "undo") {
			this.actionButton.setAction("undo");
			this.actionButton.setAffordable(true);
			this.actionButton.enabled = this.soldItem!.grid == this.scene.activeGrid
				&& this.scene.activeGrid.visible && this.scene.input.enabled && !this.scene.anyModalOpen;
			if (!this.actionButton.enabled) { this.actionButton.hold = false; }
			return;
		}
		if (!item || !action) {
			this.actionButton.enabled = false;
			return;
		}

		const gold = action == "recharge" ? item.rechargeCost : item.itemData.sellValue!;
		const affordable = action == "sell" || gameState.gold >= gold;
		this.actionLabel.setText(action == "recharge" ? "Recharge" : "Sell");
		this.actionButton.setAction(action, gold);
		this.actionButton.setAffordable(affordable);
		this.actionButton.enabled = !item.hold && !item.spawnBlocked && this.scene.input.enabled
			&& !this.scene.anyModalOpen && affordable;
		if (!this.actionButton.enabled) {
			this.actionButton.hold = false;
		}

		if (action == "recharge") {
			this.rechargeTimer.setRemainingTime(remaining);
		}
	}

	showDetails() {
		const category = this.selected?.category ?? this.soldItem?.data.category;
		if (category) {
			this.emit("showDetails", category);
		}
	}
}


class ItemActionButton extends WideButton {
	private border: RoundRectangle;
	private icon: Phaser.GameObjects.Image;
	private contentPadding = 0;
	private unit = 1;
	private action: ItemAction = "sell";
	private affordable = true;

	constructor(scene: BaseScene, x: number, y: number, width: number, height: number) {
		super(scene, x, y, width, height, "", COLOR.BUTTON_SELL);

		this.border = new RoundRectangle(scene, 0, 0, width, height, height/2,
			interpolateColor(0x000000, this.color, 0.5));
		this.addAt(this.border, 0);

		this.icon = scene.add.image(0, 0, "coin");
		this.add(this.icon);
		this.resize(width, height);
	}

	setAction(action: ItemAction, gold: number = 0) {
		if (this.action != action) {
			this.action = action;
			this.icon.setTexture(action == "undo" ? "undo" : "coin");
			this.color = action == "undo" ? COLOR.SUCCESS
				: action == "recharge" ? COLOR.SUCCESS : COLOR.BUTTON_SELL;
			this.updateAppearance();
		}
		this.setText(action == "undo" ? "Undo" : `${gold}`);
	}

	setAffordable(affordable: boolean) {
		if (this.affordable == affordable) { return; }
		this.affordable = affordable;
		if (!affordable) {
			this.enabled = false;
			this.hold = false;
		}
		this.updateAppearance();
	}

	override setText(text: string) {
		if (this.text.text == text) { return; }
		super.setText(text);
		this.layoutContent();
	}

	override resize(width: number, height: number, unit: number = 1) {
		super.resize(width, height);
		this.unit = unit;
		this.contentPadding = 0.8 * unit;
		const border = ACTION_BUTTON_BORDER * unit;
		// Update the corners before shrinking a nine-slice to avoid its minimum-size clamp.
		this.border.setRadius(this.bg.height/2 + border);
		this.border.setWidth(this.bg.width + 2*border);
		this.border.setHeight(this.bg.height + 2*border);
		this.bg.input!.hitArea.setTo(-border, -border, width + 2*border, height + 2*border);
		this.text.setFontSize(0.55 * height);
		this.updateAppearance();
	}

	private updateAppearance() {
		const color = this.affordable ? this.color : COLOR.BUTTON_DISABLED;
		const outlineColor = interpolateColor(0x000000, color, 0.5);
		const textColor = this.action == "sell" ? 0x000000 : 0xFFFFFF;
		this.setAlpha(this.affordable ? 1.0 : 0.4);
		this.bg.setVisible(this.affordable);
		this.bg.setColor(color);
		this.border.setColor(outlineColor);
		this.text.setColor(colorToString(textColor));
		this.text.setStroke(
			colorToString(outlineColor),
			this.action == "sell" ? 0 : 0.6*this.unit,
		);
		this.layoutContent();
	}

	private layoutContent() {
		const iconSize = this.height - 2*this.contentPadding;
		const gap = 1.0 * this.unit;
		const contentWidth = iconSize + gap + this.text.width;
		const scale = Math.min(1, (this.width - 2*this.contentPadding) / contentWidth);
		const left = -contentWidth * scale / 2;

		this.icon.setDisplaySize(iconSize * scale, iconSize * scale);
		this.icon.x = left + iconSize * scale / 2;
		this.text.setScale(scale);
		this.text.x = left + (iconSize + gap + this.text.width / 2) * scale;
	}

	override update(time, delta) {
		this.setScale(1.0 - 0.1 * this.holdSmooth);
	}
}


class RechargeTimer extends Phaser.GameObjects.Container {
	private background: RoundRectangle;
	private icon: Phaser.GameObjects.Image;
	private text: Phaser.GameObjects.Text;
	private unit = 1;

	constructor(scene: BaseScene) {
		super(scene, 0, 0);
		scene.add.existing(this);

		this.background = new RoundRectangle(scene, 0, 0, 100, 100, 50, COLOR.TIMER_BACKGROUND);
		this.add(this.background);
		this.icon = scene.add.image(0, 0, "time").setTint(COLOR.TIMER_TEXT);
		this.add(this.icon);
		this.text = scene.addText({
			weight: scene.weights.bold,
			color: colorToString(COLOR.TIMER_TEXT),
			origin: 0.5,
		});
		this.add(this.text);
	}

	resize(width: number, unit: number) {
		this.unit = unit;
		this.text.setFontSize(2.2*unit);
		const height = Math.max(this.text.height, 1.8 * unit) + 2 * unit;
		this.setSize(width, height);
		this.background.setRadius(height/2);
		this.background.setWidth(width);
		this.background.setHeight(height);
		this.layoutContent();
	}

	setRemainingTime(remaining: number) {
		const seconds = Math.ceil(remaining / 1000);
		const hours = Math.floor(seconds / 3600);
		const minutes = Math.floor(seconds / 60) % 60;
		const text = `${hours}h ${minutes}m ${seconds % 60}s`;
		if (this.text.text != text) {
			this.text.setText(text);
			this.layoutContent();
		}
	}

	private layoutContent() {
		const padding = 1.0 * this.unit;
		const iconSize = this.height - 2*padding;
		const gap = 1.0 * this.unit;
		const contentWidth = iconSize + gap + this.text.width;
		const scale = Math.min(1, (this.width - 2*padding) / contentWidth);
		const left = -contentWidth * scale / 2;

		this.icon.setDisplaySize(iconSize * scale, iconSize * scale);
		this.icon.x = left + iconSize * scale / 2;
		this.text.setScale(scale);
		this.text.x = left + (iconSize + gap + this.text.width / 2) * scale;
	}
}
