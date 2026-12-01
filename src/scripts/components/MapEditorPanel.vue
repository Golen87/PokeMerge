<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import type { MapEditorPanelState } from "./MapEditorPanel";
import type { NodeProperties } from "./MapPaths";

const props = defineProps<{
	state: MapEditorPanelState;
	save: () => Promise<void>;
	updateNode: (id: number, properties: NodeProperties) => void;
	setExpanded: (expanded: boolean) => void;
}>();

const element = ref<HTMLDetailsElement | null>(null);
const nodeDetails = ref<HTMLDetailsElement | null>(null);
const taskIdInput = ref<HTMLInputElement | null>(null);
const status = computed(() => {
	if (props.state.saving) { return "Saving…"; }
	return props.state.error || (props.state.dirty ? "Unsaved changes" : "Up to date");
});

const controls = [
	["Select a node", "Click"],
	["Move a node", "Drag"],
	["Extend from selected node", "Ctrl + click the map"],
	["Toggle primary/control", "Space / double-click"],
	["Insert before selection", "Ctrl + Space"],
	["Delete selected node", "Delete"],
	["Clear selection", "Escape"],
	["Undo", "Ctrl + Z"],
	["Save to paths.json", "Ctrl + S"],
];

function onKeyDown(event: KeyboardEvent) {
	if (!props.state.expanded) { return; }
	if ((event.ctrlKey || event.metaKey) && event.code === "KeyS") {
		event.preventDefault();
		// Commit a pending task ID edit before saving from the text field.
		if (document.activeElement instanceof HTMLInputElement) { document.activeElement.blur(); }
		if (!event.repeat) { void props.save(); }
	}
}

function onToggle(event: Event) {
	if (event.target !== event.currentTarget) { return; }
	props.setExpanded((event.currentTarget as HTMLDetailsElement).open);
}

function onPrimaryChange(event: Event) {
	const selected = props.state.selectedNode;
	if (selected) {
		props.updateNode(selected.id, { primary: (event.target as HTMLInputElement).checked });
	}
}

function onTaskIdChange(event: Event) {
	const selected = props.state.selectedNode;
	if (selected) {
		props.updateNode(selected.id, { taskId: (event.target as HTMLInputElement).value });
	}
}

function updateNodeDetails() {
	if (!props.state.selectedNode) { return; }
	if (nodeDetails.value) { nodeDetails.value.open = true; }
	if (element.value) { element.value.open = true; }
	// taskIdInput.value?.focus();
}

watch(() => props.state.selectedNode?.id, updateNodeDetails, { flush: "post" });

function onOutsidePointerDown(event: PointerEvent) {
	const panel = element.value;
	const focused = document.activeElement;
	if (panel && !panel.contains(event.target as Node) && focused instanceof HTMLElement &&
		panel.contains(focused)) {
		focused.blur();
	}
}

onMounted(() => {
	updateNodeDetails();
	window.addEventListener("pointerdown", onOutsidePointerDown);
});
onBeforeUnmount(() => window.removeEventListener("pointerdown", onOutsidePointerDown));
</script>

<template>
	<details ref="element" class="panel" :hidden="!state.visible" @pointerdown.stop @mousedown.stop @touchstart.stop
		@wheel.stop @click.stop @keyup.stop @keydown.stop="onKeyDown" @toggle="onToggle" :open="state.expanded">
		<summary>Map editor</summary>
		<div class="content">
			<div class="row">
				<div class="row-text">
					<div id="map-editor-save-title" class="title">Save to paths.json</div>
					<p id="map-editor-save-status" class="description" role="status" aria-live="polite"
						aria-atomic="true">{{ status }}</p>
				</div>
				<button type="button" :disabled="state.saving" aria-labelledby="map-editor-save-title"
					aria-describedby="map-editor-save-status" @click="save">Save</button>
			</div>
			<hr>
			<details ref="node-details" open>
				<summary>PathNode <span v-if="state.selectedNode">#{{ state.selectedNode.id }}</span></summary>
				<template v-if="state.selectedNode">
					<div class="row">
						<div class="row-text">
							<label for="map-editor-primary" class="title">Primary</label>
							<p id="map-editor-primary-description" class="description">
								Visible stop on the path.
							</p>
						</div>
						<input id="map-editor-primary" type="checkbox" :checked="state.selectedNode.primary !== false"
							aria-describedby="map-editor-primary-description" @change="onPrimaryChange">
					</div>
					<div class="row">
						<div class="row-text">
							<label for="map-editor-task-id" class="title">Task ID</label>
							<p id="map-editor-task-description" class="description">
								Optional task for this node.
							</p>
						</div>
						<input ref="taskIdInput" id="map-editor-task-id" type="text" list="map-editor-task-ids"
							:value="state.selectedNode.taskId ?? ''" placeholder="None"
							aria-describedby="map-editor-task-description" @change="onTaskIdChange">
					</div>
					<datalist id="map-editor-task-ids">
						<option v-for="taskId in state.taskIds" :key="taskId" :value="taskId" />
					</datalist>
				</template>
				<p v-else>Select a node to edit its properties.</p>
			</details>
			<hr>
			<details>
				<summary>How to use</summary>
				<table aria-label="Map editor controls">
					<thead>
						<tr>
							<th scope="col">Action</th>
							<th scope="col">Control</th>
						</tr>
					</thead>
					<tbody>
						<tr v-for="[action, control] in controls" :key="action">
							<td>{{ action }}</td>
							<td>{{ control }}</td>
						</tr>
					</tbody>
				</table>
			</details>
		</div>
	</details>
</template>

<style scoped>
.panel {
	--border-color: rgba(255, 255, 255, 0.2);
	position: fixed;
	top: 12px;
	left: 12px;
	z-index: 1000;
	box-sizing: border-box;
	width: 300px;
	max-width: calc(100vw - 24px);
	max-height: calc(100dvh - 24px);
	overflow: auto;
	border-radius: 6px;
	background: rgba(0, 0, 0, 0.8);
	color: #fff;
	font: 14px / 1.4 LatoRegular, sans-serif;
	scrollbar-width: thin;
}

summary {
	cursor: pointer;
	user-select: none;
}

.panel>summary {
	padding: 12px 14px;
	font-size: 16px;
	font-weight: bold;
}

.content {
	display: grid;
	gap: 12px;
	padding: 0 14px 14px;
}

.content summary {
	padding: 4px 0;
	font-weight: 600;
}

.row {
	display: grid;
	grid-template-columns: minmax(0, 1fr) auto;
	align-items: center;
	gap: 12px;
	padding: 12px;
	border: 1px solid var(--border-color);
	border-radius: 4px;
	background: #00000077;
}

.content details>.row {
	margin-top: 8px;
}

hr {
	margin: 0;
	border: 0;
	border-top: 1px solid var(--border-color);
}

.row-text {
	min-width: 0;
}

.title {
	display: block;
	font-weight: 600;
}

.description {
	margin: 4px 0 0;
	color: rgba(255, 255, 255, 0.65);
}

button {
	min-width: 64px;
	min-height: 36px;
	padding: 8px 12px;
	border: 1px solid rgba(255, 255, 255, 0.3);
	border-radius: 6px;
	background: rgba(255, 255, 255, 0.2);
	color: inherit;
	font: inherit;
	cursor: pointer;
}

button:hover:not(:disabled) {
	background: rgba(255, 255, 255, 0.25);
}

button:disabled {
	opacity: 0.6;
	cursor: wait;
}

input[type="text"] {
	box-sizing: border-box;
	width: 108px;
	min-width: 0;
	padding: 8px;
	border: 1px solid rgba(255, 255, 255, 0.3);
	border-radius: 6px;
	background: rgba(255, 255, 255, 0.1);
	color: inherit;
	font: inherit;
}

input[type="text"]::placeholder {
	color: rgba(255, 255, 255, 0.5);
}

input[type="checkbox"] {
	width: 18px;
	height: 18px;
	accent-color: #fff;
	cursor: pointer;
}

:is(button, input, summary):focus-visible {
	outline: 2px solid #fff;
	outline-offset: -2px;
}

p {
	margin: 8px 0 12px;
	font-size: 12px;
	overflow-wrap: anywhere;
}

table {
	width: 100%;
	margin-top: 8px;
	border-collapse: collapse;
	font-size: 12px;
	text-align: left;
}

:is(th, td) {
	padding: 6px 4px;
	border-bottom: 1px solid var(--border-color);
	vertical-align: top;
}
</style>
