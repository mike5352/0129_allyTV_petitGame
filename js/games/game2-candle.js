/**
 * Game 2: 불 끄기 (Blow Out Candle)
 * 
 * - Cake with flickering candle, flame grows over time
 * - Input: Hold button to blow wind
 * - Success: Hold long enough to extinguish flame
 * - Failure: Flame remains when time runs out
 */
class Game2Candle {
    constructor() {
        this.ctx = null;
        this.canvas = null;
        this.container = null;
        this.isActive = false;
        this.success = null;
        this.animationId = null;

        // Game state
        this.flameSize = 1.0; // 0 = extinguished, 1 = full
        this.flameGrowRate = 0.15; // Per second when not blowing
        this.flameShrinkRate = 0.4; // Per second when blowing
        this.isBlowing = false;
        this.gameEnded = false;
        this.lastFrameTime = 0;

        // Animation
        this.flickerOffset = 0;
    }

    init(ctx, canvas, container) {
        this.ctx = ctx;
        this.canvas = canvas;
        this.container = container;
    }

    start() {
        this.isActive = true;
        this.success = null;
        this.flameSize = 1.0;
        this.isBlowing = false;
        this.gameEnded = false;
        this.lastFrameTime = Date.now();
        this.flickerOffset = 0;

        this.animate();
    }

    animate() {
        if (!this.isActive || this.gameEnded) return;

        const now = Date.now();
        const deltaTime = (now - this.lastFrameTime) / 1000;
        this.lastFrameTime = now;

        // Update flame size
        if (this.isBlowing) {
            this.flameSize -= this.flameShrinkRate * deltaTime;
        } else {
            this.flameSize += this.flameGrowRate * deltaTime;
        }

        // Clamp flame size
        this.flameSize = Math.max(0, Math.min(1.5, this.flameSize));

        // Check for success (flame extinguished)
        if (this.flameSize <= 0) {
            this.succeed();
            return;
        }

        // Update flicker
        this.flickerOffset = Math.sin(now / 50) * 5;

        // Clear and draw
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawScene();

        this.animationId = requestAnimationFrame(() => this.animate());
    }

    drawScene() {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;

        // Draw cake
        this.drawCake(centerX, centerY + 50);

        // Draw candle and flame
        this.drawCandle(centerX, centerY - 20);

        // Draw blowing wind if active
        if (this.isBlowing) {
            this.drawWind(centerX - 100, centerY - 40);
        }
    }

    drawCake(x, y) {
        const cakeWidth = 200;
        const cakeHeight = 80;

        // Cake base
        this.ctx.fillStyle = '#F5DEB3';
        this.ctx.beginPath();
        this.ctx.roundRect(x - cakeWidth / 2, y, cakeWidth, cakeHeight, 10);
        this.ctx.fill();

        // Cake frosting stripes
        this.ctx.fillStyle = '#FFB6C1';
        for (let i = 0; i < 3; i++) {
            this.ctx.beginPath();
            this.ctx.roundRect(x - cakeWidth / 2, y + 20 + i * 20, cakeWidth, 8, 4);
            this.ctx.fill();
        }

        // Cake top frosting
        this.ctx.fillStyle = '#FF69B4';
        this.ctx.beginPath();
        this.ctx.ellipse(x, y, cakeWidth / 2, 15, 0, 0, Math.PI * 2);
        this.ctx.fill();

        // Decorations
        for (let i = 0; i < 5; i++) {
            this.ctx.fillStyle = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#95E1D3', '#F38181'][i];
            this.ctx.beginPath();
            this.ctx.arc(x - 80 + i * 40, y - 5, 8, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }

    drawCandle(x, y) {
        // Candle stick
        this.ctx.fillStyle = '#FFF8DC';
        this.ctx.strokeStyle = '#DDD';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.roundRect(x - 8, y - 60, 16, 60, 3);
        this.ctx.fill();
        this.ctx.stroke();

        // Candle wick
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(x, y - 60);
        this.ctx.lineTo(x, y - 70);
        this.ctx.stroke();

        // Flame (if not extinguished)
        if (this.flameSize > 0) {
            this.drawFlame(x, y - 75, this.flameSize);
        } else {
            // Draw smoke
            this.drawSmoke(x, y - 70);
        }
    }

    drawFlame(x, y, size) {
        const baseHeight = 30 * size;
        const baseWidth = 15 * size;

        // Outer flame (orange)
        this.ctx.save();
        this.ctx.translate(x + this.flickerOffset * 0.3, y);

        const gradient = this.ctx.createRadialGradient(0, 0, 0, 0, 0, baseHeight);
        gradient.addColorStop(0, '#FFFF00');
        gradient.addColorStop(0.3, '#FFA500');
        gradient.addColorStop(0.7, '#FF4500');
        gradient.addColorStop(1, 'rgba(255, 69, 0, 0)');

        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.moveTo(0, -baseHeight);
        this.ctx.bezierCurveTo(
            -baseWidth, -baseHeight * 0.6,
            -baseWidth * 0.8, 0,
            0, baseHeight * 0.3
        );
        this.ctx.bezierCurveTo(
            baseWidth * 0.8, 0,
            baseWidth, -baseHeight * 0.6,
            0, -baseHeight
        );
        this.ctx.fill();

        // Inner flame (yellow/white)
        const innerGradient = this.ctx.createRadialGradient(0, 0, 0, 0, 0, baseHeight * 0.5);
        innerGradient.addColorStop(0, '#FFFFFF');
        innerGradient.addColorStop(0.5, '#FFFF99');
        innerGradient.addColorStop(1, 'rgba(255, 200, 0, 0)');

        this.ctx.fillStyle = innerGradient;
        this.ctx.beginPath();
        this.ctx.moveTo(0, -baseHeight * 0.7);
        this.ctx.bezierCurveTo(
            -baseWidth * 0.4, -baseHeight * 0.4,
            -baseWidth * 0.3, 0,
            0, baseHeight * 0.15
        );
        this.ctx.bezierCurveTo(
            baseWidth * 0.3, 0,
            baseWidth * 0.4, -baseHeight * 0.4,
            0, -baseHeight * 0.7
        );
        this.ctx.fill();

        this.ctx.restore();
    }

    drawSmoke(x, y) {
        this.ctx.fillStyle = 'rgba(150, 150, 150, 0.5)';
        for (let i = 0; i < 3; i++) {
            const offset = Math.sin(Date.now() / 200 + i) * 10;
            this.ctx.beginPath();
            this.ctx.arc(x + offset, y - i * 15 - 10, 8 - i * 2, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }

    drawWind(x, y) {
        const time = Date.now() / 100;

        this.ctx.strokeStyle = 'rgba(135, 206, 235, 0.7)';
        this.ctx.lineWidth = 3;
        this.ctx.lineCap = 'round';

        for (let i = 0; i < 4; i++) {
            const yOffset = i * 12 - 18;
            const xOffset = Math.sin(time + i) * 10;

            this.ctx.beginPath();
            this.ctx.moveTo(x + xOffset, y + yOffset);
            this.ctx.bezierCurveTo(
                x + 30 + xOffset, y + yOffset - 5,
                x + 60 + xOffset, y + yOffset + 5,
                x + 90 + xOffset, y + yOffset
            );
            this.ctx.stroke();
        }

        // Draw blowing face
        this.ctx.fillStyle = '#FFE0BD';
        this.ctx.beginPath();
        this.ctx.arc(x - 40, y, 35, 0, Math.PI * 2);
        this.ctx.fill();

        // Eyes (squinting)
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(x - 50, y - 8);
        this.ctx.lineTo(x - 40, y - 5);
        this.ctx.lineTo(x - 30, y - 8);
        this.ctx.moveTo(x - 50, y - 15);
        this.ctx.lineTo(x - 40, y - 18);
        this.ctx.lineTo(x - 30, y - 15);
        this.ctx.stroke();

        // Blowing mouth
        this.ctx.fillStyle = '#CC6666';
        this.ctx.beginPath();
        this.ctx.ellipse(x - 10, y + 5, 8, 12, 0, 0, Math.PI * 2);
        this.ctx.fill();
    }

    onButtonDown() {
        if (!this.isActive || this.gameEnded) return;
        this.isBlowing = true;
        audioManager.playSFX('whoosh');
    }

    onButtonUp(holdDuration) {
        if (!this.isActive || this.gameEnded) return;
        this.isBlowing = false;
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

        audioManager.playSuccess();

        // Final draw with smoke
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawScene();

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
const game2Candle = new Game2Candle();

// Register when game controller is ready
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (typeof gameController !== 'undefined') {
            gameController.registerGame(2, game2Candle);
        }
    }, 100);
});
