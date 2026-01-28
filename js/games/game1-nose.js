/**
 * Game 1: 콧물 멈춰! (Stop the Runny Nose)
 * 
 * - Face close-up with runny nose animation (1.5s to reach mouth)
 * - Input: Single tap before nose reaches mouth
 * - Success: Tissue pops up and blocks the drip
 * - Failure: Nose drip enters mouth, face grimaces
 */
class Game1Nose {
    constructor() {
        this.ctx = null;
        this.canvas = null;
        this.container = null;
        this.isActive = false;
        this.success = null;
        this.animationId = null;

        // Game state
        this.snotY = 0;
        this.snotSpeed = 0;
        this.tissueShown = false;
        this.gameEnded = false;
        this.startTime = 0;

        // Timing
        this.snotDuration = 1500; // 1.5 seconds to reach mouth

        // Register with game controller
        if (typeof gameController !== 'undefined') {
            gameController.registerGame(1, this);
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
        this.snotY = 0;
        this.tissueShown = false;
        this.gameEnded = false;
        this.startTime = Date.now();

        // Start animation
        this.animate();
    }

    animate() {
        if (!this.isActive || this.gameEnded) return;

        const elapsed = Date.now() - this.startTime;
        const progress = Math.min(1, elapsed / this.snotDuration);

        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw face
        this.drawFace(progress);

        // Check for auto-fail (snot reached mouth)
        if (progress >= 1 && !this.tissueShown && !this.gameEnded) {
            this.fail();
            return;
        }

        this.animationId = requestAnimationFrame(() => this.animate());
    }

    drawFace(snotProgress) {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        const faceRadius = Math.min(this.canvas.width, this.canvas.height) * 0.35;

        // Face circle
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, faceRadius, 0, Math.PI * 2);
        this.ctx.fillStyle = '#FFE0BD';
        this.ctx.fill();
        this.ctx.strokeStyle = '#E0B090';
        this.ctx.lineWidth = 3;
        this.ctx.stroke();

        // Eyes
        const eyeY = centerY - faceRadius * 0.2;
        const eyeOffset = faceRadius * 0.3;

        // Left eye
        this.ctx.beginPath();
        this.ctx.arc(centerX - eyeOffset, eyeY, faceRadius * 0.1, 0, Math.PI * 2);
        this.ctx.fillStyle = this.gameEnded && !this.success ? '#333' : '#333';
        this.ctx.fill();

        // Right eye
        this.ctx.beginPath();
        this.ctx.arc(centerX + eyeOffset, eyeY, faceRadius * 0.1, 0, Math.PI * 2);
        this.ctx.fill();

        // Nose
        const noseY = centerY + faceRadius * 0.1;
        this.ctx.beginPath();
        this.ctx.moveTo(centerX, centerY - faceRadius * 0.1);
        this.ctx.lineTo(centerX - faceRadius * 0.1, noseY);
        this.ctx.lineTo(centerX + faceRadius * 0.1, noseY);
        this.ctx.closePath();
        this.ctx.fillStyle = '#FFCBA4';
        this.ctx.fill();

        // Mouth
        const mouthY = centerY + faceRadius * 0.45;
        this.ctx.beginPath();
        if (this.gameEnded && !this.success) {
            // Grimacing mouth
            this.ctx.arc(centerX, mouthY, faceRadius * 0.15, 0.2, Math.PI - 0.2);
            this.ctx.strokeStyle = '#333';
            this.ctx.lineWidth = 4;
            this.ctx.stroke();
        } else if (this.success) {
            // Happy mouth
            this.ctx.arc(centerX, mouthY - 10, faceRadius * 0.2, 0.1, Math.PI - 0.1);
            this.ctx.strokeStyle = '#333';
            this.ctx.lineWidth = 4;
            this.ctx.stroke();
        } else {
            // Neutral mouth
            this.ctx.moveTo(centerX - faceRadius * 0.15, mouthY);
            this.ctx.lineTo(centerX + faceRadius * 0.15, mouthY);
            this.ctx.strokeStyle = '#333';
            this.ctx.lineWidth = 3;
            this.ctx.stroke();
        }

        // Snot (if not blocked by tissue)
        if (!this.tissueShown) {
            const snotStartY = noseY;
            const snotEndY = mouthY - 10;
            const snotCurrentY = snotStartY + (snotEndY - snotStartY) * snotProgress;

            // Draw snot drip
            this.ctx.beginPath();
            this.ctx.moveTo(centerX, snotStartY);
            this.ctx.quadraticCurveTo(
                centerX + 5, (snotStartY + snotCurrentY) / 2,
                centerX, snotCurrentY
            );
            this.ctx.lineTo(centerX - 8, snotCurrentY + 10);
            this.ctx.quadraticCurveTo(centerX, snotCurrentY + 15, centerX + 8, snotCurrentY + 10);
            this.ctx.lineTo(centerX, snotCurrentY);
            this.ctx.fillStyle = '#90EE90';
            this.ctx.fill();
            this.ctx.strokeStyle = '#6B8E6B';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
        }

        // Tissue (if shown)
        if (this.tissueShown) {
            const tissueX = centerX + faceRadius * 0.3;
            const tissueY = noseY + 10;

            // Draw tissue
            this.ctx.save();
            this.ctx.translate(tissueX, tissueY);

            // Tissue body
            this.ctx.fillStyle = '#FFFFFF';
            this.ctx.strokeStyle = '#DDD';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.roundRect(-30, -20, 60, 40, 5);
            this.ctx.fill();
            this.ctx.stroke();

            // Tissue folds
            this.ctx.strokeStyle = '#EEE';
            this.ctx.beginPath();
            this.ctx.moveTo(-20, -15);
            this.ctx.lineTo(-15, 15);
            this.ctx.moveTo(0, -18);
            this.ctx.lineTo(5, 18);
            this.ctx.moveTo(20, -15);
            this.ctx.lineTo(15, 15);
            this.ctx.stroke();

            this.ctx.restore();
        }
    }

    onButtonDown() {
        if (!this.isActive || this.gameEnded) return;

        // Player pressed button - show tissue and succeed!
        this.tissueShown = true;
        this.succeed();
    }

    onButtonUp(holdDuration) {
        // Tap game - action happens on button down
    }

    onTimeout() {
        if (!this.gameEnded) {
            this.fail();
        }
    }

    succeed() {
        if (this.gameEnded) return;

        this.gameEnded = true;
        this.success = true;
        this.isActive = false;

        audioManager.playSFX('pop');

        // Final draw
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawFace(0.5);

        // End game after delay
        setTimeout(() => {
            gameController.endGame(true);
        }, 300);
    }

    fail() {
        if (this.gameEnded) return;

        this.gameEnded = true;
        this.success = false;
        this.isActive = false;

        audioManager.playFail();

        // Final draw with grimace
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawFace(1);

        // End game after delay
        setTimeout(() => {
            gameController.endGame(false);
        }, 500);
    }

    cleanup() {
        this.isActive = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
}

// Create instance
const game1Nose = new Game1Nose();

// Register when game controller is ready
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (typeof gameController !== 'undefined') {
            gameController.registerGame(1, game1Nose);
        }
    }, 100);
});
