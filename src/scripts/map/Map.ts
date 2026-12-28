import { GameScene } from "@/scripts/scenes/GameScene";
import { MapEntities } from "@/scripts/map/MapEntities";
import { MapPaths } from "@/scripts/map/MapPaths";
import type { SaveState } from "@/scripts/map/MapPathsData";
import { MapTerrain } from "@/scripts/map/MapTerrain";
import type { Task, TaskCheckResult, TaskId } from "@/scripts/tasks";
import type { MapVisibility, TaskCompletionResult } from "@/scripts/tasks/TaskManager";

// https://github.com/huderlem/porymap
// https://github.com/pret/pokefirered/blob/master/data/maps/ViridianForest/map.json

export class Map extends Phaser.GameObjects.Container {
	public scene: GameScene;

	private overlay: Phaser.GameObjects.Rectangle;

	private terrain: MapTerrain;
	private terrainOverlay: Phaser.GameObjects.Rectangle;
	private entities: MapEntities;

	private tileSize: number;
	private minTileSize: number;
	private maxTileSize: number;
	private targetTileSize: number;
	private smoothTileSize: number;

	// Camera position in grid coordinates (e.g. x=11.3 means centered on tile 11)
	private cameraTargetX: number;
	private cameraTargetY: number;
	private cameraSmoothX: number;
	private cameraSmoothY: number;

	private followedNodeId?: number;
	private cutsceneSpeed = 1;

	private dragStartX: number;
	private dragStartY: number;
	private navigationEnabled = true;
	private panKeys?: Record<"W" | "A" | "S" | "D", Phaser.Input.Keyboard.Key>;

	// Multi-touch / pinch state (we only track up to 2 pointers)
	private activePointers: { [id: number]: Phaser.Input.Pointer } = {};
	private pinchStartDistance: number = 0;
	private pinchStartTileSize: number = 0;
	private pinchStartCameraX: number = 0;
	private pinchStartCameraY: number = 0;
	private pinchStartCenterX: number = 0;
	private pinchStartCenterY: number = 0;

	private paths: MapPaths;

	constructor(scene: GameScene, initialPaths: SaveState) {
		super(scene, 0, 0);
		this.scene = scene;
		this.scene.add.existing(this);

		this.overlay = scene.add.rectangle(0, 0, scene.W, scene.H, 0x000000);
		this.overlay.setOrigin(0);
		this.overlay.setInteractive();
		this.add(this.overlay);

		this.tileSize = 50;
		this.targetTileSize = this.tileSize;
		this.smoothTileSize = this.tileSize;

		this.terrain = new MapTerrain(scene);
		this.add(this.terrain);

		this.terrainOverlay = scene.add.rectangle(0, 0, scene.W, scene.H, 0x000000);
		this.terrainOverlay.setOrigin(0);
		this.add(this.terrainOverlay);
		this.setTerrainBrightness(0.7);

		this.entities = new MapEntities(scene);
		this.add(this.entities);

		this.cameraTargetX = 0;
		this.cameraTargetY = 0;
		this.cameraSmoothX = 0;
		this.cameraSmoothY = 0;

		this.paths = new MapPaths(scene, initialPaths);
		this.paths.on("showTask", (taskId: TaskId) => this.emit("showTask", taskId));
		this.paths.on("pathsChanged", (state: SaveState) => this.emit("pathsChanged", state));
		this.paths.on("pathNodeReached", (nodeId: number, primary: boolean) => this.emit("pathNodeReached", nodeId, primary));
		this.paths.on("pathRevealProgress", (distance: number) => {
			this.updateCameraFollow();
			this.emit("pathRevealProgress", distance);
		});
		this.paths.on("pathRevealComplete", () => this.emit("pathRevealComplete"));
		this.add(this.paths);

		this.overlay.on("pointerdown", this.onPointerDown, this);
		this.overlay.on("pointermove", this.onPointerMove, this);
		this.overlay.on("wheel", this.onWheel, this);

		// Enable multi-touch pointers and listen for pointerup to track active touches
		this.scene.input.on("pointerup", this.onPointerUp, this);

		// Temporary WASD map navigation; leave browser/editor shortcuts uncaptured.
		this.panKeys = scene.input.keyboard?.addKeys("W,A,S,D", false) as typeof this.panKeys;

		this.restoreCameraPosition();
	}

	updateTasks(tasks: Task[], visibility: MapVisibility) {
		this.paths.updateTasks(tasks, visibility);
	}

	completeNode(nodeId: number) {
		this.paths.completeNode(nodeId);
	}

	getNodeScreenPosition(nodeId: number): Phaser.Math.Vector2 | undefined {
		const position = this.paths.getNodePosition(nodeId);
		if (!position) { return; }
		return new Phaser.Math.Vector2(
			this.scene.CX + (position.x - this.cameraSmoothX) * this.tileSize,
			this.scene.CY + (position.y - this.cameraSmoothY) * this.tileSize,
		);
	}

	revealPaths(result: TaskCompletionResult, followedNodeId?: number) {
		this.followedNodeId = followedNodeId;
		this.paths.revealPaths(result);
		this.paths.setCutsceneSpeed(this.cutsceneSpeed);
	}

	setCutsceneSpeed(speed: number) {
		this.cutsceneSpeed = Math.max(1, speed);
		this.paths.setCutsceneSpeed(speed);
	}

	clearPathReveals(visibility: MapVisibility) {
		this.followedNodeId = undefined;
		this.cutsceneSpeed = 1;
		this.paths.clearPathReveals(visibility);
	}

	visualizeTasks(result: ReadonlyMap<TaskId, TaskCheckResult>) {
		this.paths.visualizeTasks(result);
	}

	setTerrainBrightness(brightness: number) {
		this.terrainOverlay.setAlpha(1 - Phaser.Math.Clamp(brightness, 0, 1));
	}

	onScreenResize(screenWidth: number, screenHeight: number) {
		const width = Math.max(screenWidth, 0.5 * screenHeight);
		const height = Math.max(screenHeight, 0.5 * screenWidth);
		const tileCount = 25 * 25;
		const baseTileSize = Math.sqrt((width * height) / tileCount);

		this.minTileSize = baseTileSize * 0.25; // Allow zooming out 25%
		this.maxTileSize = baseTileSize * 3.0; // Allow zooming in 300%
		this.targetTileSize = Math.min(
			Math.max(baseTileSize, this.minTileSize),
			this.maxTileSize
		);
		this.smoothTileSize = this.targetTileSize;
		this.tileSize = this.targetTileSize;

		this.terrain.onScreenResize(screenWidth, screenHeight, this.minTileSize);
		this.drawMap();

		this.overlay.setSize(screenWidth, screenHeight);
		this.terrainOverlay.setSize(screenWidth, screenHeight);
	}

	update(time: number, delta: number) {
		this.updateKeyboardPan(delta);

		const goSlow = this.scene.isMapCutsceneActive || this.scene.anyModalOpen;
		const smoothing = goSlow ? 0.1 : 0.2;
		const speed = this.scene.isMapCutsceneActive ? this.cutsceneSpeed : 1;
		const lerpFactor = 1 - Math.pow(1 - smoothing, (delta * speed * 60) / 1000);

		let needsRedraw = false;
		const distance = Phaser.Math.Distance.Between(
			this.cameraSmoothX,
			this.cameraSmoothY,
			this.cameraTargetX,
			this.cameraTargetY
		);
		if (distance > 0) {
			if (distance * this.tileSize < 0.25) {
				this.cameraSmoothX = this.cameraTargetX;
				this.cameraSmoothY = this.cameraTargetY;
			} else {
				this.cameraSmoothX += (this.cameraTargetX - this.cameraSmoothX) * lerpFactor;
				this.cameraSmoothY += (this.cameraTargetY - this.cameraSmoothY) * lerpFactor;
			}
			needsRedraw = true;
		}

		const sizeDiff = Math.abs(this.smoothTileSize - this.targetTileSize);
		if (sizeDiff > 0) {
			if (sizeDiff < 0.01) {
				this.smoothTileSize = this.targetTileSize;
			} else {
				this.smoothTileSize += (this.targetTileSize - this.smoothTileSize) * lerpFactor;
			}
			this.tileSize = this.smoothTileSize;
			needsRedraw = true;
		}

		if (needsRedraw) {
			this.drawMap();
		}

		this.paths.update(time, delta);
	}

	private updateKeyboardPan(delta: number) {
		const keys = this.panKeys;
		if (!keys) return;

		const focused = document.activeElement;
		if (!this.navigationEnabled || !this.visible || this.scene.anyModalOpen || this.scene.isMapCutsceneActive ||
			!this.scene.input.keyboard?.isActive() || Object.keys(this.activePointers).length > 0 ||
			(focused instanceof HTMLElement &&
				focused.closest("input, textarea, select, button, summary, [contenteditable]"))) {
			Object.values(keys).forEach((key) => key.reset());
			return;
		}

		const isDown = (key: Phaser.Input.Keyboard.Key) =>
			key.isDown && !key.ctrlKey && !key.altKey && !key.metaKey;
		const x = Number(isDown(keys.D)) - Number(isDown(keys.A));
		const y = Number(isDown(keys.S)) - Number(isDown(keys.W));
		const length = Math.hypot(x, y);
		if (length === 0) return;

		// Pan at 500 screen pixels per second, including diagonal movement.
		const distance = (2000 * delta) / (1000 * this.tileSize * length);
		this.cameraTargetX += x * distance;
		this.cameraTargetY += y * distance;
	}

	setNavigationEnabled(enabled: boolean) {
		this.navigationEnabled = enabled;
		this.overlay.input!.enabled = enabled;
		this.paths.setNavigationEnabled(enabled);
		if (!enabled) {
			this.cancelPointerGesture();
		}
	}

	cancelPointerGesture() {
		this.activePointers = {};
		this.pinchStartDistance = 0;
	}

	onPointerDown(pointer: Phaser.Input.Pointer) {
		if (!this.navigationEnabled || this.scene.anyModalOpen || this.scene.isMapCutsceneActive) return;

		// Check for Ctrl+Click to add node before clearing selection
		if (this.paths.isEditing && (pointer.event as MouseEvent).ctrlKey) {
			this.paths.onAddNode(
				pointer,
				this.cameraTargetX,
				this.cameraTargetY,
				this.tileSize
			);
			return;
		}

		// Track active pointers

		this.activePointers[pointer.id] = pointer;
		const pointers = Object.values(this.activePointers);

		if (pointers.length === 1) {
			// Single-finger start: prepare for panning
			this.dragStartX = this.cameraTargetX + pointer.x / this.tileSize;
			this.dragStartY = this.cameraTargetY + pointer.y / this.tileSize;
		} else if (pointers.length === 2) {
			// Two-finger start: prepare for pinch-zoom + pan
			const [p1, p2] = pointers;
			this.pinchStartDistance = Phaser.Math.Distance.Between(
				p1.x,
				p1.y,
				p2.x,
				p2.y
			);
			this.pinchStartTileSize = this.targetTileSize;
			this.pinchStartCameraX = this.cameraTargetX;
			this.pinchStartCameraY = this.cameraTargetY;
			this.pinchStartCenterX = (p1.x + p2.x) / 2;
			this.pinchStartCenterY = (p1.y + p2.y) / 2;
		}
	}

	onPointerMove(pointer: Phaser.Input.Pointer) {
		if (!this.navigationEnabled || this.scene.anyModalOpen || this.scene.isMapCutsceneActive) return;

		// Update tracked pointer position
		if (this.activePointers[pointer.id])
			this.activePointers[pointer.id] = pointer;

		const pointers = Object.values(this.activePointers);
		if (pointers.length === 1) {
			const p = pointers[0];
			if (p.isDown) {
				this.cameraTargetX = this.dragStartX - p.x / this.tileSize;
				this.cameraTargetY = this.dragStartY - p.y / this.tileSize;
			}
		} else if (pointers.length === 2) {
			const [p1, p2] = pointers;
			if (!this.pinchStartDistance) return; // safety

			const currentDistance = Phaser.Math.Distance.Between(
				p1.x,
				p1.y,
				p2.x,
				p2.y
			);
			const scaleFactor = currentDistance / this.pinchStartDistance;

			const centerX = (p1.x + p2.x) / 2;
			const centerY = (p1.y + p2.y) / 2;

			// Calculate the movement of the pinch center
			const centerDeltaX = centerX - this.pinchStartCenterX;
			const centerDeltaY = centerY - this.pinchStartCenterY;

			// Use the pinch-start camera/tileSize as the base so simultaneous pan+zoom works
			const newTileSize = Math.min(
				Math.max(this.pinchStartTileSize * scaleFactor, this.minTileSize),
				this.maxTileSize
			);

			// Compute grid position under the gesture center at the start, accounting for pan
			const gridX =
				this.pinchStartCameraX +
				(centerX - centerDeltaX - this.scene.CX) / this.pinchStartTileSize;
			const gridY =
				this.pinchStartCameraY +
				(centerY - centerDeltaY - this.scene.CY) / this.pinchStartTileSize;

			// Compute new camera so the same grid point remains under the center
			const newCenterOffsetX = (centerX - this.scene.CX) / newTileSize;
			const newCenterOffsetY = (centerY - this.scene.CY) / newTileSize;

			this.targetTileSize = newTileSize;
			this.cameraTargetX = gridX - newCenterOffsetX;
			this.cameraTargetY = gridY - newCenterOffsetY;
		}
	}

	onPointerUp(pointer: Phaser.Input.Pointer) {
		if (this.scene.isMapCutsceneActive) {
			this.cancelPointerGesture();
			return;
		}

		if (!this.activePointers[pointer.id]) { return; }

		// Remove from active pointers
		delete this.activePointers[pointer.id];

		const pointers = Object.values(this.activePointers);
		if (pointers.length === 1) {
			// If one pointer remains, reset drag start so panning continues smoothly
			const p = pointers[0];
			this.dragStartX = this.cameraTargetX + p.x / this.tileSize;
			this.dragStartY = this.cameraTargetY + p.y / this.tileSize;
		} else if (pointers.length === 0) {
			// clear pinch start
			this.pinchStartDistance = 0;
		}
	}

	restoreCameraPosition(position: Phaser.Types.Math.Vector2Like = { x: 80, y: 277 }) {
		this.cameraTargetX = position.x;
		this.cameraTargetY = position.y;
		this.cameraSmoothX = position.x;
		this.cameraSmoothY = position.y;
		this.drawMap();
	}

	panCameraTo(tileX: number, tileY: number, instantly = false) {
		if (!this.navigationEnabled) return;

		this.cameraTargetX = tileX;
		this.cameraTargetY = tileY;
		if (instantly) {
			this.cameraSmoothX = this.cameraTargetX;
			this.cameraSmoothY = this.cameraTargetY;
		}
		this.drawMap();
	}

	private updateCameraFollow() {
		if (this.followedNodeId === undefined) { return; }
		const position = this.paths.getPathRevealPosition(this.followedNodeId);
		if (position) {
			this.cameraTargetX = position.x;
			this.cameraTargetY = position.y;
		}
	}

	private zoomCamera(scaleFactor: number, centerX: number, centerY: number) {
		// Convert center point to grid coordinates before zoom
		const gridX =
			this.cameraSmoothX + (centerX - this.scene.CX) / this.tileSize;
		const gridY =
			this.cameraSmoothY + (centerY - this.scene.CY) / this.tileSize;

		// Calculate new tile size
		const newTileSize = Math.min(
			Math.max(this.targetTileSize * scaleFactor, this.minTileSize),
			this.maxTileSize
		);

		// If the new size would be out of bounds, don't zoom
		if (newTileSize === this.targetTileSize) return;

		this.targetTileSize = newTileSize;

		// Adjust camera position to maintain the center point
		const newCenterOffsetX = (centerX - this.scene.CX) / this.targetTileSize;
		const newCenterOffsetY = (centerY - this.scene.CY) / this.targetTileSize;

		this.cameraTargetX = gridX - newCenterOffsetX;
		this.cameraTargetY = gridY - newCenterOffsetY;
	}

	private onWheel = (
		pointer: Phaser.Input.Pointer,
		deltaX: number,
		deltaY: number
	) => {
		if (!this.navigationEnabled || this.scene.anyModalOpen || this.scene.isMapCutsceneActive) return;

		const scaleFactor = 1 - deltaY * 0.001;
		this.zoomCamera(scaleFactor, pointer.x, pointer.y);
	};

	// (Pinch handlers removed — we rely on pointerdown/pointermove/pointerup multi-touch)

	drawMap() {
		this.terrain.updateView(this.cameraSmoothX, this.cameraSmoothY, this.tileSize);

		this.entities.updateView(
			this.cameraSmoothX,
			this.cameraSmoothY,
			this.tileSize,
			this.scene.W,
			this.scene.H
		);

		this.paths.updateCamera(
			this.cameraSmoothX,
			this.cameraSmoothY,
			this.tileSize
		);
	}

	destroy(fromScene?: boolean) {
		if (!this.scene) { return; }
		this.scene.input.off("pointerup", this.onPointerUp, this);
		super.destroy(fromScene);
	}
}
