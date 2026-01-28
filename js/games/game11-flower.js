/**
 * Game 11: 꽃 두 송이 어디? (Where are the 2 flowers?)
 */
class Game11Flower {
    constructor() {
        this.ctx = null;
        this.canvas = null;
        this.isActive = false;
        this.gameEnded = false;
        this.animationId = null;

        this.pots = [];
        this.correctCount = 2; // Target: 2 flowers
        this.wiggleOffset = 0;
    }

    init(ctx, canvas, container) {
        this.ctx = ctx;
        this.canvas = canvas;
    }

    start() {
        this.isActive = true;
        this.gameEnded = false;
        this.wiggleOffset = 0;

        // Create 3 pots with 1, 2, 3 flowers
        const counts = [1, 2, 3];
        // Shuffle
        for (let i = counts.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [counts[i], counts[j]] = [counts[j], counts[i]];
        }

        const width = this.canvas.width;
        const spacing = width / 3;

        this.pots = counts.map((count, index) => ({
            id: index,
            count: count,
            x: spacing * index + spacing / 2,
            y: this.canvas.height - 100,
            width: 80,
            height: 80,
            scale: 1,
            isTarget: count === 2 // Target is 2 flowers
        }));

        this.animate();
    }

    animate() {
        if (!this.isActive) return;

        // Wiggle animation
        this.wiggleOffset = Math.sin(Date.now() / 200) * 3;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawScene();
        this.animationId = requestAnimationFrame(() => this.animate());
    }

    drawScene() {
        // Background
        this.ctx.fillStyle = '#E0F7FA'; // Light Cyan
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Ground
        this.ctx.fillStyle = '#8D6E63'; // Brown
        this.ctx.fillRect(0, this.canvas.height - 40, this.canvas.width, 40);

        // Draw Pots
        this.pots.forEach(pot => {
            this.drawPot(pot);
        });

        // Question
        this.ctx.fillStyle = '#333';
        this.ctx.font = 'bold 24px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('꽃 2송이?', this.canvas.width / 2, 50);
    }

    drawPot(pot) {
        const x = pot.x;
        const y = pot.y;
        const s = pot.scale;

        this.ctx.save();
        this.ctx.translate(x, y);
        this.ctx.scale(s, s);

        // Pot body
        this.ctx.fillStyle = '#FF7043'; // Deep Orange
        this.ctx.beginPath();
        this.ctx.moveTo(-30, 0);
        this.ctx.lineTo(30, 0);
        this.ctx.lineTo(25, 60);
        this.ctx.lineTo(-25, 60);
        this.ctx.closePath();
        this.ctx.fill();

        // Rim
        this.ctx.fillStyle = '#F4511E';
        this.ctx.roundRect(-35, -10, 70, 15, 5);
        this.ctx.fill();

        // Flowers
        for (let i = 0; i < pot.count; i++) {
            // Distribute flowers
            let fx = 0;
            let fy = -20;

            if (pot.count === 2) {
                fx = (i === 0) ? -15 : 15;
                fy = -25;
            } else if (pot.count === 3) {
                if (i === 0) fx = -20;
                if (i === 1) fx = 20;
                if (i === 2) { fx = 0; fy = -40; }
            }

            // Apply wiggle
            fx += this.wiggleOffset;

            this.drawFlower(fx, fy - 20);

            // Stem
            this.ctx.strokeStyle = '#4CAF50';
            this.ctx.lineWidth = 3;
            this.ctx.beginPath();
            this.ctx.moveTo(fx, fy - 20);
            this.ctx.lineTo(0, -5); // Converge to center of pot
            this.ctx.stroke();
        }

        this.ctx.restore();
    }

    drawFlower(x, y) {
        // Petals
        this.ctx.fillStyle = '#FFEB3B'; // Yellow inner
        this.ctx.fillStyle = '#E91E63'; // Pink petals

        for (let i = 0; i < 5; i++) {
            const angle = (i * Math.PI * 2) / 5;
            const px = x + Math.cos(angle) * 10;
            const py = y + Math.sin(angle) * 10;
            this.ctx.beginPath();
            this.ctx.arc(px, py, 8, 0, Math.PI * 2);
            this.ctx.fill();
        }

        // Center
        this.ctx.fillStyle = '#FFEB3B';
        this.ctx.beginPath();
        this.ctx.arc(x, y, 6, 0, Math.PI * 2);
        this.ctx.fill();
    }

    checkCollision(x, y) {
        // Check which pot was clicked
        for (const pot of this.pots) {
            // Simple bounding box for touch
            const halfW = 40 * pot.scale;
            const h = 80 * pot.scale;
            // Pot origin is center-top roughly (x, y=base-ish?)
            // drawPot translates to (pot.x, pot.y). 
            // Pot draws from y-10 to y+60. Flowers go up to -60.
            // Let's assume touch area is box centered at pot.x, from pot.y-60 to pot.y+60

            if (x > pot.x - halfW && x < pot.x + halfW &&
                y > pot.y - 80 && y < pot.y + 70) {
                return pot;
            }
        }
        return null;
    }

    onButtonDown(x, y) {
        if (!this.isActive || this.gameEnded) return;

        const pot = this.checkCollision(x, y);
        if (pot) {
            if (pot.isTarget) {
                pot.scale = 1.2;
                this.succeed();
            } else {
                pot.scale = 0.8;
                this.fail(pot);
            }
            audioManager.playSFX('click');
        }
    }

    onButtonUp() { }
    onTimeout() {
        if (!this.gameEnded) this.fail(null);
    }

    succeed() {
        if (this.gameEnded) return;
        this.gameEnded = true;
        this.isActive = false;

        audioManager.playSFX('ding');
        audioManager.playSuccess();
        setTimeout(() => gameController.endGame(true), 500);

        // Redraw to show effect
        this.drawScene();
    }

    fail(targetPot) {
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

const game11Flower = new Game11Flower();
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (typeof gameController !== 'undefined') gameController.registerGame(11, game11Flower);
    }, 100);
});
