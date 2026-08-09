/**
 * Terminal App - Main Entry Point
 * This is the ONLY file that needs to be loaded in index2.html
 * All other modules are imported automatically via ES6 imports
 */

import { SessionManager } from './session.js';
import { FileSystem } from './filesystem.js';
import { TerminalUI } from './ui.js';
import { Commands } from './commands.js';
import { Games } from './games.js';
import { liveDataManager } from './livedata.js';
import POV from './pov.js';

$(document).ready(function() {
    // Initialize all modules
    const session = new SessionManager();
    const fs = new FileSystem();
    const ui = new TerminalUI();
    const games = new Games();
    const commands = new Commands(fs, session, ui, games);
    
    // Connect live data manager to commands module
    commands.setLiveDataManager(liveDataManager);
    
    // Initialize POV module for Meta glasses photos
    POV.init();
    
    // Make typeLines globally accessible for game files
    window.typeLines = (terminal, lines, charDelay, lineDelay) => {
        return ui.typeLines(terminal, lines, charDelay, lineDelay);
    };
    
    // Custom completion function
    function customCompletion(string, callback) {
        // Get the full command line to understand context
        const fullCommand = this.before_cursor(false);
        const parts = fullCommand.split(' ');
        const cmd = parts[0];
        
        // List of all available commands
        const commandsList = [
            'hello', 'hi', 'howdy', 'hey', 'morning', 'afternoon', 'evening',
            'hola', 'bonjour', 'greetings', 'salutations',
            'about', 'help', '?', 'menu', 'ls', 'cd', 'pwd', 'cat', 'contact', 'sega', 
            'projects', 'portfolio', 'weather', 'date', 'whoami',
            'echo', 'touch', 'mkdir', 'tree', 'rm', 'rmdir', 'ifconfig', 'ping', 'resume',
            'uptime', 'ps', 'env', 'session', 'filesystem',
            'hack', 'adventure', 'too', 'nowplaying'
        ];
        
        // If we're completing the command name (only one part)
        if (parts.length === 1) {
            const matches = commandsList.filter(c => c.startsWith(string));
            callback(matches);
            return;
        }
        
        // If we're completing arguments for filesystem commands
        if (['cd', 'ls', 'cat', 'tree', 'rm', 'rmdir', 'touch', 'mkdir'].includes(cmd)) {
            const completions = fs.getPathCompletions(string);
            callback(completions);
            return;
        }
        
        // For other commands, no completion
        callback([]);
    }
    
    // Create command handlers object for jQuery Terminal
    // Each command calls the corresponding method in Commands class
    const terminalCommands = {
        // Greeting commands
        hello: function(name) { return commands.hello(this, name); },
        hi: function(name) { return commands.hi(this, name); },
        hey: function(name) { return commands.hey(this, name); },
        howdy: function(name) { return commands.howdy(this, name); },
        morning: function(name) { return commands.morning(this, name); },
        afternoon: function(name) { return commands.afternoon(this, name); },
        evening: function(name) { return commands.evening(this, name); },
        hola: function(name) { return commands.hola(this, name); },
        bonjour: function(name) { return commands.bonjour(this, name); },
        greetings: function(name) { return commands.greetings(this, name); },
        salutations: function(name) { return commands.salutations(this, name); },
        
        // Content commands
        about: function() { return commands.about(this); }, // Launches GUI
        contact: function() { return commands.contact(this); },
        projects: function() { return commands.projects(this); },
        portfolio: function() { return commands.portfolio(this); },
        resume: function() { return commands.resume(this); },
        help: function() { return commands.help(this); },
        '?': function() { return commands['?'](this); },
        menu: function() { return commands.menu(this); },
        
        // Filesystem commands
        ls: function(...args) { return commands.ls(this, ...args); },
        cd: function(path) { 
            const result = commands.cd(this, path);
            // Update prompt after cd
            this.set_prompt(fs.getPrompt());
            return result;
        },
        pwd: function() { return commands.pwd(this); },
        cat: function(filename) { return commands.cat(this, filename); },
        tree: function(path) { return commands.tree(this, path); },
        touch: function(filename) { return commands.touch(this, filename); },
        mkdir: function(dirname) { return commands.mkdir(this, dirname); },
        rm: function() { return commands.rm(this); },
        rmdir: function() { return commands.rmdir(this); },
        
        // System commands
        date: function() { return commands.date(this); },
        whoami: function() { return commands.whoami(this); },
        weather: function(city) { return commands.weather(this, city); },
        uptime: function() { return commands.uptime(this); },
        ps: function() { return commands.ps(this); },
        env: function() { return commands.env(this); },
        ifconfig: function() { return commands.ifconfig(this); },
        ping: function(target) { return commands.ping(this, target); },
        echo: function(...args) { return commands.echo(this, ...args); },
        
        // Misc commands
        nowplaying: function() { return commands.nowplaying(this); },
        session: function(action) { return commands.session(this, action); },
        filesystem: function(action) { return commands.filesystem(this, action); },
        colortest: function() { return commands.colortest(this); },
        power: function() { return commands.power(this); },
        sega: function() { return commands.sega(this); },
        exit: function() { return commands.exit(this); },
        
        // Game commands (dynamically loaded)
        hack: function() { return commands.hack(this); },
        adventure: function() { return commands.adventure(this); },
        too: function(...args) { return commands.too(this, ...args); },
        games: function() { return commands.games(this); },
        
        // Live data command (terminal-based status display)
        lukestatus: function() { return commands.lukestatus(this); }
    };
    
    // Initialize the terminal
    const terminal = $('.screentext').terminal(terminalCommands, {
        greetings: false, // Disable automatic greeting (we'll show it manually with delay)
        prompt: '', // Start with empty prompt (will show after greeting)
        checkArity: false,
        // Prevents the terminal from stealing focus on page load (which would
        // scroll-jump the page to the bottom). It auto-enables on first click/tap.
        enabled: false,
        completion: customCompletion,
        mousewheel: function(event, delta) {
            // Enable mouse wheel scrolling
            const scroll = this.prop('scroll');
            if (delta > 0) {
                this.prop('scroll', Math.max(0, scroll - 40));
            } else {
                this.prop('scroll', scroll + 40);
            }
            return false;
        },
        keydown: function(e) {
            // Handle Ctrl+C to interrupt typing animations
            if (e.ctrlKey && e.which === 67) { // Ctrl+C
                if (ui.isCurrentlyTyping()) {
                    ui.requestInterrupt();
                    return false; // Prevent default
                }
            }
        },
        onInit: function(term) {
            // Play CRT on sound on initial page load
            // Since switch starts as checked, we need to manually trigger the sound
            setTimeout(() => {
                const crtOnSound = document.getElementById('crt-on-sound');
                if (crtOnSound) {
                    const tryPlay = () => {
                        crtOnSound.currentTime = 0;
                        crtOnSound.play().catch(e => {
                            // Browser may block autoplay - this is normal
                            console.log('CRT on sound autoplay blocked:', e);
                        });
                    };
                    
                    // Check if audio is ready
                    if (crtOnSound.readyState >= 2) {
                        // Audio is loaded, play immediately
                        tryPlay();
                    } else {
                        // Wait for audio to load
                        crtOnSound.addEventListener('canplaythrough', tryPlay, { once: true });
                        // Fallback: try after delay
                        setTimeout(tryPlay, 1500);
                    }
                }
            }, 500);
            
            // Wait for VT323 font to load before showing greeting
            const showGreeting = async () => {
                const greetingText = ui.generateGreeting(session);
                const lines = greetingText.split('\n');
                await ui.typeLines(term, lines, 0, 80);
                
                // Show prompt after greeting finishes typing
                term.set_prompt(fs.getPrompt());
            };
            
            // Use Font Loading API if available, otherwise fallback to timeout
            if (document.fonts && document.fonts.ready) {
                document.fonts.ready.then(() => {
                    // Font loaded, wait a bit for boot simulation then show greeting
                    setTimeout(showGreeting, 1500);
                }).catch(() => {
                    // Font loading failed, show greeting anyway after delay
                    setTimeout(showGreeting, 2000);
                });
            } else {
                // Fallback for browsers without Font Loading API
                setTimeout(showGreeting, 2500);
            }
        }
    });
    
    // Make terminal globally accessible for debugging
    window.terminal = terminal;
});

