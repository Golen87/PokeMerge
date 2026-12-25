import { createMap, mapTileset } from "@/scripts/assets/map";
import tiledMap from "@/assets/tiled/Map.json";

export class MapTerrain extends Phaser.GameObjects.Container {
	private map: Phaser.Tilemaps.Tilemap;
	private tileset: Phaser.Tilemaps.Tileset;
	private terrain: Phaser.GameObjects.Container;
	private layer: Phaser.Tilemaps.TilemapGPULayer;

	private border: Phaser.GameObjects.Container;
	private borderMap?: Phaser.Tilemaps.Tilemap;
	private borderLayer?: Phaser.Tilemaps.TilemapGPULayer;
	private borderLeft?: number;
	private borderTop?: number;
	private screenWidth = 0;
	private screenHeight = 0;

	private static readonly areas = [
		...(tiledMap.layers.find((layer) => layer.name === "CustomAreas")?.objects ?? []),
		...(tiledMap.layers.find((layer) => layer.name === "Areas")?.objects ?? []),
	];

	constructor(scene: Phaser.Scene) {
		super(scene, 0, 0);
		scene.add.existing(this);

		this.map = createMap(scene);
		const tileset = this.map.addTilesetImage(mapTileset.key, mapTileset.key);
		if (!tileset) {
			throw new Error("Could not load the map tileset.");
		}
		this.tileset = tileset;

		this.terrain = scene.add.container();
		this.layer = this.createLayer(this.map, "Custom");
		this.terrain.add(this.layer);
		this.add(this.terrain);

		this.border = scene.add.container();
		this.add(this.border);
	}

	private createLayer(map: Phaser.Tilemaps.Tilemap, name: string | number) {
		const layer = map.createLayer(name, this.tileset, 0, 0, true);
		if (!(layer instanceof Phaser.Tilemaps.TilemapGPULayer)) {
			throw new Error(`Could not create GPU tilemap layer: ${name}`);
		}

		const manager = (this.scene.renderer as Phaser.Renderer.WebGL.WebGLRenderer)
			.renderNodes;
		if (!manager.hasNode("PaddedTilemap")) {
			const node =
				new Phaser.Renderer.WebGL.RenderNodes.SubmitterTilemapGPULayer(
					manager,
					{
						name: "PaddedTilemap",
						shaderName: "PaddedTilemap",
					},
				);
			// Mobile samplers can return approximate normalized bytes. Round each
			// channel before decoding IDs and flags to avoid fractional tile offsets.
			const { vertexSource, fragmentSource } = node.defaultConfig;
			node.programManager.setBaseShader(
				"PaddedTilemap",
				vertexSource!,
				fragmentSource!.replace(
					"float flags = texel.a;",
					"texel = floor(texel + 0.5);\n    float flags = texel.a;",
				),
			);

			// Phaser 4.2.1 uses margin instead of spacing for the GPU tile stride.
			// Preserve the 1px inset, but advance by 64 + 2 pixels between tiles.
			node.programManager.addAddition({
				name: "TileSpacing",
				additions: {
					vertexProcess:
						"outTileStride = uTileWidthHeightMarginSpacing.xy + uTileWidthHeightMarginSpacing.ww;",
				},
			});
			manager.addNode("PaddedTilemap", node);
		}
		layer.setRenderNodeRole("Submitter", "PaddedTilemap");

		// Phaser 4.2 does not release a GPU layer's data texture when destroying it.
		layer.once(Phaser.GameObjects.Events.DESTROY, () =>
			layer.layerDataTexture.destroy(),
		);
		return layer;
	}

	static getAreaName(x: number, y: number): string | undefined {
		// Path nodes are centered on tiles; Tiled rectangles use source-map pixels.
		const pixelX = (x + 0.5) * tiledMap.tilewidth;
		const pixelY = (y + 0.5) * tiledMap.tileheight;
		const area = this.areas.find(
			(area) =>
				pixelX >= area.x &&
				pixelX < area.x + area.width &&
				pixelY >= area.y &&
				pixelY < area.y + area.height,
		);

		const title = area?.properties?.find((property) => property.name === "title")?.value;
		return typeof title === "string" ? title : undefined;
	}

	onScreenResize(width: number, height: number, minTileSize: number) {
		this.screenWidth = width;
		this.screenHeight = height;
		this.borderMap?.destroy();
		this.borderLeft = undefined;
		this.borderTop = undefined;

		// Only the area beyond the map needs repeated edge tiles. Keep a small
		// viewport-sized GPU layer for it, including at the widest allowed zoom.
		const columns = Math.ceil(width / minTileSize) + 2;
		const rows = Math.ceil(height / minTileSize) + 2;
		this.borderMap = this.scene.make.tilemap({
			data: Array.from({ length: rows }, () =>
				Array(columns).fill(this.tileset.firstgid),
			),
			tileWidth: this.map.tileWidth,
			tileHeight: this.map.tileHeight,
		});

		this.borderLayer = this.createLayer(this.borderMap, 0);
		this.border.add(this.borderLayer);
	}

	updateView(cameraX: number, cameraY: number, tileSize: number) {
		const left = cameraX - this.screenWidth / (2 * tileSize);
		const top = cameraY - this.screenHeight / (2 * tileSize);
		const scale = tileSize / this.map.tileWidth;
		const outside =
			left < 0 ||
			top < 0 ||
			left + this.screenWidth / tileSize > this.map.width ||
			top + this.screenHeight / tileSize > this.map.height;

		this.terrain.setVisible(!outside);
		this.terrain.setScale(scale);
		this.terrain.setPosition(-left * tileSize, -top * tileSize);
		this.border.setVisible(outside);
		if (!outside || !this.borderLayer) {
			return;
		}

		const tileLeft = Math.floor(left);
		const tileTop = Math.floor(top);
		this.border.setScale(scale);
		this.border.setPosition(
			(tileLeft - left) * tileSize,
			(tileTop - top) * tileSize,
		);
		if (tileLeft === this.borderLeft && tileTop === this.borderTop) {
			return;
		}

		// Repeat the first two rows/columns above and left of the map, and clamp
		// to the last row/column below and right, matching the old renderer.
		const source = this.layer.layer.data;
		const destination = this.borderLayer.layer.data;
		for (let y = 0; y < destination.length; y++) {
			const worldY = tileTop + y;
			const sourceY =
				worldY < 0
					? ((worldY % 2) + 2) % 2
					: Math.min(worldY, this.map.height - 1);
			for (let x = 0; x < destination[y].length; x++) {
				const worldX = tileLeft + x;
				const sourceX =
					worldX < 0
						? ((worldX % 2) + 2) % 2
						: Math.min(worldX, this.map.width - 1);
				const tile = source[sourceY][sourceX];
				const borderTile = destination[y][x];
				borderTile.index = tile.index;
				borderTile.setFlip(tile.flipX, tile.flipY);
			}
		}
		this.borderLayer.generateLayerDataTexture();
		this.borderLeft = tileLeft;
		this.borderTop = tileTop;
	}

	destroy(fromScene?: boolean) {
		if (!this.scene) {
			return;
		}
		this.borderMap?.destroy();
		this.map.destroy();
		this.tileset
			.getAnimationDataTexture(
				this.scene.renderer as Phaser.Renderer.WebGL.WebGLRenderer,
			)
			.destroy();
		super.destroy(fromScene);
	}
}
