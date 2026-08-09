/**
 * POV Module
 * Handles fetching and displaying Luke's POV photos from Meta glasses
 */

const POV = {
    // Configuration
    API_URL: '/api/pov.php',
    POLL_INTERVAL: 30000, // Check for new photos every 30 seconds
    
    // State
    pollTimer: null,
    currentPhoto: null,
    isWindowOpen: false,
    
    // DOM Elements
    elements: {
        window: null,
        image: null,
        noImage: null,
        timestamp: null,
        statusDot: null,
        statusText: null
    },

    /**
     * Initialize the POV module
     */
    init() {
        // Cache DOM elements
        this.elements.window = document.getElementById('pov-window');
        this.elements.image = document.getElementById('pov-image');
        this.elements.noImage = document.getElementById('pov-no-image');
        this.elements.timestamp = document.getElementById('pov-timestamp');
        
        const statusEl = document.getElementById('pov-status');
        if (statusEl) {
            this.elements.statusDot = statusEl.querySelector('.pov-status-dot');
            this.elements.statusText = statusEl.querySelector('.pov-status-text');
        }
        
        // Set up menu click handler
        const menuItem = document.getElementById('menu-luke-pov');
        if (menuItem) {
            menuItem.addEventListener('click', (e) => {
                e.preventDefault();
                this.openWindow();
            });
        }
        
        // Set up window close button
        const closeBtn = document.getElementById('pov-window-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closeWindow());
        }
        
        // Image load/error handlers
        if (this.elements.image) {
            this.elements.image.addEventListener('load', () => {
                this.elements.image.style.display = 'block';
                if (this.elements.noImage) {
                    this.elements.noImage.style.display = 'none';
                }
            });
            
            this.elements.image.addEventListener('error', () => {
                this.elements.image.style.display = 'none';
                if (this.elements.noImage) {
                    this.elements.noImage.style.display = 'flex';
                }
            });
        }
        
        console.log('🕶️ POV module initialized');
    },

    /**
     * Open the POV window
     */
    openWindow() {
        if (this.elements.window) {
            this.elements.window.style.display = 'block';
            this.isWindowOpen = true;
            
            // Fetch immediately when opening
            this.fetchPOV();
            
            // Start polling
            this.startPolling();
        }
    },

    /**
     * Close the POV window
     */
    closeWindow() {
        if (this.elements.window) {
            this.elements.window.style.display = 'none';
            this.isWindowOpen = false;
            
            // Stop polling when closed
            this.stopPolling();
        }
    },

    /**
     * Start polling for new photos
     */
    startPolling() {
        this.stopPolling(); // Clear any existing timer
        this.pollTimer = setInterval(() => {
            if (this.isWindowOpen) {
                this.fetchPOV();
            }
        }, this.POLL_INTERVAL);
    },

    /**
     * Stop polling
     */
    stopPolling() {
        if (this.pollTimer) {
            clearInterval(this.pollTimer);
            this.pollTimer = null;
        }
    },

    /**
     * Fetch the latest POV photo from the server
     */
    async fetchPOV() {
        try {
            this.updateStatus('checking', 'Checking...');
            
            const response = await fetch(this.API_URL);
            const data = await response.json();
            
            if (data.hasPhoto && data.url) {
                // Update image
                if (this.elements.image) {
                    // Add cache buster to force reload
                    const cacheBuster = new Date().getTime();
                    this.elements.image.src = data.url + '?t=' + cacheBuster;
                }
                
                // Update timestamp
                if (this.elements.timestamp && data.timestamp) {
                    const time = new Date(data.timestamp);
                    const now = new Date();
                    const diffMs = now - time;
                    const diffMins = Math.floor(diffMs / 60000);
                    
                    let timeText;
                    if (diffMins < 1) {
                        timeText = 'Just now';
                    } else if (diffMins < 60) {
                        timeText = `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
                    } else if (diffMins < 1440) {
                        const hours = Math.floor(diffMins / 60);
                        timeText = `${hours} hour${hours !== 1 ? 's' : ''} ago`;
                    } else {
                        timeText = time.toLocaleDateString() + ' ' + time.toLocaleTimeString();
                    }
                    
                    this.elements.timestamp.textContent = timeText;
                }
                
                // Update status based on freshness
                if (data.fresh) {
                    this.updateStatus('live', 'Live');
                } else if (data.age < 3600) { // Less than 1 hour
                    this.updateStatus('recent', 'Recent');
                } else {
                    this.updateStatus('old', 'Archived');
                }
                
                this.currentPhoto = data;
            } else {
                // No photo available
                if (this.elements.image) {
                    this.elements.image.style.display = 'none';
                }
                if (this.elements.noImage) {
                    this.elements.noImage.style.display = 'flex';
                }
                this.updateStatus('offline', 'No POV');
                if (this.elements.timestamp) {
                    this.elements.timestamp.textContent = '—';
                }
            }
        } catch (error) {
            console.error('🕶️ POV fetch error:', error);
            this.updateStatus('error', 'Error');
        }
    },

    /**
     * Update the status indicator
     * @param {string} state - 'live', 'recent', 'old', 'offline', 'checking', 'error'
     * @param {string} text - Status text to display
     */
    updateStatus(state, text) {
        if (this.elements.statusDot) {
            this.elements.statusDot.className = 'pov-status-dot pov-status-' + state;
        }
        if (this.elements.statusText) {
            this.elements.statusText.textContent = text;
        }
    }
};

// Export for module use
export default POV;

// Also make available globally for non-module scripts
window.POV = POV;

