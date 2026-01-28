/**
 * Result Screen Controller for Antigravity Petit Game
 * Handles success/failure display and navigation
 */
class ResultScreen {
    constructor() {
        this.screen = document.getElementById('result-screen');
        this.resultIcon = document.getElementById('result-icon');
        this.btnHome = document.getElementById('btn-home');
        this.btnRetry = document.getElementById('btn-retry');

        this.lastGameId = null;

        this.init();
    }

    init() {
        // Home button handler
        this.btnHome.addEventListener('click', () => this.goHome());
        this.btnHome.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.goHome();
        });

        // Retry button handler
        this.btnRetry.addEventListener('click', () => this.retry());
        this.btnRetry.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.retry();
        });
    }

    /**
     * Show the result screen
     * @param {boolean} success - Whether the game was successful
     * @param {number} gameId - The game that was just played
     */
    show(success, gameId) {
        this.lastGameId = gameId;

        // Set result icon
        if (success) {
            this.resultIcon.innerHTML = '⭐';
            this.resultIcon.className = 'result-icon success';
            audioManager.playSuccess();
        } else {
            this.resultIcon.innerHTML = '💧';
            this.resultIcon.className = 'result-icon fail';
            audioManager.playFail();
        }

        this.screen.classList.add('active');
    }

    /**
     * Hide the result screen
     */
    hide() {
        this.screen.classList.remove('active');
    }

    /**
     * Navigate back to home screen
     */
    goHome() {
        audioManager.playSFX('click');
        this.hide();
        gameController.goHome();
    }

    /**
     * Retry the last game
     */
    retry() {
        audioManager.playSFX('click');
        this.hide();
        gameController.startGame(this.lastGameId);
    }
}

// Will be initialized after DOM loads
let resultScreen;
