// Load from save state
export const LOAD_SAVED_GAME = true;

// Map editor during development
export const MAP_EDIT_MODE = false;
export const MAP_PATHS_SAVE_URL = "/__map-editor/paths";

// Cutscene timing in ms
export const MAP_CUTSCENE = {
	start: 500,
	rewardCollection: 1200,
	beforePathReveal: 600,
	afterPathReveal: 800,
};
export const MAP_PATH_REVEAL_SPEED = 6; // Tiles per second

// Main grid size
export const GRID_COLUMNS = 7;
export const GRID_ROWS = 9;

export const FONT_FAMILY = "Lato";

export const COLOR = {
	BACKGROUND: 0x24452c,
	PANEL: 0xFFE0B2,
	PANEL_SUCCESS: 0x39963D,
	BUTTON: 0xC9AC7F,
	BUTTON_SELL: 0xDCAE5E,
	BUTTON_DISABLED: 0x555555,
	SUCCESS: 0x4CAF50,
	DANGER: 0xE53935,
	LABEL: 0x70543B,

	BORDER: 0x382215,
	GRID: 0xFFE0B2,
	CELL: 0xCBAE82,
	GENERATOR: 0xFFB300,
	SELECTION: 0xFF4400,
	DISPENSER: 0xFE98FA,

	MODAL: 0xFFF1DB,
	MODAL_STR: "#FFF1DB",

	SLIDER_BACKGROUND: 0x382215,
	SLIDER_BUTTON: 0xFFE0B2,
	SLIDER_NOTCH: 0xC9AC7F,

	TIMER_BACKGROUND: 0xF7C572,
	TIMER_TEXT: 0x62431F,

	ITEM_BOLT: 0xDDAA00,
};

export const DEPTH = {
	MAP_BACK: 1,
	MAP_OVERLAY: 2,
	NAVIGATION: 3,
	GRID: 4,
	SELECTION: 10,
	ITEMS: 100,
	ITEM_BOLTS: 110,
	RAISED_ITEMS: 120,
	RAISED_ITEM_BOLTS: 130,
	EFFECTS: 200,
	MAP_FRONT: 300,
	RINGS: 301,
	MAP_NAVIGATION: 302,
	REWARD_FLIGHTS: 303,
	MODAL: 400,
	CUTSCENE: 500,
};
