/**
 * Game 6: 침 삼켜! (Swallow the Saliva!)
 * 
 * - Face close-up with cheeks puffed
 * - Saliva about to overflow
 * - Input: Single tap within 1.8s
 * - Success: Gulp animation
 * - Failure: Saliva drools out
 */
class Game6Swallow {
    constructor() {
        this.ctx = null;
        this.canvas = null;
        this.container = null;
        this.isActive = false;
        this.success = null;
        this.animationId = null;

        // Game state
        this.salivaLevel = 0; // 0 to 1
        this.gameEnded = false;
        this.startTime = 0;

        // Timing
        this.duration = 1800; // 1.8 seconds

        // Register with game controller
        if (typeof gameController !== 'undefined') {
            gameController.registerGame(6, this);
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
        this.salivaLevel = 0;
        this.gameEnded = false;
        this.startTime = Date.now();

        // Start animation
        this.animate();
    }

    animate() {
        if (!this.isActive || (this.gameEnded && this.success === null)) return;

        const elapsed = Date.now() - this.startTime;
        const progress = Math.min(1, elapsed / this.duration);
        this.salivaLevel = progress;

        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw face
        this.drawFace(progress);

        // Check for timeout failure
        if (progress >= 1 && !this.gameEnded) {
            this.fail();
            return;
        }

        if (!this.gameEnded) {
            this.animationId = requestAnimationFrame(() => this.animate());
        }
    }

    drawFace(progress) {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        const faceRadius = Math.min(this.canvas.width, this.canvas.height) * 0.35;

        // Face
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

        // Puffy cheeks logic
        let cheekExpansion = 0;
        if (!this.gameEnded) {
            // Cheeks expand as time goes on, shake a bit
            const shake = Math.sin(Date.now() / 50) * 2 * progress;
            cheekExpansion = (faceRadius * 0.1) + (faceRadius * 0.15 * progress) + shake;
        } else if (this.success) {
            cheekExpansion = 0; // Normal
        } else {
            // Failed - cheeks might still be puffy or deflating? Let's keep them somewhat puffy but sad
            cheekExpansion = faceRadius * 0.1;
        }

        // Left Eye
        this.ctx.beginPath();
        this.ctx.arc(centerX - eyeOffset, eyeY, faceRadius * 0.08, 0, Math.PI * 2);
        this.ctx.fillStyle = '#333';
        this.ctx.fill();

        // Right Eye
        this.ctx.beginPath();
        this.ctx.arc(centerX + eyeOffset, eyeY, faceRadius * 0.08, 0, Math.PI * 2);
        this.ctx.fillStyle = '#333';
        this.ctx.fill();

        // Mouth / Cheeks area
        const mouthY = centerY + faceRadius * 0.3;

        if (this.gameEnded && !this.success) {
            // Failed: Drooling
            this.ctx.beginPath();
            this.ctx.moveTo(centerX - 20, mouthY);
            this.ctx.quadraticCurveTo(centerX, mouthY + 20, centerX + 20, mouthY);
            this.ctx.stroke();

            // Drool
            this.ctx.beginPath();
            this.ctx.moveTo(centerX, mouthY + 10);
            this.ctx.lineTo(centerX, mouthY + 100);
            this.ctx.strokeStyle = '#87CEEB';
            this.ctx.lineWidth = 8;
            this.ctx.lineCap = 'round';
            this.ctx.stroke();
        } else if (this.success) {
            // Success: Happy small mouth
            this.ctx.beginPath();
            this.ctx.arc(centerX, mouthY, 10, 0, Math.PI * 2);
            this.ctx.strokeStyle = '#333';
            this.ctx.lineWidth = 2;
            this.ctx.stroke();
        } else {
            // Puffed cheeks drawing
            this.ctx.beginPath();
            // Mouth is tight shut
            this.ctx.moveTo(centerX - 10, mouthY);
            this.ctx.lineTo(centerX + 10, mouthY);

            // Cheeks curve out
            this.ctx.moveTo(centerX - 10, mouthY);
            this.ctx.quadraticCurveTo(centerX - cheekExpansion - 20, mouthY + 20, centerX - 10, mouthY + 40);

            this.ctx.moveTo(centerX + 10, mouthY);
            this.ctx.quadraticCurveTo(centerX + cheekExpansion + 20, mouthY + 20, centerX + 10, mouthY + 40);

            this.ctx.fillStyle = '#FFE0BD';
            this.ctx.strokeStyle = '#E0B090';
            // Visualizing the "full" mouth
            this.ctx.lineWidth = 2;
            this.ctx.stroke();

            // Draw water (saliva) level indicator? Maybe just the shaking cheeks is enough.
            // Let's add a blue tint to cheeks to show fullness
            this.ctx.globalAlpha = 0.3 * progress;
            this.ctx.fillStyle = '#ADD8E6';
            this.ctx.beginPath();
            this.ctx.arc(centerX, mouthY + 10, cheekExpansion + 10, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.globalAlpha = 1.0;
        }
    }

    onButtonDown() {
        if (!this.isActive || this.gameEnded) return;

        // Success!
        this.succeed();
    }

    onButtonUp(duration) { }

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

        audioManager.playSFX('gulp'); // Need to handle if this SFX doesn't exist, maybe fallback? 
        // Logic assumes audioManager exists and handles missing sounds gracefully-ish or we add them. 
        // For now using 'gulp' as requested.

        // Draw success frame
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawFace(0);

        setTimeout(() => {
            gameController.endGame(true);
        }, 500);
    }

    fail() {
        if (this.gameEnded) return;
        this.gameEnded = true;
        this.success = false;
        this.isActive = false;

        audioManager.playSFX('messy'); // Placeholder for "질질" sound

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawFace(1);

        setTimeout(() => {
            gameController.endGame(false);
        }, 1000); // 1.8s + fail animation
    }

    cleanup() {
        this.isActive = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
}

const game6Swallow = new Game6Swallow();
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (typeof gameController !== 'undefined') {
            gameController.registerGame(6, game6Swallow);
        }
    }, 100);
});
