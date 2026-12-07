import Asset from "./Asset";
import Atlas from "./Atlas";
import Spritesheet from "./Spritesheet";

import misc from "./misc";
import { pokemonAtlas } from "../items/pokemons";

import { martAtlas } from "../items/marts";
import { pokeballAtlas } from "../items/pokeballs";
import { potionAtlas } from "../items/potions";

import { ruinAtlas } from "../items/ruins";
import { fossilAtlas } from "../items/fossils";
import { stoneAtlas } from "../items/stones";

import { constructionAtlas } from "../items/constructions";
// import { vendingAssets } from "../items/vendings";
import { drinkAtlas } from "../items/drinks";

import { centerAtlas } from "../items/centers";

import { treeAtlas } from "../items/trees";
import { berryAtlas } from "../items/berries";
import { edibleAtlas } from "../items/edibles";
import { herbAtlas } from "../items/herbs";

import { driveAtlas } from "../items/drives";
import { techAtlas } from "../items/techs";
import { metalAtlas } from "../items/metals";
import { boatAtlas } from "../items/boats";
import { shellAtlas } from "../items/shells";
import { pearlAtlas } from "../items/pearls";

import { nintendoAtlas } from "../items/nintendo";

import { chestAtlas } from "../items/chests";
import { experienceAtlas } from "../items/experience";
import { coinAtlas } from "../items/coins";

const images: Asset[] = misc;

const atlases: Atlas[] = [
	pokemonAtlas,

	martAtlas,
	pokeballAtlas,
	potionAtlas,

	ruinAtlas,
	fossilAtlas,
	stoneAtlas,

	constructionAtlas,
	// vendingAssets,
	drinkAtlas,

	centerAtlas,

	treeAtlas,
	berryAtlas,
	edibleAtlas,
	herbAtlas,

	driveAtlas,
	techAtlas,
	metalAtlas,
	boatAtlas,
	shellAtlas,
	pearlAtlas,

	nintendoAtlas,

	chestAtlas,
	experienceAtlas,
	coinAtlas,
];

import tileset from "../../assets/misc/tileset64.png";
import timerArc from "../../assets/misc/timer/timer_arc.png";
import coinSpin from "../../assets/misc/coin_spin.png";
import experienceSpin from "../../assets/misc/experience_spin.png";

const spritesheets: Spritesheet[] = [
	{
		key: "tileset",
		path: tileset,
		width: 64,
		height: 64,
		margin: 1,
		spacing: 2,
	},
	{
		key: "timer_arc",
		path: timerArc,
		width: 32,
		height: 32,
	},
	{
		key: "coin_spin",
		path: coinSpin,
		width: 64,
		height: 64,
	},
	{
		key: "experience_spin",
		path: experienceSpin,
		width: 64,
		height: 64,
	},
];

import sounds from "./sounds";

export { images, atlases, spritesheets, sounds };
