/**
 * Timer Component for Antigravity Petit Game
 * Circular countdown timer with visual feedback
 * Syncs between phone and TV timers
 */
class GameTimer {
    constructor() {
        // Phone timer elements
        this.container = document.getElementById('timer-container');
        this.progressCircle = document.querySelector('.timer-progress');
        this.timerText = document.getElementById('timer-text');

        // TV timer elements
        this.tvContainer = document.getElementById('tv-timer-container');
        this.tvProgressCircle = document.querySelector('.timer-progress-mirror');
        this.tvTimerText = document.querySelector('.timer-text-mirror');

        this.duration = 5; // Default 5 seconds
        this.remaining = this.duration;
        this.isRunning = false;
        this.intervalId = null;
        this.onComplete = null;
        this.onWarning = null;

        // Circle circumference for stroke-dashoffset animation
        this.circumference = 2 * Math.PI * 45; // r = 45
        this.progressCircle.style.strokeDasharray = this.circumference;
        if (this.tvProgressCircle) {
            this.tvProgressCircle.style.strokeDasharray = this.circumference;
        }
    }

    /**
     * Start the timer countdown
     * @param {number} duration - Timer duration in seconds
     * @param {Function} onComplete - Callback when timer reaches 0
     * @param {Function} onWarning - Callback when timer reaches warning threshold
     */
    start(duration = 5, onComplete = null, onWarning = null) {
        this.duration = duration;
        this.remaining = duration;
        this.onComplete = onComplete;
        this.onWarning = onWarning;
        this.isRunning = true;

        // Reset visual state - Phone
        this.container.style.display = 'block';
        this.progressCircle.classList.remove('warning');
        this.progressCircle.style.strokeDashoffset = '0';
        this.timerText.textContent = Math.ceil(this.remaining);

        // Reset visual state - TV
        if (this.tvContainer) {
            this.tvContainer.style.display = 'block';
            this.tvProgressCircle.classList.remove('warning');
            this.tvProgressCircle.style.strokeDashoffset = '0';
            this.tvTimerText.textContent = Math.ceil(this.remaining);
        }

        // Start BGM
        audioManager.startTickBGM(1.0);

        const startTime = Date.now();
        const updateInterval = 50; // Update every 50ms for smooth animation

        this.intervalId = setInterval(() => {
            if (!this.isRunning) return;

            const elapsed = (Date.now() - startTime) / 1000;
            this.remaining = Math.max(0, this.duration - elapsed);

            // Update visual
            this.updateVisual();

            // Check for warning (1 second remaining)
            if (this.remaining <= 1 && this.remaining > 0) {
                if (!this.progressCircle.classList.contains('warning')) {
                    this.progressCircle.classList.add('warning');
                    if (this.tvProgressCircle) {
                        this.tvProgressCircle.classList.add('warning');
                    }
                    audioManager.setTempo(1.5);
                    if (this.onWarning) this.onWarning();
                }
            }

            // Check for completion
            if (this.remaining <= 0) {
                this.stop();
                if (this.onComplete) this.onComplete();
            }
        }, updateInterval);
    }

    /**
     * Update the timer visual (circle and text) for both phone and TV
     */
    updateVisual() {
        const displayTime = Math.ceil(this.remaining);
        const progress = this.remaining / this.duration;
        const offset = this.circumference * (1 - progress);

        // Update phone timer
        this.timerText.textContent = displayTime;
        this.progressCircle.style.strokeDashoffset = offset;

        // Update TV timer
        if (this.tvTimerText) {
            this.tvTimerText.textContent = displayTime;
        }
        if (this.tvProgressCircle) {
            this.tvProgressCircle.style.strokeDashoffset = offset;
        }
    }

    /**
     * Stop the timer
     */
    stop() {
        this.isRunning = false;
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        audioManager.stopTickBGM();
    }

    /**
     * Hide the timer
     */
    hide() {
        this.stop();
        this.container.style.display = 'none';
        if (this.tvContainer) {
            this.tvContainer.style.display = 'none';
        }
    }

    /**
     * Get remaining time
     * @returns {number} Remaining time in seconds
     */
    getRemaining() {
        return this.remaining;
    }

    /**
     * Check if timer is running
     * @returns {boolean}
     */
    isActive() {
        return this.isRunning;
    }
}

// Global timer instance
const gameTimer = new GameTimer();
