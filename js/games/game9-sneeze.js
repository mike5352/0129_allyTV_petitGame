/**
 * Game 9: 재채기 참아! (Hold the Sneeze!)
 * 
 * - Face close-up, shaking red nose
 * - Speech bubble "Ah... Ah..." grows
 * - Input: Hold A to stifle (Hand covers nose)
 * - Success: Hold until 3s timer matches (or event end)
 * - Failure: Release button early -> "Choo!"
 */
class Game9Sneeze {
    constructor() {
        this.ctx = null;
        this.canvas = null;
        this.isActive = false;
        this.success = null;
        this.animationId = null;

        this.startTime = 0;
        this.duration = 3000;
        this.isHolding = false;
        this.gameEnded = false;

        if (typeof gameController !== 'undefined') {
            gameController.registerGame(9, this);
        }
    }

    init(ctx, canvas) {
        this.ctx = ctx;
        this.canvas = canvas;
    }

    start() {
        this.isActive = true;
        this.success = null;
        this.isHolding = false;
        this.gameEnded = false;
        this.startTime = Date.now();
        this.animate();
    }

    animate() {
        if (!this.isActive || this.gameEnded) return;

        const elapsed = Date.now() - this.startTime;
        const progress = Math.min(1, elapsed / this.duration);

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Shake effect
        const shake = this.isHolding ? 2 : (progress * 5 * Math.sin(Date.now() / 20));

        this.drawFace(shake, progress);

        // Draw Bubble
        if (!this.isHolding) {
            this.drawBubble(progress);
        }

        // Check Success
        if (progress >= 1 && !this.gameEnded) {
            if (this.isHolding) {
                this.succeed();
            } else {
                this.fail();
            }
            return;
        }

        requestAnimationFrame(() => this.animate());
    }

    drawFace(shakeX, progress) {
        const cx = this.canvas.width / 2 + shakeX;
        const cy = this.canvas.height / 2;
        const r = 100;

        // Face
        this.ctx.fillStyle = '#FFE0BD';
        this.ctx.beginPath();
        this.ctx.arc(cx, cy, r, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.stroke();

        // Eyes (Squinting if holding or late progress)
        const eyeY = cy - 20;
        this.ctx.beginPath();
        if (progress > 0.5 || this.isHolding) {
            this.ctx.moveTo(cx - 30, eyeY);
            this.ctx.lineTo(cx - 10, eyeY);
            this.ctx.moveTo(cx + 10, eyeY);
            this.ctx.lineTo(cx + 30, eyeY);
            this.ctx.stroke();
        } else {
            this.ctx.arc(cx - 20, eyeY, 5, 0, Math.PI * 2);
            this.ctx.arc(cx + 20, eyeY, 5, 0, Math.PI * 2);
            this.ctx.fillStyle = '#000';
            this.ctx.fill();
        }

        // Nose
        const noseRedness = Math.min(255, 100 + progress * 155);
        this.ctx.fillStyle = `rgb(255, ${255 - progress * 100}, ${255 - progress * 100})`; // Getting redder
        this.ctx.beginPath();
        this.ctx.arc(cx, cy + 20, 15 + progress * 5, 0, Math.PI * 2);
        this.ctx.fill();

        // Hand covering nose
        if (this.isHolding) {
            this.ctx.fillStyle = '#FFE0BD';
            this.ctx.strokeStyle = '#E0B090';
            this.ctx.beginPath();
            this.ctx.roundRect(cx - 30, cy + 10, 60, 50, 10);
            this.ctx.fill();
            this.ctx.stroke();
        }
    }

    drawBubble(progress) {
        const cx = this.canvas.width / 2 + 60;
        const cy = this.canvas.height / 2 - 60;
        const size = 30 + progress * 30;

        this.ctx.fillStyle = '#FFF';
        this.ctx.strokeStyle = '#000';
        this.ctx.beginPath();
        this.ctx.ellipse(cx, cy, size, size * 0.7, 0, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.stroke();

        this.ctx.fillStyle = '#000';
        this.ctx.font = '20px Arial';
        this.ctx.fillText("에...", cx - 15, cy + 5);
    }

    onButtonDown() {
        if (!this.isActive || this.gameEnded) return;
        this.isHolding = true;
    }

    onButtonUp() {
        if (this.gameEnded) return;
        this.isHolding = false;
        // If release before time done -> fail immediately
        this.fail();
    }

    succeed() {
        this.gameEnded = true;
        this.success = true;
        this.isActive = false;

        audioManager.playSFX('sigh'); // "Relief"

        // Draw Relief Face
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        const cx = this.canvas.width / 2;
        const cy = this.canvas.height / 2;
        this.ctx.fillStyle = '#FFE0BD';
        this.ctx.beginPath();
        this.ctx.arc(cx, cy, 100, 0, Math.PI * 2);
        this.ctx.fill();
        // Happy eyes
        this.ctx.beginPath();
        this.ctx.arc(cx - 20, cy - 20, 10, 0, Math.PI, true);
        this.ctx.stroke();
        this.ctx.beginPath();
        this.ctx.arc(cx + 20, cy - 20, 10, 0, Math.PI, true);
        this.ctx.stroke();
        // Mouth
        this.ctx.beginPath();
        this.ctx.arc(cx, cy + 30, 10, 0, Math.PI * 2);
        this.ctx.stroke();

        setTimeout(() => gameController.endGame(true), 500);
    }

    fail() {
        this.gameEnded = true;
        this.success = false;
        this.isActive = false;

        audioManager.playSFX('sneeze');

        // Draw Sneeze
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        // Messy lines
        this.ctx.strokeStyle = '#000';
        for (let i = 0; i < 10; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(this.canvas.width / 2, this.canvas.height / 2);
            const angle = Math.random() * Math.PI * 2;
            const dist = 50 + Math.random() * 100;
            this.ctx.lineTo(this.canvas.width / 2 + Math.cos(angle) * dist, this.canvas.height / 2 + Math.sin(angle) * dist);
            this.ctx.stroke();
        }

        setTimeout(() => gameController.endGame(false), 500);
    }

    cleanup() {
        this.isActive = false;
        if (this.animationId) cancelAnimationFrame(this.animationId);
    }
}

const game9Sneeze = new Game9Sneeze();
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (typeof gameController !== 'undefined') gameController.registerGame(9, game9Sneeze);
    }, 100);
});
