/**
 * Home Screen Controller for Antigravity Petit Game
 * Handles game card selection and transitions
 */
class HomeScreen {
    constructor() {
        this.screen = document.getElementById('home-screen');
        this.cards = document.querySelectorAll('.game-card');
        this.isTransitioning = false;

        this.init();
    }

    init() {
        // Add click/touch handlers to each card
        this.cards.forEach(card => {
            card.addEventListener('click', (e) => this.handleCardClick(e, card));
            card.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.handleCardClick(e, card);
            });
        });
    }

    handleCardClick(e, card) {
        if (this.isTransitioning) return;

        const gameId = parseInt(card.dataset.game);
        this.transitionToGame(card, gameId);
    }

    /**
     * Animate card expansion and transition to game
     * @param {HTMLElement} card - The clicked card element
     * @param {number} gameId - The game ID to start
     */
    transitionToGame(card, gameId) {
        this.isTransitioning = true;

        // Play click sound
        audioManager.playSFX('click');

        // Get card position for animation
        const rect = card.getBoundingClientRect();
        const clone = card.cloneNode(true);

        // Style the clone for expansion animation
        clone.style.position = 'fixed';
        clone.style.left = rect.left + 'px';
        clone.style.top = rect.top + 'px';
        clone.style.width = rect.width + 'px';
        clone.style.height = rect.height + 'px';
        clone.style.zIndex = '1000';
        clone.style.transition = 'all 0.4s ease-in-out';
        clone.style.margin = '0';

        document.body.appendChild(clone);

        // Trigger expansion animation
        requestAnimationFrame(() => {
            clone.style.left = '0';
            clone.style.top = '0';
            clone.style.width = '100vw';
            clone.style.height = '100vh';
            clone.style.borderRadius = '0';
        });

        // After animation, start the game
        setTimeout(() => {
            clone.remove();
            this.isTransitioning = false;
            gameController.startGame(gameId);
        }, 400);
    }

    /**
     * Show the home screen
     */
    show() {
        this.screen.classList.add('active');
        gameTimer.hide();
    }

    /**
     * Hide the home screen
     */
    hide() {
        this.screen.classList.remove('active');
    }
}

// Will be initialized after DOM loads
let homeScreen;
