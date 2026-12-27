import type { GameScene } from "@/scripts/scenes/GameScene";
import { Button } from "@/scripts/ui/elements/Button";
import { MapTerrain } from "@/scripts/map/MapTerrain";
import { normalizeNodeData, type NodeData, type NodeProperties } from "@/scripts/map/MapPathsData";

const NODE_HIT_AREA_SCALE = 1.25;
const PRIMARY_NODE_HIT_AREA_SCALE = 1.75;
const SMALL_NODE_SCALE = 0.75;

export class PathNode extends Button {
	public id: number;

	public worldX: number;
	public worldY: number;
	private prevWorldX: number;
	private prevWorldY: number;
	private startWorldX: number;
	private startWorldY: number;

	public selected: boolean = false;
	public degree: number = 0; // Number of connected edges
	public properties: NodeProperties;
	public revealed = false;
	public completed = false;
	private hidden = false;
	private background: Phaser.GameObjects.Image;
	private icon: Phaser.GameObjects.Image;
	private readonly hitArea = new Phaser.Geom.Circle();
	private animatedScale?: number;
	private scaleTween?: Phaser.Tweens.Tween;

	// transform params used to map between world and screen during drag
	private cameraLeft = 0;
	private cameraTop = 0;
	private cameraTileSize = 16;

	// For distinguishing between click and drag
	private dragStartX = 0;
	private dragStartY = 0;
	private isDragging = false;
	private dragAllowed = false;

	constructor(
		scene: GameScene,
		data: NodeData,
		private readonly canEdit: () => boolean,
		private readonly canOpenTask: () => boolean
	) {
		// Create at (0,0) initially; MapPaths will position it each frame
		super(scene, 0, 0);
		const { id, x, y, ...properties } = normalizeNodeData(data);
		this.id = id;
		this.worldX = x;
		this.worldY = y;
		this.properties = properties;

		this.background = scene.add.image(0, 0, "circle");
		this.icon = scene.add.image(0, 0, "blank");
		this.add([this.background, this.icon]);

		this.makeInteractive(this, {
			hitArea: this.hitArea,
			hitAreaCallback: (hitArea: Phaser.Geom.Circle, x: number, y: number) =>
				Phaser.Geom.Circle.Contains(hitArea, x, y) && (this.canEdit() || this.canOpenTask()),
		});

		// Track drag start position
		this.on("dragstart", (pointer: Phaser.Input.Pointer) => {
			this.dragAllowed = canEdit();
			if (!this.dragAllowed) return;
			if ((pointer.event as MouseEvent).shiftKey) {
				this.dragAllowed = false;
				this.emit("toggleRequirement");
				return;
			}

			this.isDragging = false;
			this.dragStartX = pointer.x;
			this.dragStartY = pointer.y;
			this.prevWorldX = this.worldX;
			this.prevWorldY = this.worldY;
			this.startWorldX = this.worldX;
			this.startWorldY = this.worldY;
		});

		// When dragged, update position and check if we've moved enough to consider it a drag
		this.on("drag",
			(pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
				if (!this.dragAllowed || !canEdit()) return;
				const distance = Phaser.Math.Distance.Between(
					pointer.x,
					pointer.y,
					this.dragStartX,
					this.dragStartY
				);
				if (!this.isDragging && distance >= 8) {
					this.isDragging = true;
					this.emit("select");
				}
				if (!this.isDragging) return;

				if (!this.cameraTileSize) return;
				const tileSize = this.cameraTileSize;

				// Convert screen coords to world coords
				const rawX = dragX / tileSize + this.cameraLeft - 0.5;
				const rawY = dragY / tileSize + this.cameraTop - 0.5;

				// Snap to nearest .5 or whole number
				this.worldX = Math.round(rawX * 2) / 2;
				this.worldY = Math.round(rawY * 2) / 2;

				// Update screen position to reflect snapped coords
				const screenX =
					(this.worldX + 0.5) * tileSize - this.cameraLeft * tileSize;
				const screenY =
					(this.worldY + 0.5) * tileSize - this.cameraTop * tileSize;
				this.setPosition(screenX, screenY);

				// Emit an event so parent containers can react if needed
				if (this.prevWorldX != this.worldX || this.prevWorldY != this.worldY) {
					this.emit("moved", this);
				}

				this.prevWorldX = this.worldX;
				this.prevWorldY = this.worldY;
			}
		);

		// Handle pointerup - if we never entered drag mode, it's a click
		this.on("dragend", () => {
			if (!this.dragAllowed) return;
			if (this.worldX != this.startWorldX || this.worldY != this.startWorldY) {
				this.emit("save");
			} else if (canEdit()) {
				if (!this.isDragging && this.selected) {
					this.emit("toggle");
				} else {
					this.emit("select");
				}
			}
			this.isDragging = false;
			this.dragAllowed = false;
		});
	}

	override update(time: number, delta: number) {
		this.setScale(1.0 - 0.1 * this.holdSmooth);
	}

	// Update transform parameters and reposition the image according to world coords
	public updateTransform(left: number, top: number, tileSize: number) {
		this.cameraLeft = left;
		this.cameraTop = top;
		this.cameraTileSize = tileSize;

		const screenX = (this.worldX + 0.5) * tileSize - left * tileSize;
		const screenY = (this.worldY + 0.5) * tileSize - top * tileSize;
		this.setPosition(screenX, screenY);

		this.setTileSize(tileSize);
	}

	public setSelected(selected: boolean) {
		this.selected = selected;
		const highlight = selected && this.canEdit();
		this.background.setTint(highlight ? 0xffff00 : 0xffffff);
		// this.background.setTint(COLOR.SUCCESS);
	}

	// TODO: Implement later
	public setHidden(hidden = true) {
		this.hidden = hidden;
		this.setTileSize(this.cameraTileSize);
	}

	get primary() {
		return this.properties.primary === true;
	}

	set primary(primary: boolean) {
		this.properties.primary = primary || undefined;
	}

	public serialize(): NodeData {
		return normalizeNodeData({
			id: this.id,
			x: this.worldX,
			y: this.worldY,
			...this.properties,
		}, MapTerrain.getAreaName(this.worldX, this.worldY));
	}

	public setTileSize(size: number) {
		const nodeSize = size * this.getNodeScale();
		const hitAreaScale = this.primary ? PRIMARY_NODE_HIT_AREA_SCALE : NODE_HIT_AREA_SCALE;
		this.setSize(nodeSize, nodeSize);
		this.hitArea.setTo(nodeSize / 2, nodeSize / 2, size * hitAreaScale / 2);

		this.updateAppearance(size * (this.animatedScale ?? this.getNodeScale()));
	}

	public animateAppear() {
		this.clearScaleTween();
		this.animatedScale = 0;
		this.setTileSize(this.cameraTileSize);
		this.scaleTween = this.scene.tweens.add({
			targets: this,
			animatedScale: this.getNodeScale(),
			duration: 400,
			ease: "Back.Out",
			onUpdate: () => this.setTileSize(this.cameraTileSize),
			onComplete: () => {
				this.scaleTween = undefined;
				this.animatedScale = undefined;
				this.setTileSize(this.cameraTileSize);
			},
		});
	}

	public clearScaleTween() {
		this.scaleTween?.remove();
		this.scaleTween = undefined;
		this.animatedScale = undefined;
	}

	private getNodeScale() {
		if (this.primary) {
			return this.completed ? SMALL_NODE_SCALE : 1.25;
		}
		return this.degree > 2 ? 0.35 : 0.75;
	}

	private updateAppearance(nodeSize: number) {
		const editing = this.canEdit();
		const junction = this.degree > 2;
		const completed = this.primary && this.completed;
		const hidden = this.primary && this.hidden && !completed;
		const showIcon = this.primary && !completed;

		this.background.setTexture("circle");
		this.background.setDisplaySize(nodeSize, nodeSize);
		this.background.setVisible(!hidden);
		this.background.setAlpha(showIcon ? 0.75 : 1.0);

		this.icon.setScale(1.5 * nodeSize / this.icon.width);
		this.icon.setVisible(showIcon);
		this.icon.setAlpha(hidden ? 0.5 : 1.0);

		this.setAlpha(this.primary || junction ? 1.0 : 0.5);
		this.setVisible(editing || (this.revealed && (this.primary || junction)));
		this.setSelected(this.selected);

		if (this.input && this.input.draggable !== editing) {
			this.scene.input.setDraggable(this, editing);
		}
	}

	destroy(fromScene?: boolean) {
		if (!this.scene) { return; }
		this.clearScaleTween();
		super.destroy(fromScene);
	}
}
