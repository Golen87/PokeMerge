export class OutlinedText extends Phaser.GameObjects.Text {
	override updateText(): this {
		if (this.style.strokeThickness <= 1) {
			return super.updateText();
		}

		const context = this.context;
		const strokeText = context.strokeText;

		// Wide Canvas strokes can reopen holes inside letters. Layer smaller
		// strokes underneath the text fill to keep those overlaps solid.
		context.strokeText = (text, x, y) => {
			const thickness = context.lineWidth;
			for (let width = thickness; width > 0; width -= 1) {
				context.lineWidth = width;
				strokeText.call(context, text, x, y);
			}
			context.lineWidth = thickness;
		};

		try {
			return super.updateText();
		} finally {
			context.strokeText = strokeText;
		}
	}
}
