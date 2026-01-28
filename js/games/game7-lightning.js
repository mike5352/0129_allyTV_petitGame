/**
 * Game 7: 번개 피하기 (Dodge Lightning)
 * 
 * - Character carrying logic
 * - Lightning strikes at 2.5s
 * - Warning flash every 0.5s
 * - Input: Hold A to crouch
 * - Success: Hold until strike (lightning passes over)
 * - Failure: Not holding when lightning strikes
 */
class Game7Lightning {
    constructor() {
        this.ctx = null;
        this.canvas = null;
        this.container = null;
        this.isActive = false;
        this.success = null;
        this.animationId = null;

        this.startTime = 0;
        this.strikeTime = 2500; // 2.5s
        this.flashInterval = 500;

        this.isCrouching = false;
        this.gameEnded = false;

        if (typeof gameController !== 'undefined') {
            gameController.registerGame(7, this);
        }
    }

    init(ctx, canvas, container) {
        this.ctx = ctx;
        this.canvas = canvas;
        this.container = container;
    }

    start() {
        this.isActive = true;
        this.success = null;
        this.isCrouching = false;
        this.gameEnded = false;
        this.startTime = Date.now();
        this.animate();
    }

    animate() {
        if (!this.isActive || (this.gameEnded && this.success === null)) return;

        const currentTime = Date.now();
        const elapsed = currentTime - this.startTime;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Flash logic
        const showFlash = (Math.floor(elapsed / this.flashInterval) % 2 === 0) && (elapsed < this.strikeTime - 200);

        if (showFlash) {
            // Draw small lightning icon or background flash
            this.ctx.fillStyle = 'rgba(255, 255, 0, 0.2)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }

        // Darken screen if crouching
        if (this.isCrouching) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }

        // Draw Character
        this.drawCharacter(this.isCrouching, false);

        // Draw Cloud
        this.drawCloud();

        // Check Strike
        if (elapsed >= this.strikeTime && !this.gameEnded) {
            this.handleStrike();
            return; // handleStrike triggers end sequence
        }

        if (!this.gameEnded) {
            this.animationId = requestAnimationFrame(() => this.animate());
        }
    }

    drawCharacter(crouching, burned) {
        const cx = this.canvas.width / 2;
        const cy = this.canvas.height * 0.8;
        const height = crouching ? 40 : 80;

        // Stick figure
        this.ctx.strokeStyle = burned ? '#000' : '#333';
        this.ctx.lineWidth = 4;

        // Head
        this.ctx.beginPath();
        const headY = cy - height;
        this.ctx.arc(cx, headY, 15, 0, Math.PI * 2);
        if (burned) this.ctx.fillStyle = '#000';
        else this.ctx.fillStyle = '#FFE0BD';
        this.ctx.fill();
        this.ctx.stroke();

        // Body
        this.ctx.beginPath();
        this.ctx.moveTo(cx, headY + 15);
        this.ctx.lineTo(cx, cy);
        this.ctx.stroke();

        // Arms
        this.ctx.beginPath();
        if (crouching) {
            // Arms over head
            this.ctx.moveTo(cx, headY + 25);
            this.ctx.lineTo(cx - 20, headY + 5);
            this.ctx.moveTo(cx, headY + 25);
            this.ctx.lineTo(cx + 20, headY + 5);
        } else {
            this.ctx.moveTo(cx, headY + 25);
            this.ctx.lineTo(cx - 20, headY + 45);
            this.ctx.moveTo(cx, headY + 25);
            this.ctx.lineTo(cx + 20, headY + 45);
        }
        this.ctx.stroke();
    }

    drawCloud() {
        const cx = this.canvas.width / 2;
        const cy = this.canvas.height * 0.2;

        this.ctx.fillStyle = '#555';
        this.ctx.beginPath();
        this.ctx.arc(cx, cy, 30, 0, Math.PI * 2);
        this.ctx.arc(cx - 25, cy + 10, 25, 0, Math.PI * 2);
        this.ctx.arc(cx + 25, cy + 10, 25, 0, Math.PI * 2);
        this.ctx.fill();
    }

    handleStrike() {
        this.gameEnded = true;
        this.isActive = false;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawCloud();

        // Draw Lightning Bolt
        this.ctx.strokeStyle = '#FFD700';
        this.ctx.lineWidth = 10;
        this.ctx.beginPath();
        this.ctx.moveTo(this.canvas.width / 2, this.canvas.height * 0.2 + 30);
        this.ctx.lineTo(this.canvas.width / 2 - 20, this.canvas.height * 0.5);
        this.ctx.lineTo(this.canvas.width / 2 + 20, this.canvas.height * 0.5);
        this.ctx.lineTo(this.canvas.width / 2, this.canvas.height * 0.9);
        this.ctx.stroke();

        if (this.isCrouching) {
            // Success
            this.success = true;
            this.drawCharacter(true, false);
            audioManager.playSFX('thunder_close');
            setTimeout(() => gameController.endGame(true), 1000);
        } else {
            // Fail
            this.success = false;
            this.drawCharacter(false, true); // burned
            audioManager.playSFX('thunder_strike');
            setTimeout(() => gameController.endGame(false), 1000);
        }
    }

    onButtonDown() {
        if (!this.isActive || this.gameEnded) return;
        this.isCrouching = true;
    }

    onButtonUp() {
        if (this.gameEnded) return;
        this.isCrouching = false;
    }

    onTimeout() {
        // Handled in animate loop
    }

    cleanup() {
        this.isActive = false;
        if (this.animationId) cancelAnimationFrame(this.animationId);
    }
}

const game7Lightning = new Game7Lightning();
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (typeof gameController !== 'undefined') gameController.registerGame(7, game7Lightning);
    }, 100);
});
