/**
 * Game 8: 모자 받쳐! (Catch the Hat!)
 * 
 * - Hat falls zigzag from top
 * - Hand waiting at bottom
 * - Input: Single tap when hat is near hand (approx 2s fall)
 * - Success: Hand moves up to catch hat
 * - Failure: Timing off (hat hits ground or hand too early)
 */
class Game8Hat {
    constructor() {
        this.ctx = null;
        this.canvas = null;
        this.isActive = false;
        this.success = null;
        this.animationId = null;

        this.startTime = 0;
        this.hatY = 0;
        this.hatX = 0;
        this.handY = 0;
        this.fallDuration = 2000;
        this.gameEnded = false;

        if (typeof gameController !== 'undefined') {
            gameController.registerGame(8, this);
        }
    }

    init(ctx, canvas) {
        this.ctx = ctx;
        this.canvas = canvas;
    }

    start() {
        this.isActive = true;
        this.success = null;
        this.gameEnded = false;
        this.startTime = Date.now();
        this.hatY = 0;
        this.handY = this.canvas.height - 50;
        this.animate();
    }

    animate() {
        if (!this.isActive || (this.gameEnded && this.success === null)) return;

        const elapsed = Date.now() - this.startTime;
        const progress = elapsed / this.fallDuration;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Calculate Hat Pos
        const startY = 50;
        const endY = this.canvas.height - 50; // Target catch zone
        this.hatY = startY + (endY - startY) * progress;
        this.hatX = this.canvas.width / 2 + Math.sin(elapsed / 100) * 50; // Zigzag

        // Draw Scene
        this.drawHat(this.hatX, this.hatY);
        this.drawHand();

        // Check miss (hit floor)
        if (this.hatY > endY + 20 && !this.gameEnded) {
            this.fail();
        }

        if (!this.gameEnded) {
            this.animationId = requestAnimationFrame(() => this.animate());
        }
    }

    drawHat(x, y) {
        this.ctx.fillStyle = '#8B4513';
        this.ctx.beginPath();
        this.ctx.fillRect(x - 20, y, 40, 30);
        this.ctx.fillRect(x - 35, y + 25, 70, 5);
    }

    drawHand() {
        const cx = this.canvas.width / 2;
        const cy = this.handY;

        this.ctx.fillStyle = '#FFE0BD';
        this.ctx.beginPath();
        // Simple cupped hand
        this.ctx.arc(cx, cy + 20, 30, Math.PI, 0);
        this.ctx.fill();
        this.ctx.fillRect(cx - 30, cy + 20, 60, 40); // Arm
    }

    onButtonDown() {
        if (!this.isActive || this.gameEnded) return;

        // Check Timing
        const targetY = this.canvas.height - 50;
        const dist = Math.abs(this.hatY - targetY);

        if (dist < 40) {
            this.succeed();
        } else {
            this.fail();
        }
    }

    onButtonUp() { }

    succeed() {
        this.gameEnded = true;
        this.isActive = false;
        this.success = true;

        audioManager.playSFX('catch');

        // Final draw: Hat in hand
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawHand();
        // Draw hat slightly above hand centered
        this.drawHat(this.canvas.width / 2, this.handY - 25);

        setTimeout(() => gameController.endGame(true), 500);
    }

    fail() {
        this.gameEnded = true;
        this.isActive = false;
        this.success = false;

        audioManager.playSFX('thud');

        // Draw Fail state: Hat on floor
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawHand(); // Hand still there
        // Hat on floor
        this.drawHat(this.hatX, this.canvas.height - 10);

        // Dust effect
        this.ctx.fillStyle = 'rgba(200, 200, 200, 0.5)';
        this.ctx.beginPath();
        this.ctx.arc(this.hatX, this.canvas.height - 10, 40, 0, Math.PI * 2);
        this.ctx.fill();

        setTimeout(() => gameController.endGame(false), 500);
    }

    cleanup() {
        this.isActive = false;
        if (this.animationId) cancelAnimationFrame(this.animationId);
    }
}

const game8Hat = new Game8Hat();
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (typeof gameController !== 'undefined') gameController.registerGame(8, game8Hat);
    }, 100);
});
