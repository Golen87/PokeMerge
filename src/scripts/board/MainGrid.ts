import { GRID_COLUMNS } from "@/scripts/constants";
import { ItemCategory } from "@/scripts/items";
import ItemData from "@/scripts/items/ItemData";
import { pokemonGroups } from "@/scripts/items/definitions/pokemons";
import { GameScene } from "@/scripts/scenes/GameScene";
import { Grid } from "@/scripts/board/Grid";

export class MainGrid extends Grid {
	constructor(scene: GameScene, x: number, y: number) {
		super(scene, x, y, "main");
	}

	generateNewBoard() {
		super.generateNewBoard();

		this.setupStarterBoard();
		// this.setupDebugBoard();

		this.openAllSight();
	}

	setupStarterBoard() {
		// Each group shares a hue; its drop chains use different shades.
		const itemColors: Record<number, ItemCategory> = {
			0xf44: "center",
			0xc33: "pokeball",
			0x922: "potion",
			0x48f: "mart",
			0xc84: "ruin",
			0xcc4: "construction",
			0x4c4: "tree",
			0x4cc: "boat",
			0xa4e: "nintendo",

			0xff8: "gastly",
			0xffe: "caterpie",
			0xfff: "dratini",
		};

		// 63 items: 8 Center, 8 Mart, 8 Ruin, 8 Construction, 8 Tree, 8 Boat, 9 Nintendo, 4 pokeballs, 2 pokemon
		const itemMap: [color: number, tier: number][][] = [
			[[0x48f,3], [0x4cc,1], [0xa4e,3], [0x4cc,2], [0x48f,2], [0x4cc,3], [0xfff,1]],
			[[0xc84,3], [0x48f,2], [0x4cc,1], [0x48f,1], [0xcc4,3], [0xa4e,2], [0xcc4,3]],
			[[0xa4e,2], [0xcc4,1], [0x4c4,2], [0xc84,1], [0xa4e,1], [0x4c4,3], [0xa4e,3]],
			[[0x4cc,2], [0xf44,2], [0xa4e,1], [0xf44,3], [0x4c4,1], [0xc84,2], [0x4cc,3]],
			[[0xc84,2], [0x4c4,2], [0xf44,2], [0xf44,1], [0xf44,1], [0xa4e,1], [0xcc4,2]],
			[[0xcc4,2], [0x4c4,1], [0x922,1], [0xc33,1], [0x922,2], [0xf44,2], [0xc84,1]],
			[[0x48f,1], [0xcc4,2], [0xf44,1], [0xf44,3], [0x922,1], [0x4c4,2], [0xa4e,2]],
			[[0x4cc,3], [0xc84,1], [0x4c4,3], [0xc84,2], [0x4c4,1], [0xffe,1], [0x48f,3]],
			[[0xff8,1], [0x48f,2], [0xcc4,1], [0x4cc,1], [0x48f,1], [0xc84,3], [0xcc4,1]],
		];

		for (let y = 0; y < itemMap.length; y++) {
			for (let x = 0; x < itemMap[y].length; x++) {
				const [color, tier] = itemMap[y][x];
				const category = itemColors[color];

				if (!category) {
					console.error(`Unknown starting item color: 0x${color.toString(16)} at (${x},${y})`);
					continue;
				}

				const locked = !(y == 4 && x > 1 && x < 5);
				this.createItem(x, y, category, tier, locked);
			}
		}
	}

	setupDebugBoard() {
		// let i = 0;
		// Object.keys(pokemonGroups).forEach(key => {
		// 	const x = i % GRID_COLUMNS;
		// 	const y = Math.floor(i / GRID_COLUMNS);
		// 	// if (!pokemonGroups[key][0].ability) {
		// 		this.createItem(x, y, key as any, 1);
		// 		i++;
		// 	// }
		// });

		let x = 0;
		// this.createItem(x++, 0, "center", 4);
		// this.createItem(x++, 0, "mart", 4);
		// this.createItem(x++, 0, "tree", 4);
		// this.createItem(x++, 0, "ruin", 10);
		// this.createItem(x++, 0, "construction", 4);
		// this.createItem(x++, 0, "boat", 10);
		// this.createItem(x++, 0, "nintendo", 7);
		// this.createItem(0, 0, "coinChest", 1);
		// this.createItem(1, 0, "coinChest", 1);
		// this.createItem(2, 0, "coinChest", 1);
		// this.createItem(3, 0, "coinChest", 1);
		// this.createItem(0, 1, "coinChest", 1);
		// this.createItem(1, 1, "coinChest", 1);
		// this.createItem(2, 1, "coinChest", 1);
		// this.createItem(3, 1, "coinChest", 1);
		// this.createItem(1, 0, "coinChest", 2);
		// this.createItem(2, 0, "coinChest", 3);
		// this.createItem(3, 0, "coinChest", 4);
		// this.createItem(5, 0, "pokeball", 4);
		// this.createItem(2, 0, "mewtwo", 1);
		// this.createItem(3, 0, "slowpoke", 1);
		// this.createItem(4, 0, "clefairy", 1);
		// this.createItem(6, 0, "mew", 1);

		let i = 1;
		for (let y = 0; y < 9; y++) {
			for (let x = 0; x < 4; x++) {
				// this.createItem(x, y, "drink", i);
				// this.createItem(x, y, "mart", i);
				// this.createItem(x, y+2, "center", i);
				// this.createItem(x, y+4, "ruin", i);
				// this.createItem(x, y+6, "construction", i);
				// this.createItem(x, y+8, "boat", i);
				i++;
			}
		}
	}
}
