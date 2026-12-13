import { createApp, reactive, type App } from "vue";
import MapEditorPanelComponent from "./MapEditorPanel.vue";
import type { NodeData, NodeProperties } from "./MapPathsData";
import { MapTerrain } from "./MapTerrain";

export interface MapEditorPanelState {
	visible: boolean;
	expanded: boolean;
	dirty: boolean;
	saving: boolean;
	error: string;
	selectedNode?: NodeData;
	defaultLocation: string;
}

// Bridge the Phaser editor's lifecycle and state to the Vue panel.
export class MapEditorPanel {
	private readonly element: HTMLDivElement;
	private readonly app: App;
	private readonly state = reactive<MapEditorPanelState>({
		visible: false,
		expanded: false,
		dirty: false,
		saving: false,
		error: "",
		selectedNode: undefined,
		defaultLocation: "",
	});
	private destroyed = false;

	constructor(
		private readonly onSave: () => Promise<void>,
		updateNode: (id: number, properties: NodeProperties) => void,
		onExpandedChange: () => void
	) {
		this.element = document.createElement("div");
		document.body.appendChild(this.element);
		this.app = createApp(MapEditorPanelComponent, {
			state: this.state,
			save: () => this.save(),
			updateNode,
			setExpanded: (expanded: boolean) => {
				if (this.destroyed || this.state.expanded === expanded) { return; }
				this.state.expanded = expanded;
				onExpandedChange();
			},
		});
		this.app.mount(this.element);
	}

	setVisible(visible: boolean) {
		this.state.visible = visible;
	}

	get isExpanded() {
		return this.state.expanded;
	}

	setDirty(dirty: boolean) {
		this.state.dirty = dirty;
		if (!this.state.saving) { this.state.error = ""; }
	}

	setSelectedNode(node?: NodeData) {
		this.state.selectedNode = node;
		this.state.defaultLocation = node ? MapTerrain.getAreaName(node.x, node.y) ?? "" : "";
	}

	async save() {
		if (this.state.saving || this.destroyed || !this.state.visible || !this.state.expanded) { return; }
		this.state.saving = true;
		this.state.error = "";
		try {
			await this.onSave();
		} catch (error) {
			if (!this.destroyed) {
				this.state.error = error instanceof Error ? error.message : "Could not save paths.json";
				console.error("Could not save map paths:", error);
			}
		} finally {
			this.state.saving = false;
		}
	}

	destroy() {
		if (this.destroyed) { return; }
		this.destroyed = true;
		this.app.unmount();
		this.element.remove();
	}
}
