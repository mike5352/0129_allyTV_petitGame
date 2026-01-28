/**
 * Game 10: 문 닫아! (Close the Door!)
 * 
 * - Automatic door opening
 * - Fly entering
 * - Input: Tap A to close immediately
 * - Success: Door closes before fly enters
 * - Failure: Fly enters
 */
class Game10Door {
    constructor() {
        this.ctx = null;
        this.canvas = null;
        this.isActive = false;
        this.success = null;
        this.animationId = null;

        this.startTime = 0;
        this.doorOpen = 0; // 0 (closed) to 1 (open)
        this.flyX = 0;
        this.gameEnded = false;
        this.flyEntered = false;

        // Constants
        this.flySpeed = 2;

        if (typeof gameController !== 'undefined') {
            gameController.registerGame(10, this);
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
        this.flyEntered = false;
        this.doorOpen = 0;
        this.startTime = Date.now();
        this.flyX = this.canvas.width + 50; // Start off screen right
        this.animate();
    }

    animate() {
        if (!this.isActive || (this.gameEnded && this.success === null)) return;

        const elapsed = Date.now() - this.startTime;

        // Door logic: Opens for first 0.5s, stays open
        if (elapsed < 500) {
            this.doorOpen = elapsed / 500;
        } else {
            this.doorOpen = 1;
        }

        // Fly logic: Moves left towards center
        if (!this.gameEnded) {
            this.flyX -= this.flySpeed;
        }

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw Door
        this.drawDoor(this.doorOpen);

        // Draw Fly
        // Only visible if door is open wide enough or fly is in front?
        // Let's assume fly is buzzing in through the gap
        this.drawFly(this.flyX, this.canvas.height / 2);

        // Check fail
        const doorGap = this.canvas.width * 0.4 * this.doorOpen; // Half-width of gap
        const center = this.canvas.width / 2;
        if (this.flyX < center && this.doorOpen > 0.5 && !this.gameEnded) {
            // Fly passed threshold
            this.flyEntered = true;
            this.fail();
        }

        if (!this.gameEnded) {
            this.animationId = requestAnimationFrame(() => this.animate());
        }
    }

    drawDoor(openAmount) {
        const w = this.canvas.width;
        const h = this.canvas.height;
        const doorW = w / 2;
        const gap = doorW * 0.8 * openAmount; // Max gap

        this.ctx.fillStyle = '#CCC';
        // Left Door
        this.ctx.fillRect(0 - gap, 0, doorW, h);
        this.ctx.strokeRect(0 - gap, 0, doorW, h);

        // Right Door
        this.ctx.fillRect(doorW + gap, 0, doorW, h);
        this.ctx.strokeRect(doorW + gap, 0, doorW, h);
    }

    drawFly(x, y) {
        this.ctx.save();
        this.ctx.translate(x, y + Math.sin(Date.now() / 50) * 10);
        this.ctx.fillStyle = '#000';
        this.ctx.beginPath();
        this.ctx.arc(0, 0, 5, 0, Math.PI * 2);
        this.ctx.fill();
        // Wings
        this.ctx.fillStyle = 'rgba(200, 200, 255, 0.5)';
        this.ctx.beginPath();
        this.ctx.ellipse(0, -5, 5, 8, Math.PI / 4, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();
    }

    onButtonDown() {
        if (!this.isActive || this.gameEnded) return;

        // Close door immediately
        this.succeed();
    }

    onButtonUp() { }

    succeed() {
        this.gameEnded = true;
        this.success = true;
        this.isActive = false;

        audioManager.playSFX('bang'); // Door slam

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawDoor(0); // Closed

        // Fly squashed or bounced? "Slam" sound implies shut out.
        // Draw fly on glass? Or just fly away. Text said "Fly bounces off".

        // Helper: Draw Fly bouncing off
        this.drawFly(this.canvas.width / 2 + 20, this.canvas.height / 2);
        // Star impact
        this.ctx.strokeStyle = 'red';
        this.ctx.beginPath();
        this.ctx.moveTo(this.canvas.width / 2, this.canvas.height / 2 - 10);
        this.ctx.lineTo(this.canvas.width / 2, this.canvas.height / 2 + 10);
        this.ctx.stroke();

        setTimeout(() => gameController.endGame(true), 500);
    }

    fail() {
        this.gameEnded = true;
        this.success = false;
        this.isActive = false;

        audioManager.playSFX('buzz');

        // Draw fly big in center
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawDoor(1);
        this.drawFly(this.canvas.width / 2, this.canvas.height / 2);

        setTimeout(() => gameController.endGame(false), 500);
    }

    cleanup() {
        this.isActive = false;
        if (this.animationId) cancelAnimationFrame(this.animationId);
    }
}

const game10Door = new Game10Door();
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (typeof gameController !== 'undefined') gameController.registerGame(10, game10Door);
    }, 100);
});
