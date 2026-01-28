/**
 * Game 4: 개 입 다물어 (Close Dog's Mouth)
 */
class Game4Dog {
    constructor() {
        this.ctx = null;
        this.canvas = null;
        this.isActive = false;
        this.mouthClosed = false;
        this.isHolding = false;
        this.shoebitten = false;
        this.gameEnded = false;
        this.animationId = null;
    }

    init(ctx, canvas, container) {
        this.ctx = ctx;
        this.canvas = canvas;
    }

    start() {
        this.isActive = true;
        this.mouthClosed = false;
        this.isHolding = false;
        this.shoebitten = false;
        this.gameEnded = false;
        this.animate();
    }

    animate() {
        if (!this.isActive || this.gameEnded) return;
        this.mouthClosed = this.isHolding;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawScene();
        this.animationId = requestAnimationFrame(() => this.animate());
    }

    drawScene() {
        const cx = this.canvas.width / 2, cy = this.canvas.height / 2;

        // Floor
        this.ctx.fillStyle = '#DEB887';
        this.ctx.fillRect(0, cy + 80, this.canvas.width, this.canvas.height);

        // Wall
        this.ctx.fillStyle = '#F5F5DC';
        this.ctx.fillRect(0, 0, this.canvas.width, cy + 80);

        // Shoe
        this.ctx.fillStyle = this.shoebitten ? '#8B4513' : '#A0522D';
        this.ctx.beginPath();
        this.ctx.roundRect(cx + 60, cy + 40, 70, 40, 10);
        this.ctx.fill();

        // Dog body
        this.ctx.fillStyle = '#D2691E';
        this.ctx.beginPath();
        this.ctx.ellipse(cx - 40, cy + 30, 50, 35, 0, 0, Math.PI * 2);
        this.ctx.fill();

        // Dog head
        this.ctx.beginPath();
        this.ctx.ellipse(cx + 20, cy, 40, 35, 0.2, 0, Math.PI * 2);
        this.ctx.fill();

        // Snout
        this.ctx.fillStyle = '#E8B87D';
        this.ctx.beginPath();
        this.ctx.ellipse(cx + 50, cy + 10, 25, 20, 0, 0, Math.PI * 2);
        this.ctx.fill();

        // Eye
        this.ctx.fillStyle = '#333';
        this.ctx.beginPath();
        this.ctx.arc(cx + 25, cy - 10, 8, 0, Math.PI * 2);
        this.ctx.fill();

        // Mouth
        if (this.mouthClosed) {
            this.ctx.strokeStyle = '#333';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.moveTo(cx + 35, cy + 20);
            this.ctx.lineTo(cx + 70, cy + 15);
            this.ctx.stroke();
        } else {
            this.ctx.fillStyle = '#8B0000';
            this.ctx.beginPath();
            this.ctx.ellipse(cx + 50, cy + 25, 18, 12, 0, 0, Math.PI);
            this.ctx.fill();

            // Tongue
            this.ctx.fillStyle = '#FF6B6B';
            this.ctx.beginPath();
            this.ctx.ellipse(cx + 50, cy + 35, 10, 15, 0, 0, Math.PI);
            this.ctx.fill();
        }

        // Hand if holding
        if (this.isHolding && !this.shoebitten) {
            this.ctx.fillStyle = '#FFE0BD';
            this.ctx.beginPath();
            this.ctx.roundRect(cx - 80, cy - 10, 80, 30, 10);
            this.ctx.fill();
            this.ctx.beginPath();
            this.ctx.arc(cx + 5, cy + 10, 20, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }

    onButtonDown() {
        if (!this.isActive || this.gameEnded) return;
        this.isHolding = true;
    }

    onButtonUp() {
        if (!this.isActive || this.gameEnded) return;
        this.isHolding = false;
        this.fail();
    }

    onTimeout() {
        if (!this.gameEnded) {
            if (this.isHolding) this.succeed();
            else this.fail();
        }
    }

    succeed() {
        if (this.gameEnded) return;
        this.gameEnded = true;
        this.isActive = false;
        audioManager.playSuccess();
        setTimeout(() => gameController.endGame(true), 500);
    }

    fail() {
        if (this.gameEnded) return;
        this.gameEnded = true;
        this.isActive = false;
        this.shoebitten = true;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawScene();
        audioManager.playFail();
        setTimeout(() => gameController.endGame(false), 500);
    }

    cleanup() {
        this.isActive = false;
        if (this.animationId) cancelAnimationFrame(this.animationId);
    }
}

const game4Dog = new Game4Dog();
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (typeof gameController !== 'undefined') gameController.registerGame(4, game4Dog);
    }, 100);
});
