/**
 * Game 14: 사과만큼 눌러! (Tap as many as apples!)
 */
class Game14Apple {
    constructor() {
        this.ctx = null;
        this.canvas = null;
        this.isActive = false;
        this.gameEnded = false;
        this.animationId = null;

        this.apples = [];
        this.totalApples = 0;
        this.pickedCount = 0;
        this.treeShake = 0;
    }

    init(ctx, canvas, container) {
        this.ctx = ctx;
        this.canvas = canvas;
    }

    start() {
        this.isActive = true;
        this.gameEnded = false;
        this.pickedCount = 0;
        this.treeShake = 0;

        // Random apples 2~5
        this.totalApples = Math.floor(Math.random() * 4) + 2;

        // Generate positions within tree crown area
        // Tree Center: width/2, height/2 - 50. Radius ~100
        this.apples = [];
        const treeCX = this.canvas.width / 2;
        const treeCY = this.canvas.height / 2 - 50;

        for (let i = 0; i < this.totalApples; i++) {
            // Random pos in circle
            const angle = Math.random() * Math.PI * 2;
            const dist = Math.random() * 70; // within 70px
            this.apples.push({
                x: treeCX + Math.cos(angle) * dist,
                y: treeCY + Math.sin(angle) * dist,
                visible: true,
                scale: 0 // For pop-in animation
            });
        }

        this.animate();
    }

    animate() {
        if (!this.isActive) return;

        // Tree shake decay
        if (Math.abs(this.treeShake) > 0.1) this.treeShake *= 0.9;
        else this.treeShake = 0;

        // Apple pop-in
        this.apples.forEach(apple => {
            if (apple.scale < 1) apple.scale += 0.1;
            if (apple.scale > 1) apple.scale = 1;
        });

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawScene();
        this.animationId = requestAnimationFrame(() => this.animate());
    }

    drawScene() {
        // Background
        this.ctx.fillStyle = '#E8F5E9'; // Light Green
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Tree Trunk
        const cx = this.canvas.width / 2;
        const trunkW = 40;
        this.ctx.fillStyle = '#795548';
        this.ctx.fillRect(cx - trunkW / 2 + this.treeShake, this.canvas.height - 150, trunkW, 150);

        // Tree Top (Green cloud)
        this.ctx.fillStyle = '#4CAF50';
        this.ctx.beginPath();
        this.ctx.arc(cx + this.treeShake, this.canvas.height / 2 - 50, 100, 0, Math.PI * 2);
        this.ctx.fill();

        // Blobs for detail
        this.ctx.fillStyle = '#388E3C';
        this.ctx.beginPath();
        this.ctx.arc(cx - 50 + this.treeShake, this.canvas.height / 2 - 20, 40, 0, Math.PI * 2);
        this.ctx.arc(cx + 60 + this.treeShake, this.canvas.height / 2 - 60, 35, 0, Math.PI * 2);
        this.ctx.fill();

        // Appeals
        this.apples.forEach(apple => {
            if (apple.visible) {
                this.drawApple(apple.x + this.treeShake, apple.y, apple.scale);
            }
        });

        // Current Count / Target (Hidden? Explicit?)
        // Prompt says "Success: Tap count matches apple count".
        // Let's show apples.

        // Text
        this.ctx.fillStyle = '#333';
        this.ctx.font = 'bold 24px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('사과 다 따!', this.canvas.width / 2, 40);
    }

    drawApple(x, y, s) {
        this.ctx.save();
        this.ctx.translate(x, y);
        this.ctx.scale(s, s);

        this.ctx.fillStyle = '#F44336'; // Red
        this.ctx.beginPath();
        this.ctx.arc(0, 0, 12, 0, Math.PI * 2);
        this.ctx.fill();

        // Stem
        this.ctx.strokeStyle = '#5D4037';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(0, -10);
        this.ctx.lineTo(0, -16);
        this.ctx.stroke();

        this.ctx.restore();
    }

    onButtonDown(x, y) {
        if (!this.isActive || this.gameEnded) return;

        // Any tap removes one apple
        // Find first visible apple
        const apple = this.apples.find(a => a.visible);

        if (apple) {
            // Remove apple
            apple.visible = false;
            this.pickedCount++;
            this.treeShake = 5;
            audioManager.playSFX('click'); // Tok

            // Check success
            if (this.pickedCount === this.totalApples) {
                this.succeed();
            }
        } else {
            // Tapped when no apples -> Fail (Too many taps)
            this.treeShake = 10;
            this.fail();
        }
    }

    onButtonUp() { }
    onTimeout() {
        if (!this.gameEnded) this.fail(); // Timeout before clearing all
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

const game14Apple = new Game14Apple();
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (typeof gameController !== 'undefined') gameController.registerGame(14, game14Apple);
    }, 100);
});
