import Asset from "./Asset";
import Atlas from "./Atlas";
import Spritesheet from "./Spritesheet";

import misc from "./misc";
import { pokemonAtlas } from "../items/pokemons";

import { centerAtlas } from "../items/centers";
import { pokeballAtlas } from "../items/pokeballs";
import { potionAtlas } from "../items/potions";

import { martAtlas } from "../items/marts";
import { vendingAtlas } from "../items/vendings";
import { drinkAtlas } from "../items/drinks";

import { ruinAtlas } from "../items/ruins";
import { fossilAtlas } from "../items/fossils";
import { stoneAtlas } from "../items/stones";

import { constructionAtlas } from "../items/constructions";
import { driveAtlas } from "../items/drives";
import { techAtlas } from "../items/techs";
import { metalAtlas } from "../items/metals";

import { treeAtlas } from "../items/trees";
import { berryAtlas } from "../items/berries";
import { edibleAtlas } from "../items/edibles";
import { herbAtlas } from "../items/herbs";

import { boatAtlas } from "../items/boats";
import { shellAtlas } from "../items/shells";
import { pearlAtlas } from "../items/pearls";

import { nintendoAtlas } from "../items/nintendo";

import { chestAtlas } from "../items/chests";
import { experienceAtlas } from "../items/experience";
import { coinAtlas } from "../items/coins";

import { mapTileset, entitiesAtlas } from "./map";

const images: Asset[] = [...misc, mapTileset];

const atlases: Atlas[] = [
	pokemonAtlas,

	centerAtlas,
	pokeballAtlas,
	potionAtlas,

	martAtlas,
	vendingAtlas,
	drinkAtlas,

	ruinAtlas,
	fossilAtlas,
	stoneAtlas,

	constructionAtlas,
	driveAtlas,
	techAtlas,
	metalAtlas,

	treeAtlas,
	berryAtlas,
	edibleAtlas,
	herbAtlas,

	boatAtlas,
	shellAtlas,
	pearlAtlas,

	nintendoAtlas,

	chestAtlas,
	experienceAtlas,
	coinAtlas,

	entitiesAtlas,
];

import timerArc from "../../assets/misc/timer/timer_arc.png";
import coinSpin from "../../assets/misc/coin_spin.png";
import experienceSpin from "../../assets/misc/experience_spin.png";

const spritesheets: Spritesheet[] = [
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
