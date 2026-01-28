/**
 * Game 5: 코인 받기! (Catch Coin)
 */
class Game5Coin {
    constructor() {
        this.ctx = null;
        this.canvas = null;
        this.isActive = false;
        this.gameEnded = false;
        this.animationId = null;

        this.coinY = 0;
        this.coinX = 0;
        this.handX = 0;
        this.handDirection = 1;
        this.handSpeed = 3;
        this.handStopped = false;
        this.coinFallSpeed = 2.5;
        this.startTime = 0;
    }

    init(ctx, canvas, container) {
        this.ctx = ctx;
        this.canvas = canvas;
    }

    start() {
        this.isActive = true;
        this.gameEnded = false;
        this.coinY = 50;
        this.coinX = this.canvas.width / 2;
        this.handX = this.canvas.width / 2;
        this.handDirection = 1;
        this.handStopped = false;
        this.startTime = Date.now();
        this.animate();
    }

    animate() {
        if (!this.isActive || this.gameEnded) return;

        // Move hand left-right
        if (!this.handStopped) {
            this.handX += this.handSpeed * this.handDirection;
            if (this.handX > this.canvas.width - 80) this.handDirection = -1;
            if (this.handX < 80) this.handDirection = 1;
        }

        // Move coin down
        this.coinY += this.coinFallSpeed;

        // Check if coin reached bottom
        const handY = this.canvas.height - 100;
        if (this.coinY >= handY) {
            this.checkResult();
            return;
        }

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawScene();
        this.animationId = requestAnimationFrame(() => this.animate());
    }

    drawScene() {
        // Background
        this.ctx.fillStyle = '#87CEEB';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Ground
        this.ctx.fillStyle = '#8B4513';
        this.ctx.fillRect(0, this.canvas.height - 40, this.canvas.width, 40);

        // Draw coin
        this.drawCoin(this.coinX, this.coinY);

        // Draw hand
        this.drawHand(this.handX, this.canvas.height - 100);
    }

    drawCoin(x, y) {
        // Outer circle
        this.ctx.fillStyle = '#FFD700';
        this.ctx.beginPath();
        this.ctx.arc(x, y, 25, 0, Math.PI * 2);
        this.ctx.fill();

        // Inner circle
        this.ctx.strokeStyle = '#DAA520';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.arc(x, y, 18, 0, Math.PI * 2);
        this.ctx.stroke();

        // Dollar sign
        this.ctx.fillStyle = '#DAA520';
        this.ctx.font = 'bold 24px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText('$', x, y);

        // Shine
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        this.ctx.beginPath();
        this.ctx.arc(x - 8, y - 8, 8, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawHand(x, y) {
        // Palm
        this.ctx.fillStyle = '#FFE0BD';
        this.ctx.beginPath();
        this.ctx.arc(x, y + 20, 35, 0, Math.PI * 2);
        this.ctx.fill();

        // Fingers
        for (let i = 0; i < 5; i++) {
            const angle = -0.4 + i * 0.2;
            const fx = x + Math.sin(angle) * 30;
            const fy = y - 20 + Math.cos(angle) * 10;

            this.ctx.beginPath();
            this.ctx.roundRect(fx - 8, fy, 16, 35, 8);
            this.ctx.fill();
        }

        // Wrist
        this.ctx.beginPath();
        this.ctx.roundRect(x - 25, y + 40, 50, 30, 5);
        this.ctx.fill();

        // Highlight if stopped
        if (this.handStopped) {
            this.ctx.strokeStyle = '#4ECDC4';
            this.ctx.lineWidth = 4;
            this.ctx.beginPath();
            this.ctx.arc(x, y + 10, 45, 0, Math.PI * 2);
            this.ctx.stroke();
        }
    }

    checkResult() {
        const distance = Math.abs(this.coinX - this.handX);
        if (distance < 40) {
            this.succeed();
        } else {
            this.fail();
        }
    }

    onButtonDown() {
        if (!this.isActive || this.gameEnded) return;
        this.handStopped = true;
        audioManager.playSFX('click');
    }

    onButtonUp() { }

    onTimeout() {
        if (!this.gameEnded) this.fail();
    }

    succeed() {
        if (this.gameEnded) return;
        this.gameEnded = true;
        this.isActive = false;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawScene();
        this.drawCoin(this.handX, this.canvas.height - 100);

        audioManager.playSFX('ding');
        audioManager.playSuccess();
        setTimeout(() => gameController.endGame(true), 500);
    }

    fail() {
        if (this.gameEnded) return;
        this.gameEnded = true;
        this.isActive = false;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawScene();
        this.drawCoin(this.coinX, this.canvas.height - 50);

        audioManager.playFail();
        setTimeout(() => gameController.endGame(false), 500);
    }

    cleanup() {
        this.isActive = false;
        if (this.animationId) cancelAnimationFrame(this.animationId);
    }
}

const game5Coin = new Game5Coin();
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (typeof gameController !== 'undefined') gameController.registerGame(5, game5Coin);
    }, 100);
});
