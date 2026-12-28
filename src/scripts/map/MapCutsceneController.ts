import type { GameScene } from "@/scripts/scenes/GameScene";
import type { Map } from "@/scripts/map/Map";
import type { TaskCompletionResult, TaskItem } from "@/scripts/tasks/TaskManager";
import { CutsceneOverlay } from "@/scripts/ui/CutsceneOverlay";
import { MAP_CUTSCENE } from "@/scripts/constants";

interface CutsceneState {
	speed: number;
	phase: "rewards" | "movement" | "arrival";
	rewards: TaskItem[];
	rewardFlights: Phaser.Tweens.Tween[];
	sequence?: Phaser.Tweens.TweenChain;
	followedNodeId?: number;
}

export class MapCutsceneController extends Phaser.Events.EventEmitter {
	private scene: GameScene;
	private map: Map;
	private overlay: CutsceneOverlay;
	private currentCutscene?: CutsceneState;
	private disposed = false;

	constructor(scene: GameScene, map: Map) {
		super();
		this.scene = scene;
		this.map = map;
		this.map.on("pathNodeReached", this.onPathNodeReached, this);
		this.map.on("pathRevealComplete", this.onPathRevealComplete, this);

		this.overlay = new CutsceneOverlay(scene);
		this.overlay.on("progress", this.onOverlayProgress, this);
		this.overlay.on("click", this.onOverlayClick, this);
	}

	get isActive() {
		return this.currentCutscene !== undefined;
	}

	begin() {
		if (this.disposed) { return; }
		this.currentCutscene = { speed: 1, phase: "rewards", rewards: [], rewardFlights: [] };
		this.map.cancelPointerGesture();
		this.overlay.setSpeed(1);
		this.map.setCutsceneSpeed(1);
		this.overlay.setShown(true);
	}

	play(result: TaskCompletionResult, rewards: TaskItem[]) {
		const cutscene = this.currentCutscene;
		if (!cutscene) { return; }
		cutscene.rewards = rewards;

		cutscene.followedNodeId = this.scene.task.getMainPathDestination(result.unlockedNodeIds);
		const hasPaths = result.unlockedEdges.length > 0;

		const sequence = this.scene.tweens.chain({
			targets: { progress: 0 },
			tweens: [
				{
					progress: 1,
					delay: MAP_CUTSCENE.start,
					duration: cutscene.rewards.length > 0 ? MAP_CUTSCENE.rewardCollection : 0,
					onStart: () => {
						if (this.currentCutscene !== cutscene) { return; }
						this.map.completeNode(result.completedNodeId);
						this.spawnNodeRing(result.completedNodeId);
						this.spawnRewardFlights(cutscene, result.completedNodeId);
					},
				},
				{
					progress: 2,
					duration: hasPaths ? MAP_CUTSCENE.beforePathReveal : 0,
					onStart: () => {
						if (this.currentCutscene !== cutscene || !hasPaths) { return; }
						cutscene.phase = "movement";
						this.setSpeed(cutscene.speed);
						this.overlay.setBarsShown(true);
					},
				},
				{
					progress: 3,
					duration: 0,
					onStart: () => {
						if (this.currentCutscene !== cutscene) { return; }
						// MapPaths resumes after revealing paths
						sequence.pause();
						this.map.revealPaths(result, cutscene.followedNodeId);
					},
				},
				{
					progress: 4,
					delay: MAP_CUTSCENE.afterPathReveal,
					duration: 0,
				},
			],
			onComplete: () => this.end(cutscene),
		});
		cutscene.sequence = sequence;
		this.setSpeed(cutscene.speed);
	}

	private setSpeed(speed: number) {
		if (!this.currentCutscene || this.currentCutscene.phase === "arrival") {
			return;
		}

		this.currentCutscene.speed = speed;
		this.currentCutscene.sequence?.setTimeScale(speed);
		for (const flight of this.currentCutscene.rewardFlights) {
			flight.setTimeScale(speed);
		}
		this.overlay.setSpeed(speed);
		this.map.setCutsceneSpeed(speed);
	}

	private onPathNodeReached(nodeId: number, primary: boolean) {
		const cutscene = this.currentCutscene;
		if (!cutscene) { return; }
		if (primary) {
			this.spawnNodeRing(nodeId);
		}
		if (nodeId === cutscene.followedNodeId) {
			this.arrive(cutscene);
		}
	}

	private onPathRevealComplete() {
		const cutscene = this.currentCutscene;
		if (!cutscene) { return; }

		// If current path is a dead end, teleport to another task
		if (cutscene.followedNodeId === undefined) {
			const destination = this.scene.task.getMainPathDestination(
				this.scene.task.getCurrentTasks().map((task) => task.id),
			);
			const node = destination === undefined ? undefined : this.scene.task.getTaskNode(destination);
			if (node) {
				cutscene.followedNodeId = node.id;
				this.map.panCameraTo(node.x + 0.5, node.y + 0.5);
			}
		}
		this.arrive(cutscene);
		cutscene.sequence?.resume();
	}

	private onOverlayProgress(progress: number) {
		this.scene.navigationPanel.setCutsceneProgress(progress);
	}

	private onOverlayClick() {
		if (!this.currentCutscene) { return; }
		const newSpeed = Math.min(this.currentCutscene.speed * 1.25, 3.0);
		this.setSpeed(newSpeed);
	}

	private spawnNodeRing(nodeId: number) {
		const position = this.map.getNodeScreenPosition(nodeId);
		if (!position) { return; }

		const size = 30 * this.scene.layout.unit;
		this.scene.particles.spawnRing({
			x: position.x,
			y: position.y,
			getPosition: () => this.map.getNodeScreenPosition(nodeId) ?? position,
			radius: 0.9 * size,
			thickness: 0.04 * size,
			duration: 600,
		});
	}

	private spawnRewardFlights(cutscene: CutsceneState, nodeId: number) {
		const position = this.map.getNodeScreenPosition(nodeId);
		if (!position) {
			this.scene.navigationPanel.clearQueueCollections();
			return;
		}

		for (const { category, tier, amount } of cutscene.rewards) {
			const flights = this.scene.particles.spawnCollectParticles({
				source: { category, tier },
				count: amount ?? 1,
				position,
				getTarget: () => this.scene.navigationPanel.getQueueItemPosition(),
				onArrival: () => this.scene.navigationPanel.collectQueueItem(),
				duration: MAP_CUTSCENE.rewardCollection,
				durationVariation: 0,
				burstDurationVariation: 40,
				burstRadiusVariation: 0.15,
			});
			for (const flight of flights) {
				flight.setTimeScale(cutscene.speed);
			}
			cutscene.rewardFlights.push(...flights);
		}
	}

	private arrive(cutscene: CutsceneState) {
		if (this.currentCutscene !== cutscene || cutscene.phase === "arrival") { return; }
		this.setSpeed(1);
		cutscene.phase = "arrival";
		this.overlay.setBarsShown(false);
	}

	private end(cutscene: CutsceneState) {
		// A delayed completion after reset must not end a newer sequence.
		if (this.currentCutscene !== cutscene) { return; }

		if (cutscene.followedNodeId) {
			this.emit("showTask", cutscene.followedNodeId);
		}

		cutscene.sequence?.stop();
		this.currentCutscene = undefined;
		this.map.clearPathReveals(this.scene.task.getMapVisibility());
		this.overlay.setShown(false);
	}

	clear() {
		this.currentCutscene?.sequence?.stop();
		this.currentCutscene = undefined;
		this.map.clearPathReveals(this.scene.task.getMapVisibility());
		this.overlay.clear();
		this.scene.particles.clearRewardFlights();
		this.scene.navigationPanel.clearQueueCollections();
	}

	onScreenResize(width: number, height: number, barHeight: number) {
		this.overlay.onScreenResize(width, height, barHeight);
	}

	destroy() {
		if (this.disposed) { return; }
		this.disposed = true;
		this.clear();
		this.map.off("pathNodeReached", this.onPathNodeReached, this);
		this.map.off("pathRevealComplete", this.onPathRevealComplete, this);
		this.overlay.destroy();
		super.destroy();
	}
}
