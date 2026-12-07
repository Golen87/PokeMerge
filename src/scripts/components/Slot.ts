export type SlotKey = `${number},${number}`;

/** An immutable integer column and row, independent of Phaser's pixel vectors. */
export class Slot {
	constructor(
		public readonly x: number,
		public readonly y: number,
	) {
		if (!Number.isInteger(x) || !Number.isInteger(y)) {
			throw new RangeError(`Slot coordinates must be integers: (${x},${y})`);
		}
		Object.freeze(this);
	}

	static fromKey(key: SlotKey): Slot {
		const [x, y] = key.split(",");
		return new Slot(Number(x), Number(y));
	}

	toKey(): SlotKey {
		return `${this.x},${this.y}`;
	}

	/** Neighbors may lie outside the board; grid lookups handle its bounds. */
	neighbors4(): Slot[] {
		return [
			new Slot(this.x - 1, this.y),
			new Slot(this.x + 1, this.y),
			new Slot(this.x, this.y - 1),
			new Slot(this.x, this.y + 1),
		];
	}

	neighbors8(): Slot[] {
		return [
			...this.neighbors4(),
			new Slot(this.x - 1, this.y - 1),
			new Slot(this.x + 1, this.y - 1),
			new Slot(this.x - 1, this.y + 1),
			new Slot(this.x + 1, this.y + 1),
		];
	}

	distanceTo(other: Slot): number {
		return Math.hypot(this.x - other.x, this.y - other.y);
	}
}
