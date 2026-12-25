import Asset from "./Asset";
import Atlas from "./Atlas";
import Spritesheet from "./Spritesheet";

import misc from "./misc";
import { pokemonAtlas } from "../items/definitions/pokemons";

import { centerAtlas } from "../items/definitions/centers";
import { pokeballAtlas } from "../items/definitions/pokeballs";
import { potionAtlas } from "../items/definitions/potions";

import { martAtlas } from "../items/definitions/marts";
import { vendingAtlas } from "../items/definitions/vendings";
import { drinkAtlas } from "../items/definitions/drinks";

import { ruinAtlas } from "../items/definitions/ruins";
import { fossilAtlas } from "../items/definitions/fossils";
import { stoneAtlas } from "../items/definitions/stones";

import { constructionAtlas } from "../items/definitions/constructions";
import { driveAtlas } from "../items/definitions/drives";
import { techAtlas } from "../items/definitions/techs";
import { metalAtlas } from "../items/definitions/metals";

import { treeAtlas } from "../items/definitions/trees";
import { berryAtlas } from "../items/definitions/berries";
import { edibleAtlas } from "../items/definitions/edibles";
import { herbAtlas } from "../items/definitions/herbs";

import { boatAtlas } from "../items/definitions/boats";
import { shellAtlas } from "../items/definitions/shells";
import { pearlAtlas } from "../items/definitions/pearls";

import { nintendoAtlas } from "../items/definitions/nintendo";

import { chestAtlas } from "../items/definitions/chests";
import { experienceAtlas } from "../items/definitions/experience";
import { coinAtlas } from "../items/definitions/coins";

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

import timerArc from "@/assets/misc/timer/timer_arc.png";
import coinSpin from "@/assets/misc/coin_spin.png";
import experienceSpin from "@/assets/misc/experience_spin.png";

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
