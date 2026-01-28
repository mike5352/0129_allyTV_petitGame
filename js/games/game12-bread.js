/**
 * Game 12: 빵 제일 많아! (Make the most bread!)
 */
class Game12Bread {
    constructor() {
        this.ctx = null;
        this.canvas = null;
        this.isActive = false;
        this.gameEnded = false;
        this.animationId = null;

        this.plates = [];
        this.bounceOffset = 0;
    }

    init(ctx, canvas, container) {
        this.ctx = ctx;
        this.canvas = canvas;
    }

    start() {
        this.isActive = true;
        this.gameEnded = false;
        this.bounceOffset = 0;

        // Counts: 1, 2, 3, 5
        const counts = [1, 2, 3, 5];
        // Shuffle
        for (let i = counts.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [counts[i], counts[j]] = [counts[j], counts[i]];
        }

        const width = this.canvas.width;
        const height = this.canvas.height;

        // 2x2 Grid
        this.plates = counts.map((count, index) => {
            const row = Math.floor(index / 2);
            const col = index % 2;
            return {
                id: index,
                count: count,
                x: width * (0.25 + col * 0.5),
                y: height * (0.3 + row * 0.4),
                radius: 50,
                scale: 1,
                isTarget: count === 5
            };
        });

        this.animate();
    }

    animate() {
        if (!this.isActive) return;

        // Bounce animation
        this.bounceOffset = Math.abs(Math.sin(Date.now() / 150) * 5);

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawScene();
        this.animationId = requestAnimationFrame(() => this.animate());
    }

    drawScene() {
        // Background
        this.ctx.fillStyle = '#FFF3E0'; // Light Orange
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw Plates
        this.plates.forEach(plate => {
            this.drawPlate(plate);
        });

        // Question
        this.ctx.fillStyle = '#5D4037';
        this.ctx.font = 'bold 24px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('빵 5개 어디?', this.canvas.width / 2, 40);
    }

    drawPlate(plate) {
        const x = plate.x;
        const y = plate.y;
        const s = plate.scale;

        this.ctx.save();
        this.ctx.translate(x, y);
        this.ctx.scale(s, s);

        // Plate
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.strokeStyle = '#BDBDBD';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.ellipse(0, 10, 60, 30, 0, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.stroke();

        // Inner rim
        this.ctx.beginPath();
        this.ctx.ellipse(0, 10, 40, 20, 0, 0, Math.PI * 2);
        this.ctx.stroke();

        // Breads
        for (let i = 0; i < plate.count; i++) {
            // Stack breads
            let bx = 0;
            let by = 0;

            // Simple stacking logic
            if (i === 0) { bx = -15; by = 5; }
            else if (i === 1) { bx = 15; by = 5; }
            else if (i === 2) { bx = 0; by = -10; } // On top
            else if (i === 3) { bx = -20; by = -5; }
            else if (i === 4) { bx = 20; by = -5; } // 5th bread

            // Apply bounce to y
            by -= this.bounceOffset;

            this.drawBread(bx, by);
        }

        this.ctx.restore();
    }

    drawBread(x, y) {
        this.ctx.fillStyle = '#D7CCC8'; // Bread color
        this.ctx.fillStyle = '#8D6E63'; // Crust

        this.ctx.beginPath();
        this.ctx.ellipse(x, y, 15, 10, 0, 0, Math.PI * 2);
        this.ctx.fill();

        // Top highlight
        this.ctx.fillStyle = '#A1887F';
        this.ctx.beginPath();
        this.ctx.ellipse(x, y - 2, 12, 8, 0, 0, Math.PI * 2);
        this.ctx.fill();
    }

    checkCollision(x, y) {
        for (const plate of this.plates) {
            // Ellipse collision rough approximation
            const dx = x - plate.x;
            const dy = y - plate.y;
            // 70 is rough radius
            if (dx * dx + dy * dy < 70 * 70) {
                return plate;
            }
        }
        return null;
    }

    onButtonDown(x, y) {
        if (!this.isActive || this.gameEnded) return;

        const plate = this.checkCollision(x, y);
        if (plate) {
            if (plate.isTarget) {
                plate.scale = 1.2;
                // Breads jump up effect can be added here
                this.succeed();
            } else {
                plate.scale = 0.8;
                this.fail();
            }
            audioManager.playSFX('click');
        }
    }

    onButtonUp() { }
    onTimeout() {
        if (!this.gameEnded) this.fail();
    }

    succeed() {
        if (this.gameEnded) return;
        this.gameEnded = true;
        this.isActive = false;

        audioManager.playSFX('ding'); // Reusing ding/success sounds
        audioManager.playSuccess();
        setTimeout(() => gameController.endGame(true), 500);
        this.drawScene();
    }

    fail() {
        if (this.gameEnded) return;
        this.gameEnded = true;
        this.isActive = false;

        audioManager.playFail();
        setTimeout(() => gameController.endGame(false), 500);
        this.drawScene();
    }

    cleanup() {
        this.isActive = false;
        if (this.animationId) cancelAnimationFrame(this.animationId);
    }
}

const game12Bread = new Game12Bread();
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (typeof gameController !== 'undefined') gameController.registerGame(12, game12Bread);
    }, 100);
});
