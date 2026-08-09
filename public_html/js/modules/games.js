/**
 * Games Module
 * Handles dynamic loading of text adventure games
 * Expandable architecture - add new games easily!
 */

export class Games {
    constructor() {
        this.gamesLoaded = {};
        
        // Game registry - add new games here!
        this.gameConfig = {
            'hackers': {
                scriptFile: 'zork-game.js',
                globalObject: 'ZorkGame',
                aliases: ['hack', 'adventure'],
                description: 'Hackers (1995) themed text adventure'
            },
            'sneakers': {
                scriptFile: 'sneakers-game.js',
                globalObject: 'SneakersGame',
                aliases: ['too many secrets'],
                description: 'Sneakers (1992) themed text adventure'
            }
            // ═══════════════════════════════════════════════════════════
            // 📝 HOW TO ADD A NEW GAME (4 Easy Steps):
            // ═══════════════════════════════════════════════════════════
            // 
            // 1. Create your game file (e.g., 'matrixgame.js') with a global object
            //    Example: window.MatrixGame = { ... }
            // 
            // 2. Add entry to gameConfig above:
            //    'matrix': {
            //        scriptFile: 'matrixgame.js',
            //        globalObject: 'MatrixGame',
            //        aliases: ['matrix', 'red pill'],
            //        description: 'The Matrix (1999) themed text adventure'
            //    }
            // 
            // 3. Add command handler in commands.js:
            //    async matrix(terminal) {
            //        await this.games.loadGame('matrix');
            //        const MatrixGame = this.games.getGameObject('matrix');
            //        // ... game initialization code
            //    }
            // 
            // 4. Register command in terminal-app.js terminalCommands:
            //    matrix: function() { return commands.matrix(this); }
            // 
            // That's it! Your game is now dynamically loaded on-demand! 🎮
            // ═══════════════════════════════════════════════════════════
        };
    }
    
    /**
     * Load a game script dynamically
     * @param {string} gameKey - Key from gameConfig
     * @returns {Promise} - Resolves when game is loaded
     */
    async loadGame(gameKey) {
        // Check if game exists in registry
        if (!this.gameConfig[gameKey]) {
            throw new Error(`Game '${gameKey}' not found in registry`);
        }
        
        // Already loaded? Return immediately
        if (this.gamesLoaded[gameKey]) {
            return Promise.resolve();
        }
        
        const config = this.gameConfig[gameKey];
        
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = config.scriptFile;
            script.onload = () => {
                // Wait a tick for the script to fully execute
                setTimeout(() => {
                    // Try to access the global object (might be window.X or just X)
                    try {
                        const gameObj = window[config.globalObject] || eval(config.globalObject);
                        if (!gameObj) {
                            reject(new Error(`Game loaded but ${config.globalObject} not found`));
                            return;
                        }
                        this.gamesLoaded[gameKey] = true;
                        resolve();
                    } catch (e) {
                        reject(new Error(`Game loaded but ${config.globalObject} not accessible: ${e.message}`));
                    }
                }, 10);
            };
            script.onerror = () => {
                reject(new Error(`Failed to load ${config.scriptFile}`));
            };
            document.body.appendChild(script);
        });
    }
    
    /**
     * Get game key by alias
     * @param {string} alias - Command alias (e.g., 'hack', 'adventure')
     * @returns {string|null} - Game key or null if not found
     */
    getGameByAlias(alias) {
        for (const [key, config] of Object.entries(this.gameConfig)) {
            if (config.aliases.includes(alias)) {
                return key;
            }
        }
        return null;
    }
    
    /**
     * Check if a game is loaded
     * @param {string} gameKey - Key from gameConfig
     * @returns {boolean}
     */
    isLoaded(gameKey) {
        return this.gamesLoaded[gameKey] === true;
    }
    
    /**
     * Get the global game object
     * @param {string} gameKey - Key from gameConfig
     * @returns {object|null} - Game object or null if not loaded
     */
    getGameObject(gameKey) {
        if (!this.isLoaded(gameKey)) {
            return null;
        }
        
        const config = this.gameConfig[gameKey];
        // Try window first, then eval for const globals
        try {
            return window[config.globalObject] || eval(config.globalObject);
        } catch (e) {
            console.error(`Cannot access ${config.globalObject}:`, e);
            return null;
        }
    }
    
    /**
     * List all available games
     * @returns {Array} - Array of game info objects
     */
    listGames() {
        return Object.entries(this.gameConfig).map(([key, config]) => ({
            key: key,
            aliases: config.aliases,
            description: config.description,
            loaded: this.isLoaded(key)
        }));
    }
}

