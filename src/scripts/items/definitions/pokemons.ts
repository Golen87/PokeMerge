import type Atlas from "@/scripts/assets/Atlas";
import type ItemData from "@/scripts/items/ItemData";

import pokemonImage from "@/assets/items/pokemon/pokemon.png";
import pokemonAtlasData from "@/assets/items/pokemon/pokemon.atlas.json";

export const pokemonAtlas: Atlas = {
	key: "pokemon",
	path: pokemonImage,
	data: pokemonAtlasData,
};

// Original 151 in Pokédex order, separated by evolution family.
// Add optional per-species ability settings here.
const pokemonDefinitions = {
	bulbasaur: { key: "bulbasaur", name: "Bulbasaur" },
	ivysaur: { key: "ivysaur", name: "Ivysaur" },
	venusaur: { key: "venusaur", name: "Venusaur" },

	charmander: { key: "charmander", name: "Charmander" },
	charmeleon: { key: "charmeleon", name: "Charmeleon" },
	charizard: { key: "charizard", name: "Charizard" },

	squirtle: { key: "squirtle", name: "Squirtle" },
	wartortle: { key: "wartortle", name: "Wartortle" },
	blastoise: { key: "blastoise", name: "Blastoise" },

	caterpie: { key: "caterpie", name: "Caterpie" },
	metapod: { key: "metapod", name: "Metapod" },
	butterfree: { key: "butterfree", name: "Butterfree" },

	weedle: { key: "weedle", name: "Weedle" },
	kakuna: { key: "kakuna", name: "Kakuna" },
	beedrill: { key: "beedrill", name: "Beedrill" },

	pidgey: { key: "pidgey", name: "Pidgey" },
	pidgeotto: { key: "pidgeotto", name: "Pidgeotto" },
	pidgeot: { key: "pidgeot", name: "Pidgeot" },

	rattata: { key: "rattata", name: "Rattata" },
	raticate: { key: "raticate", name: "Raticate" },

	spearow: { key: "spearow", name: "Spearow" },
	fearow: { key: "fearow", name: "Fearow" },

	ekans: { key: "ekans", name: "Ekans" },
	arbok: { key: "arbok", name: "Arbok" },

	pikachu: { key: "pikachu", name: "Pikachu" },
	raichu: { key: "raichu", name: "Raichu" },

	sandshrew: { key: "sandshrew", name: "Sandshrew" },
	sandslash: { key: "sandslash", name: "Sandslash" },

	nidoranFemale: { key: "nidoranFemale", name: "Nidoran♀" },
	nidorina: { key: "nidorina", name: "Nidorina" },
	nidoqueen: { key: "nidoqueen", name: "Nidoqueen" },

	nidoranMale: { key: "nidoranMale", name: "Nidoran♂" },
	nidorino: { key: "nidorino", name: "Nidorino" },
	nidoking: { key: "nidoking", name: "Nidoking" },

	clefairy: {
		key: "clefairy",
		name: "Clefairy",
		generator: {
			maxCharges: 1,
			rechargeTime: 8 * 60 * 60 * 1000,
			items: [],
			shuffleItems: true,
		},
		ability: {
			type: "metronome",
		},
	},
	clefable: {
		key: "clefable",
		name: "Clefable",
		generator: {
			maxCharges: 3,
			rechargeTime: 8 * 60 * 60 * 1000,
			items: [],
			shuffleItems: true,
		},
		ability: {
			type: "metronome",
		},
	},

	vulpix: { key: "vulpix", name: "Vulpix" },
	ninetales: { key: "ninetales", name: "Ninetales" },

	jigglypuff: { key: "jigglypuff", name: "Jigglypuff" },
	wigglytuff: { key: "wigglytuff", name: "Wigglytuff" },

	zubat: { key: "zubat", name: "Zubat" },
	golbat: { key: "golbat", name: "Golbat" },

	oddish: { key: "oddish", name: "Oddish" },
	gloom: { key: "gloom", name: "Gloom" },
	vileplume: { key: "vileplume", name: "Vileplume" },

	paras: { key: "paras", name: "Paras" },
	parasect: { key: "parasect", name: "Parasect" },

	venonat: { key: "venonat", name: "Venonat" },
	venomoth: { key: "venomoth", name: "Venomoth" },

	diglett: { key: "diglett", name: "Diglett" },
	dugtrio: { key: "dugtrio", name: "Dugtrio" },

	meowth: {
		key: "meowth",
		name: "Meowth",
		generator: {
			maxCharges: 8,
			rechargeCount: 1,
			rechargeTime: 10 * 60 * 1000,
			items: [],
		},
		ability: {
			type: "payday",
			tier: 1,
		},
	},
	persian: {
		key: "persian",
		name: "Persian",
		generator: {
			maxCharges: 8,
			rechargeCount: 1,
			rechargeTime: 10 * 60 * 1000,
			items: [],
		},
		ability: {
			type: "payday",
			tier: 2,
		},
	},

	psyduck: { key: "psyduck", name: "Psyduck" },
	golduck: { key: "golduck", name: "Golduck" },

	mankey: { key: "mankey", name: "Mankey" },
	primeape: { key: "primeape", name: "Primeape" },

	growlithe: { key: "growlithe", name: "Growlithe" },
	arcanine: { key: "arcanine", name: "Arcanine" },

	poliwag: { key: "poliwag", name: "Poliwag" },
	poliwhirl: { key: "poliwhirl", name: "Poliwhirl" },
	poliwrath: { key: "poliwrath", name: "Poliwrath" },

	abra: {
		key: "abra",
		name: "Abra",
		ability: {
			type: "autoMerge",
			maxTier: 3,
			rechargeTime: 2000,
			mergeTime: 3000,
		},
	},
	kadabra: {
		key: "kadabra",
		name: "Kadabra",
		ability: {
			type: "autoMerge",
			maxTier: 4,
			rechargeTime: 1500,
			mergeTime: 2500,
			maxJobs: 1,
		},
	},
	alakazam: {
		key: "alakazam",
		name: "Alakazam",
		ability: {
			type: "autoMerge",
			maxTier: 5,
			rechargeTime: 1500,
			mergeTime: 2000,
			maxJobs: 2,
		},
	},

	machop: { key: "machop", name: "Machop" },
	machoke: { key: "machoke", name: "Machoke" },
	machamp: { key: "machamp", name: "Machamp" },

	bellsprout: { key: "bellsprout", name: "Bellsprout" },
	weepinbell: { key: "weepinbell", name: "Weepinbell" },
	victreebel: { key: "victreebel", name: "Victreebel" },

	tentacool: { key: "tentacool", name: "Tentacool" },
	tentacruel: { key: "tentacruel", name: "Tentacruel" },

	geodude: { key: "geodude", name: "Geodude" },
	graveler: { key: "graveler", name: "Graveler" },
	golem: { key: "golem", name: "Golem" },

	ponyta: { key: "ponyta", name: "Ponyta" },
	rapidash: { key: "rapidash", name: "Rapidash" },

	slowpoke: {
		key: "slowpoke",
		name: "Slowpoke",
		ability: {
			type: "autoMerge",
			maxTier: 5,
			rechargeTime: 6000,
			mergeTime: 2000,
		},
	},
	slowbro: {
		key: "slowbro",
		name: "Slowbro",
		ability: {
			type: "autoMerge",
			maxTier: 6,
			rechargeTime: 3000,
			mergeTime: 2000,
		},
	},

	magnemite: { key: "magnemite", name: "Magnemite" },
	magneton: { key: "magneton", name: "Magneton" },

	farfetchd: { key: "farfetchd", name: "Farfetch’d" },

	doduo: { key: "doduo", name: "Doduo" },
	dodrio: { key: "dodrio", name: "Dodrio" },

	seel: { key: "seel", name: "Seel" },
	dewgong: { key: "dewgong", name: "Dewgong" },

	grimer: { key: "grimer", name: "Grimer" },
	muk: { key: "muk", name: "Muk" },

	shellder: { key: "shellder", name: "Shellder" },
	cloyster: { key: "cloyster", name: "Cloyster" },

	gastly: { key: "gastly", name: "Gastly" },
	haunter: { key: "haunter", name: "Haunter" },
	gengar: { key: "gengar", name: "Gengar" },

	onix: { key: "onix", name: "Onix" },

	drowzee: { key: "drowzee", name: "Drowzee" },
	hypno: { key: "hypno", name: "Hypno" },

	krabby: { key: "krabby", name: "Krabby" },
	kingler: { key: "kingler", name: "Kingler" },

	voltorb: { key: "voltorb", name: "Voltorb" },
	electrode: { key: "electrode", name: "Electrode" },

	exeggcute: { key: "exeggcute", name: "Exeggcute" },
	exeggutor: { key: "exeggutor", name: "Exeggutor" },

	cubone: { key: "cubone", name: "Cubone" },
	marowak: { key: "marowak", name: "Marowak" },

	hitmonlee: { key: "hitmonlee", name: "Hitmonlee" },

	hitmonchan: { key: "hitmonchan", name: "Hitmonchan" },

	lickitung: { key: "lickitung", name: "Lickitung" },

	koffing: { key: "koffing", name: "Koffing" },
	weezing: { key: "weezing", name: "Weezing" },

	rhyhorn: { key: "rhyhorn", name: "Rhyhorn" },
	rhydon: { key: "rhydon", name: "Rhydon" },

	chansey: { key: "chansey", name: "Chansey" },

	tangela: { key: "tangela", name: "Tangela" },

	kangaskhan: { key: "kangaskhan", name: "Kangaskhan" },

	horsea: { key: "horsea", name: "Horsea" },
	seadra: { key: "seadra", name: "Seadra" },

	goldeen: { key: "goldeen", name: "Goldeen" },
	seaking: { key: "seaking", name: "Seaking" },

	staryu: { key: "staryu", name: "Staryu" },
	starmie: { key: "starmie", name: "Starmie" },

	mrMime: { key: "mrMime", name: "Mr. Mime" },

	scyther: { key: "scyther", name: "Scyther" },

	jynx: { key: "jynx", name: "Jynx" },

	electabuzz: { key: "electabuzz", name: "Electabuzz" },

	magmar: { key: "magmar", name: "Magmar" },

	pinsir: { key: "pinsir", name: "Pinsir" },

	tauros: { key: "tauros", name: "Tauros" },

	magikarp: { key: "magikarp", name: "Magikarp" },
	gyarados: { key: "gyarados", name: "Gyarados" },

	lapras: { key: "lapras", name: "Lapras" },

	ditto: { key: "ditto", name: "Ditto" },

	eevee: { key: "eevee", name: "Eevee" },

	vaporeon: { key: "vaporeon", name: "Vaporeon" },

	jolteon: { key: "jolteon", name: "Jolteon" },

	flareon: { key: "flareon", name: "Flareon" },

	porygon: { key: "porygon", name: "Porygon" },

	omanyte: { key: "omanyte", name: "Omanyte" },
	omastar: { key: "omastar", name: "Omastar" },

	kabuto: { key: "kabuto", name: "Kabuto" },
	kabutops: { key: "kabutops", name: "Kabutops" },

	aerodactyl: { key: "aerodactyl", name: "Aerodactyl" },

	snorlax: { key: "snorlax", name: "Snorlax" },

	articuno: { key: "articuno", name: "Articuno" },

	zapdos: { key: "zapdos", name: "Zapdos" },

	moltres: { key: "moltres", name: "Moltres" },

	dratini: { key: "dratini", name: "Dratini" },
	dragonair: { key: "dragonair", name: "Dragonair" },
	dragonite: { key: "dragonite", name: "Dragonite" },

	mewtwo: {
		key: "mewtwo",
		name: "Mewtwo",
		ability: {
			type: "autoMerge",
			maxTier: Infinity,
			rechargeTime: 1000,
			mergeTime: 2000,
			maxJobs: 8,
		},
	},

	mew: {
		key: "mew",
		name: "Mew",
		generator: {
			maxCharges: 10,
			rechargeTime: 100,
			items: [],
			shuffleItems: true,
		},
		ability: {
			type: "metronome",
		},
	},
} satisfies Record<string, ItemData>;

export type PokemonSpecies = keyof typeof pokemonDefinitions;

// Preserve each species name while exposing all optional ItemData settings.
export const pokemons = Object.fromEntries(
	Object.entries(pokemonDefinitions).map(([species, data]) => [species, {
		...data,
		textureKey: pokemonAtlas.key,
		frame: data.key,
	}])
) as Record<PokemonSpecies, ItemData>;

// Array order defines contiguous one-based tiers. Evolutions introduced after
// the original 151 are outside these groups.
export const pokemonGroups = {
	bulbasaur: [pokemons.bulbasaur, pokemons.ivysaur, pokemons.venusaur],
	charmander: [pokemons.charmander, pokemons.charmeleon, pokemons.charizard],
	squirtle: [pokemons.squirtle, pokemons.wartortle, pokemons.blastoise],
	caterpie: [pokemons.caterpie, pokemons.metapod, pokemons.butterfree],
	weedle: [pokemons.weedle, pokemons.kakuna, pokemons.beedrill],
	pidgey: [pokemons.pidgey, pokemons.pidgeotto, pokemons.pidgeot],
	rattata: [pokemons.rattata, pokemons.raticate],
	spearow: [pokemons.spearow, pokemons.fearow],
	ekans: [pokemons.ekans, pokemons.arbok],
	pikachu: [pokemons.pikachu, pokemons.raichu],
	sandshrew: [pokemons.sandshrew, pokemons.sandslash],
	nidoranFemale: [pokemons.nidoranFemale, pokemons.nidorina, pokemons.nidoqueen],
	nidoranMale: [pokemons.nidoranMale, pokemons.nidorino, pokemons.nidoking],
	clefairy: [pokemons.clefairy, pokemons.clefable],
	vulpix: [pokemons.vulpix, pokemons.ninetales],
	jigglypuff: [pokemons.jigglypuff, pokemons.wigglytuff],
	zubat: [pokemons.zubat, pokemons.golbat],
	oddish: [pokemons.oddish, pokemons.gloom, pokemons.vileplume],
	paras: [pokemons.paras, pokemons.parasect],
	venonat: [pokemons.venonat, pokemons.venomoth],
	diglett: [pokemons.diglett, pokemons.dugtrio],
	meowth: [pokemons.meowth, pokemons.persian],
	psyduck: [pokemons.psyduck, pokemons.golduck],
	mankey: [pokemons.mankey, pokemons.primeape],
	growlithe: [pokemons.growlithe, pokemons.arcanine],
	poliwag: [pokemons.poliwag, pokemons.poliwhirl, pokemons.poliwrath],
	abra: [pokemons.abra, pokemons.kadabra, pokemons.alakazam],
	machop: [pokemons.machop, pokemons.machoke, pokemons.machamp],
	bellsprout: [pokemons.bellsprout, pokemons.weepinbell, pokemons.victreebel],
	tentacool: [pokemons.tentacool, pokemons.tentacruel],
	geodude: [pokemons.geodude, pokemons.graveler, pokemons.golem],
	ponyta: [pokemons.ponyta, pokemons.rapidash],
	slowpoke: [pokemons.slowpoke, pokemons.slowbro],
	magnemite: [pokemons.magnemite, pokemons.magneton],
	farfetchd: [pokemons.farfetchd],
	doduo: [pokemons.doduo, pokemons.dodrio],
	seel: [pokemons.seel, pokemons.dewgong],
	grimer: [pokemons.grimer, pokemons.muk],
	shellder: [pokemons.shellder, pokemons.cloyster],
	gastly: [pokemons.gastly, pokemons.haunter, pokemons.gengar],
	onix: [pokemons.onix],
	drowzee: [pokemons.drowzee, pokemons.hypno],
	krabby: [pokemons.krabby, pokemons.kingler],
	voltorb: [pokemons.voltorb, pokemons.electrode],
	exeggcute: [pokemons.exeggcute, pokemons.exeggutor],
	cubone: [pokemons.cubone, pokemons.marowak],
	hitmonlee: [pokemons.hitmonlee],
	hitmonchan: [pokemons.hitmonchan],
	lickitung: [pokemons.lickitung],
	koffing: [pokemons.koffing, pokemons.weezing],
	rhyhorn: [pokemons.rhyhorn, pokemons.rhydon],
	chansey: [pokemons.chansey],
	tangela: [pokemons.tangela],
	kangaskhan: [pokemons.kangaskhan],
	horsea: [pokemons.horsea, pokemons.seadra],
	goldeen: [pokemons.goldeen, pokemons.seaking],
	staryu: [pokemons.staryu, pokemons.starmie],
	mrMime: [pokemons.mrMime],
	scyther: [pokemons.scyther],
	jynx: [pokemons.jynx],
	electabuzz: [pokemons.electabuzz],
	magmar: [pokemons.magmar],
	pinsir: [pokemons.pinsir],
	tauros: [pokemons.tauros],
	magikarp: [pokemons.magikarp, pokemons.gyarados],
	lapras: [pokemons.lapras],
	ditto: [pokemons.ditto],
	// TODO: Fix eevee-chain
	eevee: [pokemons.eevee],
	vaporeon: [pokemons.vaporeon],
	jolteon: [pokemons.jolteon],
	flareon: [pokemons.flareon],
	porygon: [pokemons.porygon],
	omanyte: [pokemons.omanyte, pokemons.omastar],
	kabuto: [pokemons.kabuto, pokemons.kabutops],
	aerodactyl: [pokemons.aerodactyl],
	snorlax: [pokemons.snorlax],
	articuno: [pokemons.articuno],
	zapdos: [pokemons.zapdos],
	moltres: [pokemons.moltres],
	dratini: [pokemons.dratini, pokemons.dragonair, pokemons.dragonite],
	mewtwo: [pokemons.mewtwo],
	mew: [pokemons.mew],
} satisfies Record<string, ItemData[]>;
