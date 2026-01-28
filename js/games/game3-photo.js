/**
 * Game 3: 사진 찍는다! (Take Photo)
 * 
 * - 3 people blinking in sync (0.8s cycle)
 * - Input: Single tap when all eyes are open
 * - Success: Flash and frozen happy photo
 * - Failure: Captured when eyes closed - awkward photo
 */
class Game3Photo {
    constructor() {
        this.ctx = null;
        this.canvas = null;
        this.container = null;
        this.isActive = false;
        this.success = null;
        this.animationId = null;

        // Game state
        this.blinkCycle = 800; // 0.8 seconds
        this.eyesOpen = true;
        this.photoTaken = false;
        this.flashActive = false;
        this.gameEnded = false;
        this.startTime = 0;

        // Eye state timing
        this.eyeOpenDuration = 500; // Eyes open for 500ms
        this.eyeCloseDuration = 300; // Eyes closed for 300ms
    }

    init(ctx, canvas, container) {
        this.ctx = ctx;
        this.canvas = canvas;
        this.container = container;
    }

    start() {
        this.isActive = true;
        this.success = null;
        this.eyesOpen = true;
        this.photoTaken = false;
        this.flashActive = false;
        this.gameEnded = false;
        this.startTime = Date.now();

        this.animate();
    }

    animate() {
        if (!this.isActive || this.gameEnded) return;

        const elapsed = Date.now() - this.startTime;

        // Calculate eye state based on cycle
        const cyclePosition = elapsed % this.blinkCycle;
        this.eyesOpen = cyclePosition < this.eyeOpenDuration;

        // Clear and draw
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawScene();

        // Draw flash if active
        if (this.flashActive) {
            this.ctx.fillStyle = `rgba(255, 255, 255, ${this.flashActive})`;
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }

        this.animationId = requestAnimationFrame(() => this.animate());
    }

    drawScene() {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;

        // Background (photo backdrop)
        this.ctx.fillStyle = '#87CEEB';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw 3 people
        this.drawPerson(centerX - 80, centerY, 0);
        this.drawPerson(centerX, centerY - 20, 1);
        this.drawPerson(centerX + 80, centerY, 2);

        // Camera frame overlay
        this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
        this.ctx.lineWidth = 15;
        this.ctx.strokeRect(20, 40, this.canvas.width - 40, this.canvas.height - 80);

        // Corner brackets
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 4;
        const corners = [
            [30, 50], [this.canvas.width - 30, 50],
            [30, this.canvas.height - 50], [this.canvas.width - 30, this.canvas.height - 50]
        ];

        corners.forEach(([x, y], i) => {
            const dx = i % 2 === 0 ? 20 : -20;
            const dy = i < 2 ? 20 : -20;

            this.ctx.beginPath();
            this.ctx.moveTo(x + dx, y);
            this.ctx.lineTo(x, y);
            this.ctx.lineTo(x, y + dy);
            this.ctx.stroke();
        });
    }

    drawPerson(x, y, index) {
        const colors = ['#FFB6C1', '#98FB98', '#DDA0DD'];
        const hairColors = ['#8B4513', '#2F1810', '#D4A574'];

        // Body
        this.ctx.fillStyle = colors[index];
        this.ctx.beginPath();
        this.ctx.ellipse(x, y + 80, 35, 50, 0, 0, Math.PI * 2);
        this.ctx.fill();

        // Head
        this.ctx.fillStyle = '#FFE0BD';
        this.ctx.beginPath();
        this.ctx.arc(x, y, 40, 0, Math.PI * 2);
        this.ctx.fill();

        // Hair
        this.ctx.fillStyle = hairColors[index];
        this.ctx.beginPath();
        if (index === 1) {
            // Middle person - different hair style
            this.ctx.arc(x, y - 15, 42, Math.PI, 0);
            this.ctx.fill();
        } else {
            this.ctx.ellipse(x, y - 20, 38, 30, 0, Math.PI, 0);
            this.ctx.fill();
        }

        // Eyes
        const eyeY = y - 5;
        const eyeSpacing = 15;

        if (this.eyesOpen || this.photoTaken) {
            // Open eyes (or frozen state)
            this.ctx.fillStyle = '#FFF';
            this.ctx.beginPath();
            this.ctx.ellipse(x - eyeSpacing, eyeY, 10, 12, 0, 0, Math.PI * 2);
            this.ctx.ellipse(x + eyeSpacing, eyeY, 10, 12, 0, 0, Math.PI * 2);
            this.ctx.fill();

            // Pupils
            this.ctx.fillStyle = '#333';
            this.ctx.beginPath();
            this.ctx.arc(x - eyeSpacing, eyeY, 5, 0, Math.PI * 2);
            this.ctx.arc(x + eyeSpacing, eyeY, 5, 0, Math.PI * 2);
            this.ctx.fill();

            // Eye shine
            this.ctx.fillStyle = '#FFF';
            this.ctx.beginPath();
            this.ctx.arc(x - eyeSpacing + 2, eyeY - 2, 2, 0, Math.PI * 2);
            this.ctx.arc(x + eyeSpacing + 2, eyeY - 2, 2, 0, Math.PI * 2);
            this.ctx.fill();
        } else {
            // Closed eyes (curved lines)
            this.ctx.strokeStyle = '#333';
            this.ctx.lineWidth = 3;
            this.ctx.lineCap = 'round';

            this.ctx.beginPath();
            this.ctx.arc(x - eyeSpacing, eyeY, 8, 0.2, Math.PI - 0.2);
            this.ctx.stroke();

            this.ctx.beginPath();
            this.ctx.arc(x + eyeSpacing, eyeY, 8, 0.2, Math.PI - 0.2);
            this.ctx.stroke();
        }

        // Mouth
        this.ctx.strokeStyle = '#CC6666';
        this.ctx.lineWidth = 3;
        this.ctx.lineCap = 'round';

        if (this.photoTaken && this.success) {
            // Big smile for success
            this.ctx.beginPath();
            this.ctx.arc(x, y + 15, 15, 0.2, Math.PI - 0.2);
            this.ctx.stroke();
        } else if (this.photoTaken && !this.success) {
            // Awkward expression for failure
            this.ctx.beginPath();
            this.ctx.moveTo(x - 10, y + 18);
            this.ctx.lineTo(x + 10, y + 15);
            this.ctx.stroke();
        } else {
            // Neutral smile
            this.ctx.beginPath();
            this.ctx.arc(x, y + 15, 10, 0.3, Math.PI - 0.3);
            this.ctx.stroke();
        }

        // Blush
        this.ctx.fillStyle = 'rgba(255, 182, 193, 0.5)';
        this.ctx.beginPath();
        this.ctx.ellipse(x - 25, y + 8, 8, 5, 0, 0, Math.PI * 2);
        this.ctx.ellipse(x + 25, y + 8, 8, 5, 0, 0, Math.PI * 2);
        this.ctx.fill();
    }

    onButtonDown() {
        if (!this.isActive || this.gameEnded) return;

        this.photoTaken = true;

        // Flash effect
        this.flashActive = 1;
        audioManager.playSFX('click');

        // Determine success based on eye state
        if (this.eyesOpen) {
            this.succeed();
        } else {
            this.fail();
        }

        // Fade out flash
        const fadeFlash = () => {
            this.flashActive -= 0.1;
            if (this.flashActive > 0) {
                setTimeout(fadeFlash, 30);
            } else {
                this.flashActive = false;
            }
        };
        setTimeout(fadeFlash, 100);
    }

    onButtonUp(holdDuration) {
        // Tap game - action happens on button down
    }

    onTimeout() {
        if (!this.gameEnded) {
            // Player didn't take a photo - fail
            this.fail();
        }
    }

    succeed() {
        if (this.gameEnded) return;

        this.gameEnded = true;
        this.success = true;
        this.isActive = false;
        this.eyesOpen = true; // Keep eyes open in final frame

        // Final draw
        setTimeout(() => {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.drawScene();
            audioManager.playSuccess();

            setTimeout(() => {
                gameController.endGame(true);
            }, 500);
        }, 300);
    }

    fail() {
        if (this.gameEnded) return;

        this.gameEnded = true;
        this.success = false;
        this.isActive = false;

        // Final draw
        setTimeout(() => {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.drawScene();
            audioManager.playFail();

            setTimeout(() => {
                gameController.endGame(false);
            }, 500);
        }, 300);
    }

    cleanup() {
        this.isActive = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
}

// Create instance
const game3Photo = new Game3Photo();

// Register when game controller is ready
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (typeof gameController !== 'undefined') {
            gameController.registerGame(3, game3Photo);
        }
    }, 100);
});
