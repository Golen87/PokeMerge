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
}

/** Abra's retry policy and presentation. The controller owns timing and targets. */
export class AutoMergeBehavior implements AbilityBehavior {
	private item: Item;
	private grid: Grid;
	private definition: AutoMergeAbility;
	private jobId?: number;
	private awake = true;
	private disposed = false;
	private aura?: AutoMergeEffect;
	private connection?: AutoMergeEffect;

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
		if (this.disposed || !this.awake || this.jobId !== undefined) {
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

		// One attempt per wake. A failed search sleeps until something relevant changes.
		this.jobId = this.grid.autoMerges.request({
			source: this.item,
			maxTier: this.definition.maxTier,
			rechargeTime: this.definition.rechargeTime,
			mergeTime: this.definition.mergeTime,
		});
		if (this.jobId !== undefined) {
			// request() emits the initial snapshot before returning its id.
			const job = this.grid.autoMerges.getJob(this.jobId);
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
		if (this.jobId !== undefined) {
			this.grid.autoMerges.cancel(this.jobId, "abilityDetached");
			this.jobId = undefined;
		}
		this.finishEffects("destroy");
	}

	private onJob(job: AutoMergeJob) {
		if (
			job.id != this.jobId ||
			(job.phase != "recharging" && job.phase != "merging")
		) {
			return;
		}

		this.aura ??= this.item.scene.particles.createAura(this.grid, this.item);
		this.aura?.update(job.progress, job.phase);
		if (job.phase == "merging") {
			this.connection ??= this.item.scene.particles.createConnection(
				this.grid,
				job.pair.first,
				job.pair.second,
			);
			this.connection?.update(job.progress, job.phase);
		}
	}

	private onInterrupted(job: AutoMergeJob) {
		if (job.id == this.jobId) {
			this.finishEffects("interrupt");
		}
	}

	private onEnded(job: AutoMergeJob) {
		if (job.id == this.jobId) {
			this.jobId = undefined;
			this.finishEffects(job.phase == "completed" ? "complete" : "destroy");
		}
		// Released inputs may also wake another Pokemon whose search had failed.
		// Defer requests until update(), outside cancellation and board mutations.
		this.wake();
	}

	private finishEffects(outcome: "complete" | "interrupt" | "destroy") {
		this.aura?.[outcome]();
		this.connection?.[outcome]();
		this.aura = undefined;
		this.connection = undefined;
	}
}
