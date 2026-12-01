import { GameScene } from "../scenes/GameScene";
import { Grid } from "./Grid";

export class MainGrid extends Grid {
	constructor(scene: GameScene, x: number, y: number) {
		super(scene, x, y, "main");
	}

	generateNewBoard() {
		super.generateNewBoard();
		/*
		const itemMap = [
			["R3", "M1", "W1", "M2", "R3", "M1", "M1"],
			["F4", "W1", "W1", "B2", "W1", "F2", "M3"],
			["M2", "B1", "M1", "W1", "M1", "F1", "B1"],
			["W3", "B1", "S2", "r1", "S1", "M1", "B1"],
			// ["W2", "R1", "W2", "W1", "W1", "R1", "W3"],
			["W2", "R1", "", "B7", "", "R1", "W3"],
			// ["W1", "W2", "r2", "t3", "W3", "R1", "W2"],
			["W1", "W2", "W1", "t3", "W3", "R1", "W2"],
			["B2", "F2", "F2", "t2", "t1", "S1", "W1"],
			["W3", "R2", "M1", "S3", "t1", "F1", "F1"],
			["W1", "B1", "F1", "S4", "r1", "r2", "W4"],
		];

		for (let y = 0; y < itemMap.length; y++) {
			for (let x = 0; x < itemMap[0].length; x++) {
				let category = itemMap[y][x][0];
				let tier = parseInt(itemMap[y][x][1]);
				let locked = !(y == 4 && x > 1 && x < 5);

				switch (category) {
					case "W": // Wagon
						category = "mart";
						break;
					case "t": // Tool
						category = "pokeball";
						break;
					case "r": // Rope
						category = "potion";
						break;
					case "R": // Rails
						category = "boat";
						break;
					case "F": // Fireplace
						category = "construction";
						break;
					case "S": // Smithing
						category = "center";
						break;
					case "M": // Magic scrolls
						category = "ruin";
						break;
					case "B": // Backpack
						category = "nintendo";
						break;

					default:
						console.error("Unknown:", category);
						category = "unown";
						tier = 1;
						locked = true;
				}

				// this.createItem(x, y, category, tier, locked);
			}
		}
		*/

		// const categories = ["mart", "center", "ruin", "construction", "boat", "tree", "nintendo"];
		const categories = ["mart", "ruin"];
		// const categories = ["pokeball", "potion", "fossil", "stone", "drive", "tech", "metal", "berry", "edible", "herb", "shell", "drink", "pearl"];
		for (let c = 0; c < categories.length; c++) {
			for (let t = 0; t < 10; t++) {
				let x = t;
				let y = c;
				// this.createItem(x, y, categories[c], t + 4);
			}
		}

		this.createItem(0, 0, "tree", 8);
		this.createItem(1, 0, "mart", 10);
		this.createItem(2, 0, "ruin", 10);
		this.createItem(3, 0, "construction", 10);
		this.createItem(4, 0, "boat", 10);
		this.createItem(5, 0, "center", 9);
		this.createItem(6, 0, "nintendo", 6);

		// this.createItem(0, 2, "coinChest", 1);
		// this.createItem(1, 2, "coinChest", 2);
		// this.createItem(2, 2, "coinChest", 3);
		// this.createItem(3, 2, "coinChest", 4);

		// this.createItem(0, 3, "coin", 1);
		// this.createItem(1, 3, "coin", 2);
		// this.createItem(2, 3, "coin", 3);
		// this.createItem(3, 3, "coin", 4);
		// this.createItem(4, 3, "coin", 5);

		// this.createItem(0, 4, "experience", 1);
		// this.createItem(1, 4, "experience", 2);
		// this.createItem(2, 4, "experience", 3);
		// this.createItem(3, 4, "experience", 4);
		// this.createItem(4, 4, "experience", 5);

		// this.createItem(0, 2, "pokeball", 1);
		// this.createItem(1, 2, "pokeball", 2);
		// this.createItem(2, 2, "pokeball", 3);
		// this.createItem(3, 2, "pokeball", 4);
		// this.createItem(4, 2, "pokeball", 5);
		// this.createItem(5, 2, "pokeball", 6);
		// this.createItem(0, 3, "pokeball", 7);
		// this.createItem(1, 3, "pokeball", 8);
		// this.createItem(2, 3, "pokeball", 9);
		// this.createItem(3, 3, "pokeball", 10);
		// this.createItem(4, 3, "pokeball", 11);
		// this.createItem(5, 3, "pokeball", 12);

		// this.createItem(0, 5, "stone", 1);
		// this.createItem(1, 5, "stone", 2);
		// this.createItem(2, 5, "stone", 3);
		// this.createItem(3, 5, "stone", 4);
		// this.createItem(4, 5, "stone", 5);
		// this.createItem(0, 6, "stone", 6);
		// this.createItem(1, 6, "stone", 7);
		// this.createItem(2, 6, "stone", 8);
		// this.createItem(3, 6, "stone", 9);
		// this.createItem(4, 6, "stone", 10);

		// let i = 1;
		// for (let y = 2; y < 9; y++) {
		// 	for (let x = 0; x < 4; x++) {
		// 		this.createItem(x, y, "pokeball", i++);
		// 	}
		// }

		this.openAllSight();
	}
}
