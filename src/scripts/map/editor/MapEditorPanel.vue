<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import type { MapEditorPanelState } from "./MapEditorPanel";
import type { NodeProperties } from "../MapPathsData";
import { DEFAULT_TASK_TITLE, type TaskItem } from "../../tasks";
import { taskItemCategories, taskRewardCategories } from "../../tasks/taskItems";
import { DEFAULT_EDITOR_GENERATOR_LEVELS, TASK_GENERATOR_CATEGORIES, getValidGeneratorLevels, getAvailableGeneratorLevelsError, type TaskDifficulty, type AvailableGeneratorLevels } from "../../tasks/generationConfig";
import MapEditorItems from "./MapEditorItems.vue";

const props = defineProps<{
	state: MapEditorPanelState;
	save: () => Promise<void>;
	updateNode: (id: number, properties: NodeProperties) => void;
	generateTask: (id: number, levels: AvailableGeneratorLevels, difficulty: TaskDifficulty) => void;
	undo: () => void;
	setExpanded: (expanded: boolean) => void;
}>();

const element = ref<HTMLDetailsElement | null>(null);
const nodeDetails = ref<HTMLDetailsElement | null>(null);
const status = computed(() => {
	if (props.state.saving) { return "Saving…"; }
	return props.state.error || (props.state.dirty ? "Unsaved changes" : "Up to date");
});

const controls = [
	["Select a node", "Click"],
	["Move a node", "Drag"],
	["Extend from selected node", "Ctrl + click the map"],
	["Toggle requirement", "Shift + click another node"],
	["Toggle primary", "Space / double-click"],
	["Insert before selection", "Ctrl + Space"],
	["Delete selected node", "Delete"],
	["Clear selection", "Escape"],
	["Undo", "Ctrl + Z"],
	["Save to paths.json", "Ctrl + S"],
];

const availableGeneratorLevels = reactive({ ...DEFAULT_EDITOR_GENERATOR_LEVELS });
const taskGenerators = TASK_GENERATOR_CATEGORIES.map(category => ({
	category,
	label: category[0].toUpperCase() + category.slice(1),
	levels: getValidGeneratorLevels(category),
}));
const difficulties: { value: TaskDifficulty; label: string }[] = [
	{ value: "easy", label: "Easy" },
	{ value: "medium", label: "Medium" },
	{ value: "hard", label: "Hard" },
];
const generatorLevelsError = computed(() => getAvailableGeneratorLevelsError(availableGeneratorLevels));
const canGenerate = computed(() => props.state.selectedNode?.primary === true && !props.state.saving && !generatorLevelsError.value);
const generatorHint = computed(() => {
	if (!props.state.selectedNode?.primary) {
		return "Select a primary node to generate a task.";
	}
	if (generatorLevelsError.value) { return generatorLevelsError.value; }
	return "Reroll requirements on selected node.";
});

function onKeyDown(event: KeyboardEvent) {
	if (!props.state.expanded) { return; }
	if ((event.ctrlKey || event.metaKey) && event.code === "KeyS") {
		event.preventDefault();
		// Commit a pending field edit before saving.
		if (document.activeElement instanceof HTMLInputElement ||
			document.activeElement instanceof HTMLSelectElement) {
			document.activeElement.blur();
		}
		if (!event.repeat) { void props.save(); }
	} else if ((event.ctrlKey || event.metaKey) && event.code === "KeyZ" && !event.shiftKey &&
		!(event.target instanceof HTMLElement && event.target.closest("input, textarea, [contenteditable]"))) {
		event.preventDefault();
		if (!event.repeat) { props.undo(); }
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

function onTextChange(field: "title" | "location", event: Event) {
	const selected = props.state.selectedNode;
	if (selected) {
		const value = (event.target as HTMLInputElement).value;
		props.updateNode(selected.id, { [field]: value });
	}
}

function onItemsChange(field: "items" | "reward", items: TaskItem[]) {
	const selected = props.state.selectedNode;
	if (selected) {
		props.updateNode(selected.id, { [field]: items });
	}
}

function onGenerateTask(difficulty: TaskDifficulty) {
	const selected = props.state.selectedNode;
	if (selected && canGenerate.value) {
		props.generateTask(selected.id, { ...availableGeneratorLevels }, difficulty);
	}
}

function updateNodeDetails() {
	if (!props.state.selectedNode) { return; }
	if (nodeDetails.value) { nodeDetails.value.open = true; }
	if (element.value) { element.value.open = true; }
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
					<p id="map-editor-save-status" class="description" :class="{ error: state.error && !state.saving }"
						role="status" aria-live="polite" aria-atomic="true">{{ status }}</p>
				</div>
				<button type="button" :disabled="state.saving" aria-labelledby="map-editor-save-title"
					aria-describedby="map-editor-save-status" @click="save">Save</button>
			</div>
			<hr>
			<details>
				<summary>Task generator</summary>
				<div class="properties generator-settings">
					<p id="map-editor-generator-status" class="description"
						:class="{ error: state.selectedNode?.primary && generatorLevelsError }" role="status" aria-live="polite">
						{{ generatorHint }}
					</p>
					<div class="generator-actions">
						<button v-for="difficulty in difficulties" :key="difficulty.value" type="button"
							:disabled="!canGenerate" aria-describedby="map-editor-generator-status"
							@click="onGenerateTask(difficulty.value)">{{
								difficulty.label }}</button>
					</div>
					<hr />
					<div v-for="generator in taskGenerators" :key="generator.category" class="row">
						<label :for="`map-editor-generator-${generator.category}`" class="title">{{ generator.label }}</label>
						<select :id="`map-editor-generator-${generator.category}`"
							v-model.number="availableGeneratorLevels[generator.category]">
							<option :value="0">None</option>
							<option v-for="level in generator.levels" :key="level" :value="level">{{ level }}</option>
						</select>
					</div>
				</div>
			</details>
			<hr>
			<details ref="nodeDetails" open>
				<summary>PathNode <span v-if="state.selectedNode">#{{ state.selectedNode.id }}</span></summary>
				<div v-if="state.selectedNode" class="properties">
					<div class="row">
						<label for="map-editor-primary" class="title">Primary</label>
						<input id="map-editor-primary" type="checkbox" :checked="state.selectedNode.primary === true"
							@change="onPrimaryChange">
					</div>
					<template v-if="state.selectedNode.primary">
						<div class="row">
							<label for="map-editor-title" class="title">Title</label>
							<input id="map-editor-title" type="text" :value="state.selectedNode.title ?? ''"
								:placeholder="DEFAULT_TASK_TITLE" @change="onTextChange('title', $event)">
						</div>
						<div class="row">
							<label for="map-editor-location" class="title">Location</label>
							<input id="map-editor-location" type="text" :value="state.selectedNode.location ?? ''"
								:placeholder="state.defaultLocation" @change="onTextChange('location', $event)">
						</div>
						<MapEditorItems label="Required items" :items="state.selectedNode.items ?? []"
							:categories="taskItemCategories" @change="onItemsChange('items', $event)" />
						<MapEditorItems label="Reward items" :items="state.selectedNode.reward ?? []"
							:categories="taskRewardCategories" @change="onItemsChange('reward', $event)" />
					</template>
				</div>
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
	font: 14px / 1.4 'Lato', sans-serif;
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
	gap: 8px;
}

.properties {
	display: grid;
	gap: 6px;
	margin-top: 6px;
	padding: 10px;
	border: 1px solid var(--border-color);
	border-radius: 4px;
	background: #00000077;
}

.properties .row {
	grid-template-columns: 68px minmax(0, 1fr);
}

.generator-settings .row {
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: 6px;
}

.generator-settings .title {
	grid-column: span 2;
}

.generator-actions {
	display: flex;
	gap: 6px;
}

.generator-actions button {
	flex: 1;
}

.generator-actions button:disabled {
	cursor: default;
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

.description.error {
	color: red;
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

input[type="text"],
select {
	box-sizing: border-box;
	width: 100%;
	min-width: 0;
	min-height: 32px;
	padding: 6px;
	border: 1px solid rgba(255, 255, 255, 0.3);
	border-radius: 6px;
	background: rgba(255, 255, 255, 0.1);
	color: inherit;
	font: inherit;
}

select {
	background: #292929;
}

input[type="text"]::placeholder {
	color: rgba(255, 255, 255, 0.5);
}

input[type="checkbox"] {
	justify-self: end;
	margin: 0;
	width: 18px;
	height: 18px;
	accent-color: #fff;
	cursor: pointer;
}

:is(button, input, select, summary):focus-visible {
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
