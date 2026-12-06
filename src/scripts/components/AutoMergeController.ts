import type { Grid } from "./Grid";
import type { Item } from "./Item";
import type { MergePair } from "./MergeSearch";

export interface AutoMergeOptions {
	source?: Item;
	maxTier?: number;
	/** Runtime phase durations in milliseconds. */
	rechargeTime?: number;
	mergeTime?: number;
}

export type AutoMergePhase =
	| "waiting"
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
	pair?: Readonly<MergePair>;
	startTime?: number;
	endTime?: number;
	progress: number;
	reason?: string;
}

/** Read-only runtime snapshot. Jobs and reservations are never serialized.
 * Events: "job" (phase/progress), "interrupted" (released attempt),
 * "ended" (completed/cancelled), and "availability" (boolean). */
export type AutoMergeJob = Readonly<JobState>;

interface ActiveJob extends JobState {
	sourceCategory?: Item["category"];
	sourceTier?: number;
	inputTier?: number;
	inputCategory?: Item["category"];
}

/** Owns one board's pending searches, phase timing, and shared reservations. */
export class AutoMergeController extends Phaser.Events.EventEmitter {
	private grid: Grid;
	private jobs = new Map<number, ActiveJob>();
	private reservations = new Map<Item, number>();
	private nextId = 1;
	private searchPending = false;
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

	isReserved(item: Item, exceptJob?: number): boolean {
		const owner = this.reservations.get(item);
		if (owner !== undefined && owner != exceptJob) {
			return true;
		}
		// Sources can power multiple jobs; only their merge inputs are exclusive.
		if (exceptJob !== undefined && this.jobs.get(exceptJob)?.source == item) {
			return false;
		}
		return [...this.jobs.values()].some(
			(job) => job.id != exceptJob && job.source == item && !!job.pair,
		);
	}

	/** Queues one merge. Interrupted attempts wait for replacement inputs;
	 * explicit cancellation, source removal/change, and board hiding end the job. */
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
		if (source && !this.grid.ownsItem(source)) {
			return;
		}
		const job: ActiveJob = {
			id: this.nextId++,
			source,
			maxTier,
			rechargeTime,
			mergeTime,
			phase: "waiting",
			progress: 0,
			sourceCategory: source?.category,
			sourceTier: source?.tier,
		};
		this.jobs.set(job.id, job);
		this.searchPending = true;
		this.emit("job", this.snapshot(job));
		return job.id;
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
				job.pair &&
				(job.source == item ||
					job.pair.first == item ||
					job.pair.second == item)
			) {
				this.interrupt(job, reason);
			}
		}
		this.searchPending = true;
	}

	removeItem(item: Item) {
		for (const job of [...this.jobs.values()]) {
			if (job.id == this.committing) {
				continue;
			}
			if (job.source == item) {
				this.finish(job, "cancelled", "sourceRemoved");
			} else if (job.pair?.first == item || job.pair?.second == item) {
				this.interrupt(job, "itemRemoved");
			}
		}
		this.searchPending = true;
	}

	/** Refreshes eligibility immediately; replacement searches run next update. */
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
			} else if (job.pair && !this.isValid(job, "reserve")) {
				this.interrupt(job, "invalidated");
			}
		}
		this.searchPending = true;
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

		// Validate every active attempt, including changes outside board events.
		for (const job of [...this.jobs.values()]) {
			if (!this.hasSource(job)) {
				this.finish(job, "cancelled", "sourceChanged");
			} else if (job.pair && !this.isValid(job, "reserve")) {
				this.interrupt(job, "invalidated");
			}
		}
		if (this.searchPending) {
			this.searchPending = false;
			for (const job of [...this.jobs.values()]) {
				if (!this.grid.canRunAutoMerges) {
					this.clear("unavailable");
					return;
				}
				if (
					!this.isCurrent(job) ||
					job.phase != "waiting" ||
					!this.canUseSource(job)
				) {
					continue;
				}
				const pair = this.grid.findAutoMerge(
					job.maxTier,
					{ source: job.source, purpose: "reserve" },
					job.id,
				);
				if (!pair) {
					continue;
				}
				job.pair = Object.freeze({ ...pair });
				job.inputTier = pair.first.tier;
				job.inputCategory = pair.first.category;
				for (const item of [pair.first, pair.second]) {
					this.reservations.set(item, job.id);
				}
				this.beginPhase(job, "recharging", now);
			}
		}
		for (const job of [...this.jobs.values()]) {
			if (!job.pair || !this.isCurrent(job)) {
				continue;
			}
			if (!this.isValid(job, "reserve")) {
				this.interrupt(job, "invalidated");
				continue;
			}
			const duration = job.endTime! - job.startTime!;
			const progress =
				duration > 0
					? Math.min(1, Math.max(0, (now - job.startTime!) / duration))
					: 1;
			if (progress != job.progress) {
				job.progress = progress;
				this.emit("job", this.snapshot(job));
			}
			// Observers may cancel jobs, hide the board, or interact with inputs.
			if (!this.isCurrent(job) || !job.pair || job.progress < 1) {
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
				this.beginPhase(job, "merging", now);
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
			job?.pair?.first == pair.first &&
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
			this.searchPending = false;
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

	private canUseSource(job: ActiveJob): boolean {
		const source = job.source;
		return (
			this.hasSource(job) &&
			(!source ||
				(!source.blocked &&
					!source.sightBlocked &&
					!source.hold &&
					!source.drag &&
					source != this.grid.selected &&
					!this.isReserved(source, job.id)))
		);
	}

	private isValid(job: ActiveJob, purpose: "reserve" | "merge"): boolean {
		return (
			this.canUseSource(job) &&
			!!job.pair &&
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

	private beginPhase(
		job: ActiveJob,
		phase: "recharging" | "merging",
		now: number,
	) {
		if (!this.isCurrent(job) || !job.pair) {
			return;
		}
		job.phase = phase;
		job.startTime = now;
		job.endTime =
			now + (phase == "recharging" ? job.rechargeTime : job.mergeTime);
		job.progress = 0;
		job.reason = undefined;
		this.emit("job", this.snapshot(job));
	}

	private interrupt(job: ActiveJob, reason: string) {
		if (!this.isCurrent(job)) {
			return;
		}
		const attempt = this.snapshot({ ...job, reason });
		this.release(job);
		job.phase = "waiting";
		job.pair = undefined;
		job.startTime = job.endTime = undefined;
		job.progress = 0;
		job.reason = reason;
		this.searchPending = true;
		this.emit("interrupted", attempt);
		if (this.isCurrent(job)) {
			this.emit("job", this.snapshot(job));
		}
	}

	private finish(
		job: ActiveJob,
		phase: "completed" | "cancelled",
		reason?: string,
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
		this.searchPending = true;
		this.emit("ended", this.snapshot(job));
	}

	private release(job: ActiveJob) {
		for (const [item, id] of this.reservations) {
			if (id == job.id) {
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
