import tiledMap from "@/assets/tiled/Map.json";
import tileset from "@/assets/misc/tileset64.png";
import entitiesImage from "@/assets/tiled/entities64.png";
import entitiesAtlasData from "@/assets/tiled/entities.atlas.json";

export const mapTileset = {
	key: "tileset",
	path: tileset,
	// Each 64px tile has a duplicated 1px rim: 66px cells in the texture.
	width: 64,
	height: 64,
	margin: 1,
	spacing: 2,
};

export const entitiesAtlas = {
	key: "entitiesTileset",
	path: entitiesImage,
	data: entitiesAtlasData,
};

export function createMap(scene: Phaser.Scene) {
	const image = scene.textures.get(mapTileset.key).getSourceImage();

	const data = {
		...tiledMap,
		tilewidth: mapTileset.width,
		tileheight: mapTileset.height,
		layers: tiledMap.layers.filter((layer) => layer.name === "Custom"),
		tilesets: [
			{
				firstgid: tiledMap.tilesets[0].firstgid,
				name: mapTileset.key,
				image: mapTileset.path,
				imagewidth: image.width,
				imageheight: image.height,
				tilewidth: mapTileset.width,
				tileheight: mapTileset.height,
				margin: mapTileset.margin,
				spacing: mapTileset.spacing,
			},
		],
	};
	const parsed = Phaser.Tilemaps.Parsers.Tiled.ParseJSONTiled(
		"map",
		data,
		false,
	);
	if (!parsed || data.layers.length !== 1) {
		throw new Error("The Tiled map must contain a Custom tile layer.");
	}
	return new Phaser.Tilemaps.Tilemap(scene, parsed);
}
