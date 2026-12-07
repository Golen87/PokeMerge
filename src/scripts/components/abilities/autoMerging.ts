import type { AutoMergeJob } from "../AutoMergeController";
import type { Grid } from "../Grid";
import type { Item } from "../Item";
import type { AutoMergeEffect } from "../particles/AutoMergeEffect";
import type { AbilityBehavior } from ".";

export interface AutoMergeAbility {
	type: "autoMerge";
	maxTier: number;
	rechargeTime: number;
	mergeTime: number;
	maxJobs?: number;
}

/** Pokemon retry policy and presentation. The controller owns timing and targets. */
export class AutoMergeBehavior implements AbilityBehavior {
	private item: Item;
	private grid: Grid;
	private definition: AutoMergeAbility;
	private jobs = new Map<number, { connection?: AutoMergeEffect }>();
	private awake = true;
	private disposed = false;
	private aura?: AutoMergeEffect;

	constructor(item: Item, grid: Grid, definition: AutoMergeAbility) {
		this.item = item;
		this.grid = grid;
		this.definition = definition;
		grid.on("changed", this.wake, this);
		grid.on("tasksChanged", this.wake, this);
		grid.on("selection", this.wake, this);
		grid.on("holdChanged", this.wake, this);
		grid.autoMerges.on("availability", this.wake, this);
		grid.autoMerges.on("job", this.onJob, this);
		grid.autoMerges.on("interrupted", this.onInterrupted, this);
		grid.autoMerges.on("ended", this.onEnded, this);
	}

	wake() {
		this.awake = true;
	}

	// Called every frame by the Pokemon (Item)
	update() {
		const maxJobs = this.definition.maxJobs ?? 1;
		if (this.disposed || !this.awake || this.jobs.size >= maxJobs) {
			return;
		}
		this.awake = false;

		if (
			!this.grid.canRunAutoMerges ||
			!this.grid.ownsItem(this.item) ||
			!this.item.visible ||
			this.item.blocked ||
			this.item.sightBlocked ||
			this.item.hold ||
			this.item.drag ||
			this.grid.selected == this.item
		) {
			return;
		}

		// Fill available job slots, even while already busy.
		// A failed search sleeps until something relevant changes.
		while (!this.disposed && this.jobs.size < maxJobs) {
			const id = this.grid.autoMerges.request({
				source: this.item,
				maxTier: this.definition.maxTier,
				rechargeTime: this.definition.rechargeTime,
				mergeTime: this.definition.mergeTime,
			});
			if (id === undefined) { break; }
			if (this.disposed) {
				this.grid.autoMerges.cancel(id, "abilityDetached");
				break;
			}
			this.jobs.set(id, {});
			// request() emits the initial snapshot before returning its id.
			const job = this.grid.autoMerges.getJob(id);
			if (job) {
				this.onJob(job);
			}
		}
	}

	destroy() {
		if (this.disposed) { return; }
		this.disposed = true;

		this.grid.off("changed", this.wake, this);
		this.grid.off("tasksChanged", this.wake, this);
		this.grid.off("selection", this.wake, this);
		this.grid.off("holdChanged", this.wake, this);
		this.grid.autoMerges.off("availability", this.wake, this);
		this.grid.autoMerges.off("job", this.onJob, this);
		this.grid.autoMerges.off("interrupted", this.onInterrupted, this);
		this.grid.autoMerges.off("ended", this.onEnded, this);
		for (const [id, effects] of this.jobs) {
			this.grid.autoMerges.cancel(id, "abilityDetached");
			effects.connection?.destroy();
		}
		this.jobs.clear();
		this.aura?.destroy();
		this.aura = undefined;
	}

	private onJob(job: AutoMergeJob) {
		const effects = this.jobs.get(job.id);
		if (
			!effects ||
			(job.phase != "recharging" && job.phase != "merging")
		) {
			return;
		}

		this.updateAura();
		if (job.phase == "merging") {
			effects.connection ??= this.item.scene.particles.createConnection(
				this.grid,
				job.pair.first,
				job.pair.second,
			);
			effects.connection?.update(job.progress);
		}
	}

	private onInterrupted(job: AutoMergeJob) {
		const effects = this.jobs.get(job.id);
		if (!effects) { return; }
		effects.connection?.interrupt();
		effects.connection = undefined;
	}

	private onEnded(job: AutoMergeJob) {
		const effects = this.jobs.get(job.id);
		if (effects) {
			effects.connection?.[job.phase == "completed" ? "complete" : "destroy"]();
			this.jobs.delete(job.id);
			this.updateAura();
		}
		// Released inputs may also wake another Pokemon whose search had failed.
		// Defer requests until update(), outside cancellation and board mutations.
		this.wake();
	}

	private updateAura() {
		if (this.aura?.isDestroyed) {
			this.aura = undefined;
		}
		if (this.jobs.size > 0) {
			this.aura ??= this.item.scene.particles.createAura(this.grid, this.item);
		}
		this.aura?.update(this.jobs.size > 0 ? 1 : 0);
	}
}
