import "./utils/phaser";
import { PreloadScene } from "./scripts/scenes/PreloadScene";
import { GameScene } from "./scripts/scenes/GameScene";
import { UIScene } from "./scripts/scenes/UIScene";
import { Weights } from "./scripts/scenes/BaseScene";
import { FONT_FAMILY } from "./scripts/constants";

export async function Game() {
	const config: Phaser.Types.Core.GameConfig = {
		type: Phaser.WEBGL,
		width: 128,
		height: 128,
		mipmapFilter: "LINEAR_MIPMAP_LINEAR",

		scale: {
			mode: Phaser.Scale.FIT,
			resizeInterval: 1000,
		},

		scene: [PreloadScene, GameScene, UIScene],
	};

	// Preload font
	try {
		await Promise.all(Object.values(Weights).map(weight =>
			document.fonts.load(`${weight} 1em ${FONT_FAMILY}`)
		));
	} catch (error) {
		console.warn("Could not load font", error);
	}

	const game = new Phaser.Game(config);
}
