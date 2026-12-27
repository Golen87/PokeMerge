import type Atlas from "@/scripts/assets/Atlas";
import type ItemData from "@/scripts/items/ItemData";
import { sellPrices } from "@/scripts/items/sellPrices";

import pokeballImage from "@/assets/items/pokeballs/pokeballs.png";
import pokeballAtlasData from "@/assets/items/pokeballs/pokeballs.atlas.json";

export const pokeballAtlas: Atlas = {
	key: "pokeballs",
	path: pokeballImage,
	data: pokeballAtlasData,
};

const pokeballDefinitions: ItemData[] = [
	{ key: "pokeBall", name: "Poké Ball", scale: 0.7 },
	{ key: "timerBall", name: "Timer Ball", scale: 0.715 },
	{ key: "greatBall", name: "Great Ball", scale: 0.73 },
	{ key: "netBall", name: "Net Ball", scale: 0.745 },
	{ key: "friendBall", name: "Friend Ball", scale: 0.76 },
	{ key: "loveBall", name: "Love Ball", scale: 0.775 },
	{ key: "ultraBall", name: "Ultra Ball", scale: 0.79 },
	{ key: "quickBall", name: "Quick Ball", scale: 0.805 },
	{ key: "premierBall", name: "Premier Ball", scale: 0.82 },
	{ key: "luxuryBall", name: "Luxury Ball", scale: 0.835 },
	{ key: "beastBall", name: "Beast Ball", scale: 0.85 },
	{ key: "masterBall", name: "Master Ball", scale: 0.9 },
];

export const pokeballItems: ItemData[] = pokeballDefinitions.map((data, index) => ({
	...data,
	sellValue: sellPrices.common[index],
	textureKey: pokeballAtlas.key,
	frame: data.key,
}));
