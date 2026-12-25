import tiledMap from "@/assets/tiled/Map.json";
import { entitiesAtlas } from "@/scripts/assets/map";

interface Property {
	name: string;
	value: string | number | boolean;
}

interface ObjectTile {
	id: number;
	properties: Property[];
}

interface MapObject {
	gid: number;
	name: string;
	type: string;
	x: number;
	y: number;
	width: number;
	height: number;
	rotation: number;
	visible: boolean;
	properties: Property[];
}

export class MapEntities extends Phaser.GameObjects.Container {
	constructor(scene: Phaser.Scene) {
		super(scene, 0, 0);
		scene.add.existing(this);

		const layer = tiledMap.layers.find((layer) => layer.name === "NPCs") as {
			objects: MapObject[];
			visible: boolean;
			opacity: number;
			offsetx?: number;
			offsety?: number;
		};
		const tileset = tiledMap.tilesets.find(
			(tileset) => tileset.name === "OverworldObjects",
		) as { firstgid: number; tiles: ObjectTile[] };

		scene.textures
			.get(entitiesAtlas.key)
			.setFilter(Phaser.Textures.FilterMode.LINEAR);

		const tiles = new Map(tileset.tiles.map((tile) => [tile.id, tile]));

		// Each object is an NPC or entity
		for (const object of layer.objects) {
			const gid = Phaser.Tilemaps.Parsers.Tiled.ParseGID(object.gid);
			const tile = tiles.get(gid.gid - tileset.firstgid);
			if (!tile) throw new Error(`Missing NPC tile for ${object.name}.`);
			const properties = Object.fromEntries(
				object.properties.map((property) => [property.name, property.value]),
			);
			const frame = String(
				tile.properties.find((property) => property.name === "frame")!.value,
			);
			const image = scene.add.image(
				object.x + (layer.offsetx ?? 0),
				object.y + (layer.offsety ?? 0),
				entitiesAtlas.key,
				frame,
			);
			image.setOrigin(0.5, 1);
			image.setDisplaySize(object.width, object.height);
			image.setFlip(gid.flippedHorizontal, gid.flippedVertical);
			image.setAngle(object.rotation);
			image.setVisible(object.visible);
			image.setName(object.name);
			image.setData({ ...properties, type: object.type });
			this.add(image);
		}
		this.sort("y");
	}

	updateView(
		cameraX: number,
		cameraY: number,
		tileSize: number,
		screenWidth: number,
		screenHeight: number,
	) {
		// Objects use native Tiled pixels, while the terrain tiles are upscaled.
		this.setScale(
			tileSize / tiledMap.tilewidth,
			tileSize / tiledMap.tileheight,
		);
		this.setPosition(
			screenWidth / 2 - cameraX * tileSize,
			screenHeight / 2 - cameraY * tileSize,
		);
	}
}
