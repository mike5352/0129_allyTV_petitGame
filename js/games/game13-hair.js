/**
 * Game 13: 머리 더 길어! (Whose hair is longer?)
 */
class Game13Hair {
    constructor() {
        this.ctx = null;
        this.canvas = null;
        this.isActive = false;
        this.gameEnded = false;
        this.animationId = null;

        this.princesses = [];
        this.hairSway = 0;
    }

    init(ctx, canvas, container) {
        this.ctx = ctx;
        this.canvas = canvas;
    }

    start() {
        this.isActive = true;
        this.gameEnded = false;
        this.hairSway = 0;

        // 2 Princesses: Short (Mid), Long (Bottom)
        // 0: Short, 1: Long
        const types = [0, 1];
        // Shuffle
        if (Math.random() > 0.5) types.reverse();

        const width = this.canvas.width;
        const spacing = width / 2;

        this.princesses = types.map((type, index) => ({
            id: index,
            type: type, // 0: Short, 1: Long
            x: spacing * index + spacing / 2,
            y: 100, // Tower window height
            scale: 1,
            isTarget: type === 1
        }));

        this.animate();
    }

    animate() {
        if (!this.isActive) return;

        // Sway animation
        this.hairSway = Math.sin(Date.now() / 300) * 10;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawScene();
        this.animationId = requestAnimationFrame(() => this.animate());
    }

    drawScene() {
        // Background
        this.ctx.fillStyle = '#E1F5FE'; // Light Blue
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Ground
        this.ctx.fillStyle = '#4CAF50';
        this.ctx.fillRect(0, this.canvas.height - 30, this.canvas.width, 30);

        this.princesses.forEach(princess => {
            this.drawTowerAndPrincess(princess);
        });

        // Question
        this.ctx.fillStyle = '#333';
        this.ctx.font = 'bold 24px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('긴 머리 누구?', this.canvas.width / 2, 40);
    }

    drawTowerAndPrincess(p) {
        const x = p.x;
        const towerW = 80;

        this.ctx.save();
        this.ctx.translate(x, 0); // Base x
        this.ctx.scale(p.scale, p.scale);

        // Draw Tower
        this.ctx.fillStyle = '#90A4AE'; // Tower Grey
        this.ctx.fillRect(-towerW / 2, 100, towerW, this.canvas.height - 100);

        // Window
        this.ctx.fillStyle = '#212121'; // Dark
        this.ctx.beginPath();
        this.ctx.arc(0, 100, 30, 0, Math.PI, true); // Top arch
        this.ctx.lineTo(-30, 140);
        this.ctx.lineTo(30, 140);
        this.ctx.fill();

        // Princess Head
        this.ctx.fillStyle = '#FFCCBC'; // Skin
        this.ctx.beginPath();
        this.ctx.arc(0, 110, 15, 0, Math.PI * 2);
        this.ctx.fill();

        // Crown
        this.ctx.fillStyle = '#FFD700';
        this.ctx.beginPath();
        this.ctx.moveTo(-15, 100);
        this.ctx.lineTo(-7, 90);
        this.ctx.lineTo(0, 100);
        this.ctx.lineTo(7, 90);
        this.ctx.lineTo(15, 100);
        this.ctx.closePath();
        this.ctx.fill();

        // Hair
        this.ctx.fillStyle = '#FFD54F'; // Blonde
        this.ctx.lineWidth = 12; // Thick hair
        this.ctx.lineCap = 'round';

        const hairLength = (p.type === 0) ? 100 : (this.canvas.height - 150);

        this.ctx.beginPath();
        this.ctx.moveTo(0, 110);

        // Bezier curve for hair sway
        const endX = this.hairSway;
        const endY = 110 + hairLength;
        const cp1X = -this.hairSway * 2;
        const cp1Y = 110 + hairLength / 3;
        const cp2X = this.hairSway * 2;
        const cp2Y = 110 + hairLength * 2 / 3;

        this.ctx.bezierCurveTo(cp1X, cp1Y, cp2X, cp2Y, endX, endY);
        this.ctx.stroke();

        this.ctx.restore();
    }

    checkCollision(x, y) {
        for (const p of this.princesses) {
            // Touch area: Tower width + some margin
            const halfW = 60;
            if (x > p.x - halfW && x < p.x + halfW) {
                return p;
            }
        }
        return null;
    }

    onButtonDown(x, y) {
        if (!this.isActive || this.gameEnded) return;

        const princess = this.checkCollision(x, y);
        if (princess) {
            if (princess.isTarget) {
                princess.scale = 1.1;
                this.succeed();
            } else {
                princess.scale = 0.9; // Shrink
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

        audioManager.playSFX('ding');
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

const game13Hair = new Game13Hair();
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (typeof gameController !== 'undefined') gameController.registerGame(13, game13Hair);
    }, 100);
});
