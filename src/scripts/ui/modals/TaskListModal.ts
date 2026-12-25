import { GameScene } from "@/scripts/scenes/GameScene";
import { Modal } from "@/scripts/ui/modals/Modal";
import { TaskBox } from "@/scripts/ui/elements/TaskBox";
import { Task } from "@/scripts/components/TaskManager";
import type { TaskCheckResult } from "@/scripts/components/TaskManager";

export class TaskListModal extends Modal {
	private taskBoxes: TaskBox[];
	private taskCount: number;

	constructor(scene: GameScene) {
		super(scene);

		this.title.setText("Missions");

		this.taskBoxes = [];
		this.taskCount = 0;
	}

	onScreenResize(bounds: Phaser.Geom.Rectangle, unit: number) {
		this.width = bounds.width - 4 * unit;
		const taskUnit = Math.min(unit, (bounds.height - 4 * unit) / (12 + 22 * this.taskCount));
		this.height = (12 + 22 * this.taskCount) * taskUnit;

		const inner = new Phaser.Geom.Rectangle(
			bounds.centerX - this.width / 2 + 4 * unit,
			bounds.centerY - this.height / 2 + 9 * taskUnit,
			this.width - 8 * unit,
			this.height - 13 * taskUnit
		);

		const separation = 4 * taskUnit;
		const taskWidth = inner.width;
		const taskHeight =
			this.taskCount > 0 ? (inner.height - (this.taskCount - 1) * separation) / this.taskCount : 0;

		this.taskBoxes.forEach((box, i) => {
			if (i >= this.taskCount) { return; }
			box.x = inner.centerX;
			box.y = inner.top + i * taskHeight + i * separation + taskHeight / 2;
			const boxBounds = new Phaser.Geom.Rectangle(
				-taskWidth / 2,
				-taskHeight / 2,
				taskWidth,
				taskHeight
			);
			box.resize(boxBounds, taskUnit);
		});

		super.onScreenResize(bounds, unit);
	}

	update(time: number, delta: number): void {
		super.update(time, delta);

		this.taskBoxes.forEach((taskBox: TaskBox) => {
			taskBox.update(time, delta);
		});
	}

	open() {
		super.open();
	}

	close() {
		super.close();
	}

	updateTasks(tasks: Task[]) {
		this.taskCount = tasks.length;
		while (this.taskBoxes.length < tasks.length) {
			const box = new TaskBox(this.scene, 0, 0, 100, 100);
			box.on("selectTask", taskId => {
				if (this.isOpen && !this.scene.itemDetailsModal.isOpen) {
					this.emit("selectTask", taskId);
				}
			});
			box.on("showDetails", category => {
				if (this.isOpen && !this.scene.itemDetailsModal.isOpen) {
					this.emit("showDetails", category);
				}
			});
			this.taskBoxes.push(box);
			this.add(box);
		}

		this.taskBoxes.forEach((box, index) => {
			box.setVisible(false);

			if (index < tasks.length) {
				box.setVisible(true);
				box.setTask(tasks[index]);
			}
		});
	}

	visualizeTasks(result: TaskCheckResult[]) {
		for (let i = 0; i < Math.min(result.length, this.taskBoxes.length); i++) {
			this.taskBoxes[i].updateTask(result[i].success, result[i].count);
		}
	}
}
