<script setup lang="ts">
import { itemData, type ItemCategory } from "../../items";
import type { TaskItem } from "../../tasks";

const props = defineProps<{
	label: string;
	items: TaskItem[];
	categories: ItemCategory[];
}>();
const emit = defineEmits<{ change: [items: TaskItem[]] }>();

function addItem() {
	emit("change", [...props.items, { category: props.categories[0], tier: 1 }]);
}

function removeItem() {
	emit("change", props.items.slice(0, -1));
}

function updateItem(index: number, event: Event, field: "category" | "tier" | "amount") {
	const input = event.target as HTMLInputElement | HTMLSelectElement;
	const item = { ...props.items[index] };
	if (field === "category") {
		const category = input.value as ItemCategory;
		if (!props.categories.includes(category)) { return; }
		item.category = category;
		item.tier = Math.min(item.tier, itemData[category].length);
	} else {
		const value = input.value === "" ? 1 : Number(input.value);
		const max = field === "tier" ? itemData[item.category].length : Number.MAX_SAFE_INTEGER;
		if (!Number.isSafeInteger(value) || value < 1 || value > max) {
			input.reportValidity();
			input.value = String(item[field] ?? 1);
			return;
		}
		item[field] = value;
		input.value = String(value);
	}
	emit("change", props.items.map((current, itemIndex) => itemIndex === index ? item : current));
}
</script>

<template>
	<fieldset>
		<legend>{{ label }} ({{ items.length }})</legend>
		<div v-for="(item, index) in items" :key="index" class="item-row">
			<select :value="item.category" :aria-label="`${label} category ${index + 1}`"
				@change="updateItem(index, $event, 'category')">
				<option v-for="category in categories" :key="category" :value="category">{{ category }}</option>
			</select>
			<input type="number" min="1" :max="itemData[item.category].length" step="1" :value="item.tier ?? 1"
				:aria-label="`${label} tier ${index + 1}`" @change="updateItem(index, $event, 'tier')">
			<input type="number" min="1" :max="Number.MAX_SAFE_INTEGER" step="1" :value="item.amount ?? 1"
				:aria-label="`${label} amount ${index + 1}`" @change="updateItem(index, $event, 'amount')">
		</div>
		<div class="actions">
			<button v-if="items.length" type="button" :aria-label="`Remove last item from ${label.toLowerCase()}`"
				@click="removeItem">− Remove</button>
			<button type="button" :aria-label="`Add item to ${label.toLowerCase()}`" @click="addItem">+ Add</button>
		</div>
	</fieldset>
</template>

<style scoped>
fieldset {
	min-width: 0;
	margin: 6px 0 0;
	padding: 0;
	border: 0;
}

legend {
	margin-bottom: 6px;
	padding: 0;
	font-weight: 600;
}

.item-row {
	display: grid;
	grid-template-columns: repeat(4, minmax(0, 1fr));
	gap: 6px;
	margin-bottom: 6px;
}

.item-row select {
	grid-column: span 2;
}

.actions {
	display: flex;
	gap: 6px;
}

input,
select,
button {
	box-sizing: border-box;
	width: 100%;
	min-width: 0;
	min-height: 32px;
	padding: 6px;
	border: 1px solid rgba(255, 255, 255, 0.3);
	border-radius: 6px;
	background: #292929;
	color: #fff;
	font: inherit;
}

input::placeholder {
	color: rgba(255, 255, 255, 0.5);
}

button {
	flex: 1;
	cursor: pointer;
}

button:hover {
	background: #404040;
}

:is(input, select, button):focus-visible {
	outline: 2px solid #fff;
	outline-offset: -2px;
}
</style>
