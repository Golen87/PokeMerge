import type { Grid } from "@/scripts/board/Grid";
import type { Item } from "@/scripts/items/Item";
import type { MergePair } from "@/scripts/board/merging/MergeSearch";

export interface AutoMergeOptions {
	source?: Item;
	maxTier?: number;
	/** Runtime phase durations in milliseconds. */
	rechargeTime?: number;
	mergeTime?: number;
}

export type AutoMergePhase =
	| "recharging"
	| "merging"
	| "completed"
	| "cancelled";

interface JobState {
	id: number;
	source?: Item;
	maxTier: number;
	rechargeTime: number;
	mergeTime: number;
	phase: AutoMergePhase;
	pair: Readonly<MergePair>;
	startTime: number;
	endTime: number;
	progress: number;
	reason?: string;
}

/** Read-only runtime snapshot. Jobs and reservations are never serialized.
 * Events: "job" (phase/progress), "interrupted" (cancelled job, before "ended"),
 * "ended" (completed/cancelled), and "availability" (boolean). */
export type AutoMergeJob = Readonly<JobState>;

interface ActiveJob extends JobState {
	sourceCategory?: Item["category"];
	sourceTier?: number;
	inputTier: number;
	inputCategory: Item["category"];
}

/** Owns one board's active merge attempts, timing, and shared reservations. */
export class AutoMergeController extends Phaser.Events.EventEmitter {
	private grid: Grid;
	private jobs = new Map<number, ActiveJob>();
	private reservations = new Map<Item, number>();
	private nextId = 1;
	private available = false;
	private clearing = false;
	private disposed = false;
	private committing?: number;

	constructor(grid: Grid) {
		super();
		this.grid = grid;
		grid.on("changed", this.refresh, this);
		grid.on("tasksChanged", this.refresh, this);
		grid.on("selection", this.refresh, this);
		grid.on("holdChanged", this.refresh, this);
	}

	get activeJobs(): readonly AutoMergeJob[] {
		return [...this.jobs.values()].map((job) => this.snapshot(job));
	}

	getJob(id: number): AutoMergeJob | undefined {
		const job = this.jobs.get(id);
		return job && this.snapshot(job);
	}

	isReserved(item: Item, exceptJob?: number, source?: Item): boolean {
		const owner = this.reservations.get(item);
		if (owner !== undefined && owner != exceptJob) {
			return true;
		}
		// Sources can power multiple jobs; only their merge inputs are exclusive.
		// A prospective request can share a source before its job has been created.
		if (item == source || (exceptJob !== undefined && this.jobs.get(exceptJob)?.source == item)) {
			return false;
		}
		return [...this.jobs.values()].some(
			(job) => job.id != exceptJob && job.source == item,
		);
	}

	/** Reserves a pair and starts one attempt, or returns undefined without a job.
	 * Charging and merging share the same reservation and cancellation lifetime. */
	request(options: AutoMergeOptions = {}): number | undefined {
		if (this.disposed || this.clearing || !this.grid.canRunAutoMerges) {
			return;
		}
		const maxTier = options.maxTier ?? Infinity;
		const rechargeTime = options.rechargeTime ?? 0;
		const mergeTime = options.mergeTime ?? 1000;
		if (
			Number.isNaN(maxTier) ||
			maxTier < 1 ||
			!Number.isFinite(rechargeTime) ||
			rechargeTime < 0 ||
			!Number.isFinite(mergeTime) ||
			mergeTime < 0
		) {
			return;
		}
		const source = options.source;
		if (source && (!this.grid.ownsItem(source) || this.isSourceInterrupted(source) || this.reservations.has(source))) {
			return;
		}
		const pair = this.grid.findAutoMerge(maxTier, { source, purpose: "reserve" });
		if (!pair || this.disposed || this.clearing || !this.grid.canRunAutoMerges) {
			return;
		}
		const now = performance.now();
		const job: ActiveJob = {
			id: this.nextId,
			source,
			maxTier,
			rechargeTime,
			mergeTime,
			phase: "recharging",
			pair: Object.freeze({ ...pair }),
			startTime: now,
			endTime: now + rechargeTime,
			progress: 0,
			sourceCategory: source?.category,
			sourceTier: source?.tier,
			inputTier: pair.first.tier,
			inputCategory: pair.first.category,
		};
		// Recheck after searching, before exposing a job or claiming either input.
		if (!this.isValid(job, "reserve")) {
			return;
		}
		this.nextId++;
		this.jobs.set(job.id, job);
		for (const item of [pair.first, pair.second]) {
			this.reservations.set(item, job.id);
		}
		this.emit("job", this.snapshot(job));
		return this.isCurrent(job) ? job.id : undefined;
	}

	cancel(id: number, reason: string = "cancelled") {
		const job = this.jobs.get(id);
		if (job && id != this.committing) {
			this.finish(job, "cancelled", reason);
		}
	}

	/** Player actions release all affected reservations synchronously. */
	interruptFor(item: Item, reason: string = "interaction") {
		for (const job of [...this.jobs.values()]) {
			if (
				job.id != this.committing &&
				(job.source == item ||
					job.pair.first == item ||
					job.pair.second == item)
			) {
				this.interrupt(job, reason);
			}
		}
	}

	removeItem(item: Item) {
		for (const job of [...this.jobs.values()]) {
			if (job.id == this.committing) {
				continue;
			}
			if (job.source == item) {
				this.finish(job, "cancelled", "sourceRemoved");
			} else if (job.pair.first == item || job.pair.second == item) {
				this.interrupt(job, "itemRemoved");
			}
		}
	}

	/** Revalidates active attempts without searching for or scheduling new work. */
	refresh() {
		if (this.disposed) {
			return;
		}
		if (!this.grid.canRunAutoMerges) {
			this.clear("unavailable");
			return;
		}
		for (const job of [...this.jobs.values()]) {
			if (job.id == this.committing) {
				continue;
			}
			if (!this.hasSource(job)) {
				this.finish(job, "cancelled", "sourceChanged");
			} else if (!this.isValid(job, "reserve")) {
				this.interrupt(job, "invalidated");
			}
		}
	}

	update(now: number = performance.now()) {
		if (this.disposed) {
			return;
		}
		const available = this.grid.canRunAutoMerges;
		if (!available) {
			this.clear("unavailable");
		}
		if (available != this.available) {
			this.available = available;
			this.emit("availability", available);
		}
		if (!available) {
			return;
		}

		// Also catches changes made outside board events; never requests new work.
		this.refresh();
		for (const job of [...this.jobs.values()]) {
			if (!this.isCurrent(job)) {
				continue;
			}
			if (!this.isValid(job, "reserve")) {
				this.interrupt(job, "invalidated");
				continue;
			}
			const duration = job.endTime - job.startTime;
			const progress =
				duration > 0
					? Math.min(1, Math.max(0, (now - job.startTime) / duration))
					: 1;
			if (progress != job.progress) {
				job.progress = progress;
				this.emit("job", this.snapshot(job));
			}
			// Observers may cancel jobs, hide the board, or interact with inputs.
			if (!this.isCurrent(job) || job.progress < 1) {
				continue;
			}
			if (!this.grid.canRunAutoMerges) {
				this.clear("unavailable");
				return;
			}
			// Reserving travelling items is allowed; phase transitions wait for arrival.
			if (!this.isValid(job, "merge")) {
				continue;
			}
			if (job.phase == "recharging") {
				// Start from this frame, so a delayed frame never skips the merge warning.
				this.beginMerge(job, now);
				continue;
			}
			this.committing = job.id;
			try {
				const merged = this.grid.mergePair(job.pair, {
					mode: "auto",
					jobId: job.id,
				});
				if (merged) {
					this.finish(job, "completed");
				} else {
					this.interrupt(job, "invalidated");
				}
			} finally {
				this.committing = undefined;
			}
		}
	}

	/** Only the controller's synchronous commit may ignore its own reservations. */
	getCommittingJob(id: number, pair: MergePair): AutoMergeJob | undefined {
		const job = this.jobs.get(id);
		if (
			id == this.committing &&
			job?.pair.first == pair.first &&
			job.pair.second == pair.second &&
			this.isValid(job, "merge")
		) {
			return this.snapshot(job);
		}
	}

	clear(reason: string = "reset") {
		if (this.clearing) {
			return;
		}
		this.clearing = true;
		try {
			for (const job of [...this.jobs.values()]) {
				if (job.id != this.committing) {
					this.finish(job, "cancelled", reason);
				}
			}
			if (this.available) {
				this.available = false;
				this.emit("availability", false);
			}
		} finally {
			this.clearing = false;
		}
	}

	destroy() {
		if (this.disposed) {
			return;
		}
		this.disposed = true;
		this.clear("destroyed");
		this.grid.off("changed", this.refresh, this);
		this.grid.off("tasksChanged", this.refresh, this);
		this.grid.off("selection", this.refresh, this);
		this.grid.off("holdChanged", this.refresh, this);
		this.removeAllListeners();
	}

	private hasSource(job: ActiveJob): boolean {
		return (
			!job.source ||
			(this.grid.ownsItem(job.source) &&
				job.source.category == job.sourceCategory &&
				job.source.tier == job.sourceTier)
		);
	}

	private isSourceInterrupted(source?: Item): boolean {
		return !!source && (!source.visible || source.blocked || source.sightBlocked || source.hold ||
			source.drag || source == this.grid.selected);
	}

	private canUseSource(job: ActiveJob): boolean {
		const source = job.source;
		return (
			this.hasSource(job) &&
			!this.isSourceInterrupted(source) &&
			(!source || !this.isReserved(source, job.id, source))
		);
	}

	private isValid(job: ActiveJob, purpose: "reserve" | "merge"): boolean {
		return (
			this.canUseSource(job) &&
			(purpose == "reserve" || !job.source?.spawnBlocked) &&
			job.pair.first.tier == job.inputTier &&
			job.pair.first.category == job.inputCategory &&
			this.grid.canAutoMergePair(
				job.pair,
				job.maxTier,
				{ source: job.source },
				purpose,
				job.id,
			)
		);
	}

	private beginMerge(job: ActiveJob, now: number) {
		if (!this.isCurrent(job)) {
			return;
		}
		job.phase = "merging";
		job.startTime = now;
		job.endTime = now + job.mergeTime;
		job.progress = 0;
		job.reason = undefined;
		this.emit("job", this.snapshot(job));
	}

	private interrupt(job: ActiveJob, reason: string) {
		this.finish(job, "cancelled", reason, true);
	}

	private finish(
		job: ActiveJob,
		phase: "completed" | "cancelled",
		reason?: string,
		interrupted: boolean = false,
	) {
		if (!this.isCurrent(job)) {
			return;
		}
		this.jobs.delete(job.id);
		this.release(job);
		job.phase = phase;
		job.reason = reason;
		if (phase == "completed") {
			job.progress = 1;
		}
		const snapshot = this.snapshot(job);
		if (interrupted) {
			// Observers see a terminal job with all reservations already released.
			// They may fade its visuals without retaining or restarting the job.
			this.emit("interrupted", snapshot);
		}
		this.emit("ended", snapshot);
	}

	private release(job: ActiveJob) {
		for (const item of [job.pair.first, job.pair.second]) {
			if (this.reservations.get(item) == job.id) {
				this.reservations.delete(item);
			}
		}
	}

	private isCurrent(job: ActiveJob): boolean {
		return this.jobs.get(job.id) == job;
	}

	private snapshot(job: JobState): AutoMergeJob {
		const {
			id,
			source,
			maxTier,
			rechargeTime,
			mergeTime,
			phase,
			pair,
			startTime,
			endTime,
			progress,
			reason,
		} = job;
		return Object.freeze({
			id,
			source,
			maxTier,
			rechargeTime,
			mergeTime,
			phase,
			pair,
			startTime,
			endTime,
			progress,
			reason,
		});
	}
}
