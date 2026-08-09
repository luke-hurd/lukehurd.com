/**
 * Commands Module
 * Contains all terminal command handlers
 * 
 * NOTE: This is a WORKING EXAMPLE with core commands.
 * To complete, copy remaining command handlers from script2.js
 */

import ChiptunePlayer from './chiptune/music-player.js';

export class Commands {
    constructor(filesystem, sessionManager, ui, games) {
        this.fs = filesystem;
        this.session = sessionManager;
        this.ui = ui;
        this.games = games;
        try {
            this.chiptunePlayer = new ChiptunePlayer();
            console.log('ChiptunePlayer initialized successfully');
        } catch (error) {
            console.error('Failed to initialize ChiptunePlayer:', error);
            this.chiptunePlayer = null;
        }
    }
    
    // Helper function to set CRT power with sound
    setCRTPower(on) {
        const switchEl = document.getElementById('switch');
        const crtOnSound = document.getElementById('crt-on-sound');
        const crtOffSound = document.getElementById('crt-off-sound');
        
        if (switchEl.checked !== on) {
            switchEl.checked = on;
            
            // Play appropriate sound
            if (on && crtOnSound) {
                crtOnSound.currentTime = 0;
                crtOnSound.play().catch(e => {
                    console.log('CRT on sound failed:', e);
                });
            } else if (!on && crtOffSound) {
                crtOffSound.currentTime = 0;
                crtOffSound.play().catch(e => {
                    console.log('CRT off sound failed:', e);
                });
            }
        }
    }
    
    // Universal AJAX command handler
    async universalAjaxCommand(terminal, command, args = []) {
        return $.ajax({
            url: '/terminal.php',
            method: 'POST',
            dataType: 'text',
            data: JSON.stringify({
                command: command,
                args: args
            }),
            contentType: 'application/json'
        }).then(async (response) => {
            const lines = response.split('\n');
            const result = await this.ui.typeLines(terminal, lines, 0, 80);
            if (result === 'interrupted') {
                terminal.echo('[[;yellow;]Command interrupted. Try "' + command + '" to try again.]');
            }
        }).catch((xhr, status, error) => {
            terminal.error('Error loading ' + command + ': ' + error);
        });
    }
    
    // Universal greeting handler
    async universalGreeting(terminal, greetingType, name) {
        return this.universalAjaxCommand(terminal, 'greeting', [greetingType, name]);
    }
    
    // Filesystem Commands
    
    ls(terminal, ...args) {
        // Parse arguments
        let showAll = false;
        let longFormat = false;
        let targetPath = '.';
        
        for (let i = 0; i < args.length; i++) {
            const arg = args[i];
            if (arg.startsWith('-')) {
                if (arg.includes('a')) showAll = true;
                if (arg.includes('l')) longFormat = true;
            } else {
                targetPath = arg;
            }
        }
        
        const resolvedPath = this.fs.resolvePath(targetPath);
        const targetDir = this.fs.getItemAtPath(resolvedPath);
        
        if (!targetDir) {
            return `ls: cannot access '${targetPath}': No such file or directory`;
        }
        
        if (targetDir.type !== 'directory') {
            return targetPath;
        }
        
        const items = Object.keys(targetDir.contents);
        const visibleItems = showAll ? items : items.filter(item => !item.startsWith('.'));
        
        // Strip _user_ prefix for display
        const displayNames = visibleItems.map(name => name.startsWith('_user_') ? name.substring(6) : name);
        
        if (longFormat) {
            const lines = visibleItems.map((name, index) => {
                const item = targetDir.contents[name];
                const type = item.type === 'directory' ? 'd' : '-';
                const perms = item.created ? 'rw-r--r--' : 'rw-r--r--'; // User files are writable
                const size = item.content ? item.content.length : 4096;
                const date = item.created ? new Date(item.created).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Nov 30 12:00';
                const displayName = displayNames[index];
                return `${type}${perms}  1 me  users  ${size.toString().padStart(8)} ${date} ${displayName}`;
            });
            return lines.join('\n');
        } else {
            return displayNames.join('  ');
        }
    }
    
    cd(terminal, path) {
        if (!path) {
            this.fs.currentPath = '/home/me';
            return '';
        }
        
        const result = this.fs.changeDirectory(path);
        if (!result.success) {
            return result.message;
        }
        return '';
    }
    
    pwd(terminal) {
        return this.fs.currentPath;
    }
    
    async cat(terminal, filename) {
        if (!filename) {
            return 'cat: missing file operand';
        }
        
        const item = this.fs.getItemAtPath(filename);
        
        if (!item) {
            return `cat: ${filename}: No such file or directory`;
        }
        
        if (item.type === 'directory') {
            return `cat: ${filename}: Is a directory`;
        }
        
        if (!item.content) {
            return `cat: ${filename}: Empty file`;
        }
        
        const lines = item.content.split('\n');
        await this.ui.typeLines(terminal, lines, 0, 1);
        return '';
    }
    
    tree(terminal, path = '.') {
        const buildTree = (item, prefix = '', isLast = true) => {
            if (item.type !== 'directory') return [];
            
            const items = Object.keys(item.contents);
            const lines = [];
            
            items.forEach((name, index) => {
                const isLastItem = index === items.length - 1;
                const connector = isLastItem ? '└── ' : '├── ';
                const child = item.contents[name];
                const isDir = child.type === 'directory';
                
                lines.push(prefix + connector + name + (isDir ? '/' : ''));
                
                if (isDir) {
                    const newPrefix = prefix + (isLastItem ? '    ' : '│   ');
                    lines.push(...buildTree(child, newPrefix, isLastItem));
                }
            });
            
            return lines;
        };
        
        const targetDir = this.fs.getItemAtPath(path);
        
        if (!targetDir) {
            return `tree: ${path}: No such file or directory`;
        }
        
        if (targetDir.type !== 'directory') {
            return `tree: ${path}: Not a directory`;
        }
        
        const tree = [path].concat(buildTree(targetDir));
        return tree.join('\n');
    }
    
    // Content Commands (server-side)
    
    about(terminal) {
        // Launch GUI instead of showing text
        return this.launchGUI(terminal);
    }
    
    async contact(terminal) {
        // Launch boot screen experience (keeping text functionality for later use)
        // return this.universalAjaxCommand(terminal, 'contact');
        return this.sega(terminal);
    }
    
    async projects(terminal) {
        return this.universalAjaxCommand(terminal, 'projects');
    }
    
    async resume(terminal) {
        return this.universalAjaxCommand(terminal, 'resume');
    }
    
    async help(terminal) {
        return this.universalAjaxCommand(terminal, 'help');
    }
    
    // System Commands
    
    async date(terminal) {
        return this.universalAjaxCommand(terminal, 'date');
    }
    
    async whoami(terminal) {
        terminal.echo('[[;yellow;]Gathering information about you...]');
        
        // Collect comprehensive client-side data
        const clientData = await this.gatherClientFingerprint();
        
        // Send to server for full analysis
        return this.universalAjaxCommand(terminal, 'whoami', [JSON.stringify(clientData)]);
    }
    
    async gatherClientFingerprint() {
        const data = {};
        
        // Screen info
        data.screen = `${screen.width}x${screen.height}`;
        data.viewport = `${window.innerWidth}x${window.innerHeight}`;
        data.colorDepth = screen.colorDepth;
        data.pixelRatio = window.devicePixelRatio || 1;
        
        // Hardware
        data.cpuCores = navigator.hardwareConcurrency || 'Unknown';
        data.memory = navigator.deviceMemory ? `${navigator.deviceMemory} GB` : 'Not exposed';
        data.touchPoints = navigator.maxTouchPoints || 0;
        
        // Device type detection
        const ua = navigator.userAgent;
        if (/Mobi|Android|iPhone|iPad|iPod/i.test(ua)) {
            data.deviceType = /iPad|Tablet/i.test(ua) ? 'Tablet' : 'Mobile';
        } else {
            data.deviceType = 'Desktop';
        }
        
        // Browser capabilities
        data.cookies = navigator.cookieEnabled ? 'Enabled' : 'Disabled';
        data.localStorage = typeof localStorage !== 'undefined' ? 'Available' : 'Not available';
        data.sessionStorage = typeof sessionStorage !== 'undefined' ? 'Available' : 'Not available';
        data.indexedDB = typeof indexedDB !== 'undefined' ? 'Available' : 'Not available';
        
        // WebGL info
        try {
            const canvas = document.createElement('canvas');
            const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
            if (gl) {
                data.webgl = 'Supported';
                const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
                if (debugInfo) {
                    data.webglRenderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
                } else {
                    data.webglRenderer = 'Hidden';
                }
            } else {
                data.webgl = 'Not supported';
                data.webglRenderer = 'N/A';
            }
        } catch (e) {
            data.webgl = 'Error';
            data.webglRenderer = 'N/A';
        }
        
        // Connection info
        data.online = navigator.onLine ? 'Yes' : 'No';
        if (navigator.connection) {
            data.connectionType = navigator.connection.type || 'Unknown';
            data.effectiveType = navigator.connection.effectiveType || 'Unknown';
            data.downlink = navigator.connection.downlink ? `${navigator.connection.downlink} Mbps` : 'Unknown';
            data.rtt = navigator.connection.rtt ? `${navigator.connection.rtt}ms` : 'Unknown';
        } else {
            data.connectionType = 'Not exposed';
            data.effectiveType = 'Not exposed';
            data.downlink = 'Not exposed';
            data.rtt = 'Not exposed';
        }
        
        // Battery (if available)
        try {
            if (navigator.getBattery) {
                const battery = await navigator.getBattery();
                data.battery = `${Math.round(battery.level * 100)}%`;
                data.charging = battery.charging ? 'Yes' : 'No';
            }
        } catch (e) {
            // Battery API not available
        }
        
        // Timezone
        data.timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        data.tzOffset = new Date().getTimezoneOffset();
        
        // Languages
        data.languages = navigator.languages ? navigator.languages.join(', ') : navigator.language;
        
        // Platform
        data.platform = navigator.platform;
        
        // Plugins (usually empty in modern browsers)
        const plugins = [];
        for (let i = 0; i < navigator.plugins.length && i < 5; i++) {
            plugins.push(navigator.plugins[i].name);
        }
        data.plugins = plugins.length > 0 ? plugins.join(', ') : 'None detected';
        
        // Canvas fingerprint
        try {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = 200;
            canvas.height = 50;
            ctx.textBaseline = 'top';
            ctx.font = "14px 'Arial'";
            ctx.fillStyle = '#f60';
            ctx.fillRect(0, 0, 100, 50);
            ctx.fillStyle = '#069';
            ctx.fillText('Fingerprint Test', 2, 15);
            ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
            ctx.fillText('Canvas Test', 4, 32);
            const dataUrl = canvas.toDataURL();
            // Simple hash of the data URL
            let hash = 0;
            for (let i = 0; i < dataUrl.length; i++) {
                const char = dataUrl.charCodeAt(i);
                hash = ((hash << 5) - hash) + char;
                hash = hash & hash;
            }
            data.canvasHash = Math.abs(hash).toString(16).toUpperCase();
        } catch (e) {
            data.canvasHash = 'Blocked';
        }
        
        // Audio fingerprint
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const analyser = audioContext.createAnalyser();
            const gain = audioContext.createGain();
            const scriptProcessor = audioContext.createScriptProcessor(4096, 1, 1);
            
            gain.gain.value = 0; // Mute
            oscillator.type = 'triangle';
            oscillator.connect(analyser);
            analyser.connect(scriptProcessor);
            scriptProcessor.connect(gain);
            gain.connect(audioContext.destination);
            oscillator.start(0);
            
            // Get frequency data for fingerprint
            const frequencyData = new Uint8Array(analyser.frequencyBinCount);
            analyser.getByteFrequencyData(frequencyData);
            
            let audioHash = 0;
            for (let i = 0; i < frequencyData.length; i++) {
                audioHash = ((audioHash << 5) - audioHash) + frequencyData[i];
                audioHash = audioHash & audioHash;
            }
            data.audioHash = Math.abs(audioHash).toString(16).toUpperCase() || 'Empty';
            
            oscillator.stop();
            audioContext.close();
        } catch (e) {
            data.audioHash = 'Blocked/Unavailable';
        }
        
        return data;
    }
    
    async weather(terminal, city = 'San Francisco') {
        return this.universalAjaxCommand(terminal, 'weather', [city]);
    }
    
    async uptime(terminal) {
        return this.universalAjaxCommand(terminal, 'uptime');
    }
    
    async ps(terminal) {
        return this.universalAjaxCommand(terminal, 'ps');
    }
    
    async env(terminal) {
        return this.universalAjaxCommand(terminal, 'env');
    }
    
    async ifconfig(terminal) {
        return this.universalAjaxCommand(terminal, 'ifconfig');
    }
    
    async ping(terminal, target) {
        if (!target) {
            return '[[;red;]ping: usage error: Destination address required]';
        }
        return this.universalAjaxCommand(terminal, 'ping', [target]);
    }
    
    async echo(terminal, ...args) {
        return args.join(' ');
    }
    
    // Test command for color debugging
    colortest(terminal) {
        terminal.echo('[[;red;]This should be RED]');
        terminal.echo('[[;green;]This should be GREEN]');
        terminal.echo('[[;cyan;]This should be CYAN]');
        terminal.echo('[[;yellow;]This should be YELLOW]');
        terminal.echo('[[;blue;]This should be BLUE]');
        terminal.echo('[[;white;]This should be WHITE]');
        terminal.echo('[[;magenta;]This should be MAGENTA]');
        terminal.echo('Normal white text');
    }
    
    // CRT Power Toggle
    power(terminal) {
        const switchEl = document.getElementById('switch');
        this.setCRTPower(!switchEl.checked);
        return switchEl.checked ? 'CRT Monitor: ON' : 'CRT Monitor: OFF';
    }
    
    // Luke Master System Boot Experience
    sega(terminal) {
        const switchEl = document.getElementById('switch');
        const terminalView = document.querySelector('.terminal-view');
        const lukemsView = document.querySelector('.lukems-view');
        const bootScreen = document.querySelector('.lukems-boot-screen');
        const gameScreen = document.querySelector('.lukems-game-screen');
        const logo = document.getElementById('lukems-logo');
        const overlay = document.querySelector('.lukems-overlay');
        const sound = document.getElementById('lukems-sound');
        const music = document.getElementById('lukems-music');
        
        // Store terminal reference for close button
        this.currentTerminal = terminal;
        
        // Power off
        this.setCRTPower(false);
        
        // Store reference to 'this' for nested callbacks
        const self = this;
        
        // Reset all states first
        this.resetLukemsStates();
        
        // Wait for power-off animation to fully complete (1.5s), then switch views
        setTimeout(() => {
            terminalView.classList.remove('active');
            lukemsView.classList.add('active');
            
            // Give a moment for the view switch, then power back on
            setTimeout(() => {
                self.setCRTPower(true);
                
                    // Show boot screen
                bootScreen.style.display = 'flex';
                
                // Wait for CRT power-on animation to complete, then start animation
                setTimeout(() => {
                    // Reset to initial state and clear any inline styles
                    if (logo) {
                        logo.style.opacity = '0';
                        logo.style.animation = '';
                        logo.style.transition = '';
                        logo.classList.remove('animating');
                    }
                    if (overlay) {
                        overlay.style.opacity = '0';
                        overlay.style.animation = '';
                        overlay.style.transition = '';
                        overlay.classList.remove('animating');
                    }
                    
                    // Force reflow
                    void logo?.offsetWidth;
                    void overlay?.offsetWidth;
                    
                    // Start animations simultaneously
                    if (logo) {
                        logo.classList.add('animating');
                    }
                    if (overlay) {
                        overlay.classList.add('animating');
                    }
                    
                    // Play music 1 second after logo starts fading in
                    setTimeout(() => {
                        if (music) {
                            music.currentTime = 0;
                            music.play().catch(e => {
                                console.log('Music play failed:', e);
                            });
                        }
                    }, 1000); // 1 second delay
                    
                    // Set up animation end callback
                    if (logo) {
                        const animationEnded = () => {
                            // Check if logo still has animating class (might have been reset)
                            if (!logo || !logo.classList.contains('animating')) {
                                return;
                            }
                            
                            logo.removeEventListener('animationend', animationEnded);
                            
                            // After animation completes, wait 1.5s hold, then fade to black
                            setTimeout(() => {
                                // Fade overlay back to black (opacity 1 -> 0)
                                if (overlay) {
                                    overlay.style.animation = 'none';
                                    overlay.style.opacity = '1';
                                    void overlay.offsetWidth; // Force reflow
                                    overlay.style.transition = 'opacity 0.5s ease-out';
                                    overlay.style.opacity = '0';
                                }
                                
                                // Fade logo out simultaneously (opacity 1 -> 0)
                                if (logo) {
                                    logo.style.animation = 'none';
                                    logo.style.opacity = '1';
                                    void logo.offsetWidth; // Force reflow
                                    logo.style.transition = 'opacity 0.5s ease-out';
                                    logo.style.opacity = '0';
                                }
                                
                                // After fade to black completes, show game screen
                                setTimeout(() => {
                                    if (bootScreen) {
                                        bootScreen.style.display = 'none';
                                    }
                                    if (gameScreen) {
                                        gameScreen.classList.add('active');
                                    }
                                    
                                    // Start chiptune background music
                                    if (self.chiptunePlayer) {
                                        self.chiptunePlayer.start().catch(error => {
                                            console.error('Failed to start chiptune music:', error);
                                        });
                                    } else {
                                        console.error('ChiptunePlayer not initialized');
                                    }
                                    
                                    // Reset and start game screen animations
                                    const gameBg = document.getElementById('game-bg');
                                    const gameSun = document.getElementById('game-sun');
                                    const gameRise = document.getElementById('game-rise');
                                    const gameFace = document.getElementById('game-face');
                                    
                                    if (gameBg && gameSun && gameRise && gameFace) {
                                        // Reset all layers
                                        gameBg.style.opacity = '0';
                                        gameSun.style.opacity = '0';
                                        gameSun.style.transform = 'translateY(0)';
                                        gameRise.style.opacity = '0';
                                        gameRise.style.transform = 'translateY(100%)';
                                        gameFace.style.opacity = '0';
                                        gameFace.style.transform = 'translateY(-100%)';
                                        
                                        // Remove any existing animation classes
                                        gameBg.classList.remove('animating');
                                        gameSun.classList.remove('animating', 'floating');
                                        gameRise.classList.remove('animating');
                                        gameFace.classList.remove('animating', 'floating', 'fading-out');
                                        
                                        // Reset contact form and darken overlay
                                        const darkenOverlay = document.getElementById('game-darken-overlay');
                                        const contactForm = document.getElementById('contact-form-container');
                                        if (darkenOverlay) {
                                            darkenOverlay.classList.remove('active');
                                        }
                                        if (contactForm) {
                                            contactForm.classList.remove('visible');
                                        }
                                        
                                        // Force reflow
                                        void gameBg.offsetWidth;
                                        void gameSun.offsetWidth;
                                        void gameRise.offsetWidth;
                                        void gameFace.offsetWidth;
                                        
                                        // Start animations in sequence
                                        setTimeout(() => {
                                            gameBg.classList.add('animating');
                                        }, 100);
                                        
                                        setTimeout(() => {
                                            gameSun.classList.add('animating');
                                            // Start floating animation after fade completes
                                            setTimeout(() => {
                                                // Ensure opacity is maintained when switching to float animation
                                                gameSun.style.opacity = '1';
                                                gameSun.classList.add('floating');
                                            }, 1500); // After fade completes
                                        }, 1600); // Start after bg fade completes
                                        
                                        // Start game2 and face animations together
                                        setTimeout(() => {
                                            gameRise.classList.add('animating');
                                            gameFace.classList.add('animating');
                                            
                                            // Start cycling through face images
                                            let currentFace = 0;
                                            const faceImages = ['face0.png', 'face1.png', 'face3.png', 'face4.png', 'face5.png'];
                                            const faceInterval = setInterval(() => {
                                                currentFace = (currentFace + 1) % faceImages.length;
                                                gameFace.src = `game/faces/${faceImages[currentFace]}`;
                                            }, 500); // Change image every 500ms
                                            
                                            // Store interval ID for cleanup if needed
                                            gameFace.dataset.intervalId = faceInterval;
                                            
                                            // Start floating animation after fade-in completes
                                            setTimeout(() => {
                                                gameFace.style.opacity = '1';
                                                gameFace.style.transform = 'translateY(0)';
                                                gameFace.classList.add('floating');
                                                
                                                // After all animations complete (face fade-in 2.5s), wait 1.5s, then fade out face and show contact form
                                                setTimeout(() => {
                                                    const darkenOverlay = document.getElementById('game-darken-overlay');
                                                    const contactForm = document.getElementById('contact-form-container');
                                                    
                                                    // Fade out face layer
                                                    gameFace.classList.remove('floating');
                                                    gameFace.classList.add('fading-out');
                                                    
                                                    // Darken screen
                                                    if (darkenOverlay) {
                                                        darkenOverlay.classList.add('active');
                                                    }
                                                    
                                                    // Drop down contact form
                                                    if (contactForm) {
                                                        contactForm.classList.add('visible');
                                                    }
                                                }, 2500); // Wait 2.5s after face fade-in completes (1.5s + 1s additional)
                                            }, 2500); // After fade-in completes (2.5s)
                                        }, 3100); // Start after sun fade completes
                                    }
                                    
                                    // Set up ESC key listener for exiting
                                    self.setupLukemsExitListener(terminal);
                                    
                                    // Set up close button listener
                                    const closeBtn = document.getElementById('contact-close-btn');
                                    if (closeBtn) {
                                        const closeHandler = () => {
                                            closeBtn.removeEventListener('click', closeHandler);
                                            self.exitLukems(terminal);
                                        };
                                        closeBtn.addEventListener('click', closeHandler);
                                    }
                                    
                                    // Set up contact form submission handler
                                    const contactForm = document.getElementById('contact-form');
                                    if (contactForm) {
                                        // Prevent terminal from intercepting keyboard events when form is focused
                                        const formInputs = contactForm.querySelectorAll('input, textarea, button');
                                        formInputs.forEach(input => {
                                            input.addEventListener('keydown', (e) => {
                                                e.stopPropagation();
                                            });
                                            input.addEventListener('focus', () => {
                                                if (terminal && terminal.pause) {
                                                    terminal.pause();
                                                }
                                            });
                                            input.addEventListener('blur', () => {
                                                if (terminal && terminal.resume) {
                                                    terminal.resume();
                                                }
                                            });
                                        });
                                        
                                        const formSubmitHandler = async (e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            
                                            const formData = new FormData(contactForm);
                                            const submitBtn = contactForm.querySelector('.contact-submit');
                                            const originalText = submitBtn.textContent;
                                            
                                            // Disable submit button
                                            submitBtn.disabled = true;
                                            submitBtn.textContent = 'SENDING...';
                                            
                                            try {
                                                // Submit directly to Web3Forms API (bypasses PHP and avoids server-side restrictions)
                                                formData.append('access_key', '34c85119-9644-4225-80a8-38c5e2901afb');
                                                formData.append('subject', 'Contact Form Submission from lukehurd.com');
                                                formData.append('from_name', 'Luke Hurd Portfolio Contact Form');
                                                
                                                const response = await fetch('https://api.web3forms.com/submit', {
                                                    method: 'POST',
                                                    body: formData
                                                });
                                                
                                                if (!response.ok) {
                                                    const errorText = await response.text();
                                                    console.error('Web3Forms Error:', errorText);
                                                    throw new Error(`Server error: ${response.status}`);
                                                }
                                                
                                                const result = await response.json();
                                                
                                                if (result.success) {
                                                    submitBtn.textContent = 'SENT!';
                                                    submitBtn.style.background = 'rgba(0, 255, 0, 0.3)';
                                                    submitBtn.style.borderColor = 'rgba(0, 255, 0, 0.7)';
                                                    
                                                    // Reset form
                                                    contactForm.reset();
                                                    
                                                    // Reset button after 3 seconds
                                                    setTimeout(() => {
                                                        submitBtn.disabled = false;
                                                        submitBtn.textContent = originalText;
                                                        submitBtn.style.background = '';
                                                        submitBtn.style.borderColor = '';
                                                    }, 3000);
                                                } else {
                                                    submitBtn.textContent = 'ERROR';
                                                    submitBtn.style.background = 'rgba(255, 0, 0, 0.3)';
                                                    submitBtn.style.borderColor = 'rgba(255, 0, 0, 0.7)';
                                                    
                                                    setTimeout(() => {
                                                        submitBtn.disabled = false;
                                                        submitBtn.textContent = originalText;
                                                        submitBtn.style.background = '';
                                                        submitBtn.style.borderColor = '';
                                                    }, 3000);
                                                    
                                                    // Show error message
                                                    if (terminal) {
                                                        terminal.echo(result.message || 'Failed to send message.');
                                                    }
                                                }
                                            } catch (error) {
                                                submitBtn.disabled = false;
                                                submitBtn.textContent = originalText;
                                                console.error('Form submission error:', error);
                                                
                                                if (terminal) {
                                                    terminal.echo('Network error. Please check your connection and try again.');
                                                }
                                            }
                                        };
                                        
                                        contactForm.addEventListener('submit', formSubmitHandler);
                                    }
                                }, 500); // Wait for fade to black transition
                            }, 1500); // Hold on white for 1.5 seconds
                        };
                        logo.addEventListener('animationend', animationEnded, { once: true });
                    }
                }, 1600); // Wait for CRT power-on animation to complete
            }, 50);
        }, 1600); // Wait slightly longer than animation duration
        
        return 'Booting Luke Master System...';
    }
    
    // Set up keyboard listener for lukems experience
    setupLukemsExitListener(terminal) {
        const exitHandler = (e) => {
            if (e.key === 'Escape') {
                document.removeEventListener('keydown', exitHandler);
                this.exitLukems(terminal);
            }
        };
        document.addEventListener('keydown', exitHandler);
    }
    
    // Reset all lukems states to initial values
    resetLukemsStates() {
        const bootScreen = document.querySelector('.lukems-boot-screen');
        const gameScreen = document.querySelector('.lukems-game-screen');
        const logo = document.getElementById('lukems-logo');
        const overlay = document.querySelector('.lukems-overlay');
        const darkenOverlay = document.getElementById('game-darken-overlay');
        const contactForm = document.getElementById('contact-form-container');
        const gameBg = document.getElementById('game-bg');
        const gameSun = document.getElementById('game-sun');
        const gameRise = document.getElementById('game-rise');
        const gameFace = document.getElementById('game-face');
        
        // Reset boot screen elements
        if (bootScreen) {
            bootScreen.style.display = 'none';
            bootScreen.classList.remove('fading');
        }
        
        // Reset logo
        if (logo) {
            logo.style.opacity = '';
            logo.style.animation = '';
            logo.style.transition = '';
            logo.classList.remove('animating');
        }
        
        // Reset overlay
        if (overlay) {
            overlay.style.opacity = '';
            overlay.style.animation = '';
            overlay.style.transition = '';
            overlay.classList.remove('animating');
        }
        
        // Reset game screen
        if (gameScreen) {
            gameScreen.classList.remove('active');
        }
        
        // Reset game layers
        if (gameBg) {
            gameBg.style.opacity = '';
            gameBg.classList.remove('animating');
        }
        if (gameSun) {
            gameSun.style.opacity = '';
            gameSun.style.transform = '';
            gameSun.classList.remove('animating', 'floating');
        }
        if (gameRise) {
            gameRise.style.opacity = '';
            gameRise.style.transform = '';
            gameRise.classList.remove('animating');
        }
        if (gameFace) {
            gameFace.style.opacity = '';
            gameFace.style.transform = '';
            gameFace.classList.remove('animating', 'floating', 'fading-out');
            // Clear face image interval if it exists
            if (gameFace.dataset.intervalId) {
                clearInterval(parseInt(gameFace.dataset.intervalId));
                gameFace.dataset.intervalId = '';
            }
        }
        
        // Reset darken overlay
        if (darkenOverlay) {
            darkenOverlay.classList.remove('active');
        }
        
        // Reset contact form
        if (contactForm) {
            contactForm.classList.remove('visible');
        }
    }
    
    // Exit lukems experience, return to terminal
    exitLukems(terminal) {
        const switchEl = document.getElementById('switch');
        const terminalView = document.querySelector('.terminal-view');
        const lukemsView = document.querySelector('.lukems-view');
        const bootScreen = document.querySelector('.lukems-boot-screen');
        const gameScreen = document.querySelector('.lukems-game-screen');
        
        // Stop chiptune music
        try {
            this.chiptunePlayer.stop();
        } catch (error) {
            console.error('Failed to stop chiptune music:', error);
        }
        
        // Reset all states
        this.resetLukemsStates();
        
        // Power off
        this.setCRTPower(false);
        
        // Wait for power-off animation to fully complete, then switch back to terminal
        setTimeout(() => {
            lukemsView.classList.remove('active');
            terminalView.classList.add('active');
            
            // Give a moment for the view switch, then power back on
            setTimeout(() => {
                this.setCRTPower(true);
                
                // Restore terminal focus after power-on animation
                setTimeout(() => {
                    if (terminal) {
                        terminal.focus();
                    }
                }, 100);
            }, 50);
        }, 1600); // Wait slightly longer than animation duration
        
        return '';
    }
    
    // GUI App Launcher with CRT transition (launched via "about" command)
    launchGUI(terminal) {
        const switchEl = document.getElementById('switch');
        const terminalView = document.querySelector('.terminal-view');
        const testAppView = document.querySelector('.test-app-view');
        
        // Power off
        this.setCRTPower(false);
        
        // Wait for power-off animation to fully complete (1.5s), then switch views
        setTimeout(() => {
            terminalView.classList.remove('active');
            testAppView.classList.add('active');
            
            // Reset GUI to loading screen
            const loadingScreen = document.querySelector('.gui-loading');
            const biosScreen = document.getElementById('bios-boot');
            const macBootScreen = document.getElementById('mac-boot-screen');
            const desktop = document.querySelector('.gui-desktop');
            const progressBar = document.querySelector('.mac-progress-fill');
            
            // Reset all states
            loadingScreen.classList.remove('fading', 'active');
            desktop.classList.remove('active');
            if (biosScreen) {
                biosScreen.style.display = 'block';
                biosScreen.innerHTML = ''; // Clear previous content
            }
            if (macBootScreen) macBootScreen.style.display = 'none';
            const windowEl = document.getElementById('text-window');
            windowEl.style.display = 'flex';
            windowEl.classList.remove('maximized'); // Start non-maximized
            
            // Reset progress bar completely
            if (progressBar) {
                progressBar.style.width = '0%';
                progressBar.style.animation = 'none';
                void progressBar.offsetWidth;
            }
            
            // Give a moment for the view switch, then power back on
            setTimeout(() => {
                this.setCRTPower(true);
                
                // Show loading screen
                loadingScreen.classList.add('active');
                
                // Start authentic BIOS boot sequence
                this.runBIOSSequence(biosScreen, () => {
                    // After BIOS completes, show Mac boot screen
                    if (biosScreen) biosScreen.style.display = 'none';
                    if (macBootScreen) macBootScreen.style.display = 'flex';
                    
                    // Start progress bar animation
                setTimeout(() => {
                    if (progressBar) {
                            progressBar.style.animation = 'mac-loading 2.5s ease-in-out forwards';
                    }
                    }, 100);
                
                    // After loading completes, show desktop
                setTimeout(() => {
                    loadingScreen.classList.add('fading');
                    
                    setTimeout(() => {
                        loadingScreen.classList.remove('active', 'fading');
                        desktop.classList.add('active');
                        this.initializeGUI(terminal);
                        }, 500);
                    }, 3000);
                });
                
                // Set up ESC key listener for exiting
                this.setupTestAppExitListener(terminal);
            }, 50);
        }, 1600);
        
        return 'Launching GUI...';
    }
    
    // Classic Hurdle II PSACUL boot sequence (Apple II Pascal style)
    async runBIOSSequence(biosScreen, onComplete) {
        if (!biosScreen) {
            if (onComplete) onComplete();
            return;
        }
        
        const addLine = (text, delay = 0) => {
            return new Promise(resolve => {
                setTimeout(() => {
                    biosScreen.innerHTML += text + '\n';
                    biosScreen.scrollTop = biosScreen.scrollHeight;
                    resolve();
                }, delay);
            });
        };
        
        // Get current date in retro format (e.g., "17-Mar-81")
        const now = new Date();
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const retroDate = `${now.getDate()}-${months[now.getMonth()]}-${String(now.getFullYear()).slice(-2)}`;
        
        // Command line header
        await addLine('Command: E(dit, R(un, F(ile, C(omp, L(ink, X(ecute, A(ssem, ? [1.2]', 0);
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Blank lines for spacing
        await addLine('', 100);
        await addLine('', 100);
        
        // Welcome message
        await addLine('Welcome HURDLE1, to Hurdle II PSACUL 1.2', 150);
        await addLine('Based on UCSD PSACUL II.1', 120);
        await addLine(`Current date is ${retroDate}`, 120);
        
        await addLine('', 150);
        
        // System info
        await addLine('PSACUL system size is 64K', 200);
        
        await addLine('', 200);
        await addLine('', 100);
        
        // Copyright notices
        await addLine('Copyright Hurdle Computer 1979,1980,1983', 150);
        await addLine('Copyright U.C. Regents 1979', 120);
        
        // Hold for a moment before proceeding
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Complete
        if (onComplete) onComplete();
    }
    
    // Initialize GUI interactions
    initializeGUI(terminal) {
        // Mac Menu Bar handlers
        const shutdownBtn = document.getElementById('menu-shutdown');
        const terminalBtn = document.getElementById('menu-terminal');
        const closeBtn = document.getElementById('menu-close');
        const aboutBtn = document.getElementById('menu-about');
        
        // Shutdown - return to terminal
        if (shutdownBtn) {
            shutdownBtn.onclick = (e) => {
                e.preventDefault();
                this.exit(terminal);
        };
        }
        
        // Return to Terminal - also exit
        if (terminalBtn) {
            terminalBtn.onclick = (e) => {
                e.preventDefault();
                this.exit(terminal);
            };
        }
        
        // Close Window - close front window
        if (closeBtn) {
            closeBtn.onclick = (e) => {
                e.preventDefault();
                const textWindow = document.getElementById('text-window');
                const explorerWindow = document.getElementById('explorer-window');
                // Close the top/visible window
                if (textWindow && textWindow.style.display !== 'none') {
                    textWindow.style.display = 'none';
                } else if (explorerWindow && explorerWindow.style.display !== 'none') {
                    explorerWindow.style.display = 'none';
                }
            };
        }
        
        // About This Lukentosh - show about.txt
        if (aboutBtn) {
            aboutBtn.onclick = (e) => {
                e.preventDefault();
                const textWindow = document.getElementById('text-window');
                textWindow.style.display = 'flex';
                textWindow.classList.remove('minimized');
                this.bringWindowToFront(textWindow);
            };
        }
        
        // ═══════════════════════════════════════════════
        // LUKE MENU HANDLERS
        // ═══════════════════════════════════════════════
        
        // Luke's Vitals - open Luke Status to Health tab
        const lukeVitalsBtn = document.getElementById('menu-luke-vitals');
        if (lukeVitalsBtn) {
            lukeVitalsBtn.onclick = (e) => {
                e.preventDefault();
                this.openLiveDataWindow();
                if (this.liveDataManager) {
                    this.liveDataManager.switchTab('health');
                }
            };
        }
        
        // Luke's Activity - open Luke Status to Overview tab (with rings)
        const lukeActivityBtn = document.getElementById('menu-luke-activity');
        if (lukeActivityBtn) {
            lukeActivityBtn.onclick = (e) => {
                e.preventDefault();
                this.openLiveDataWindow();
                if (this.liveDataManager) {
                    this.liveDataManager.switchTab('overview');
                }
            };
        }
        
        // Luke's Devices - open Luke Status to Device tab
        const lukeDeviceBtn = document.getElementById('menu-luke-device');
        if (lukeDeviceBtn) {
            lukeDeviceBtn.onclick = (e) => {
                e.preventDefault();
                this.openLiveDataWindow();
                if (this.liveDataManager) {
                    this.liveDataManager.switchTab('device');
                }
            };
        }
        
        // Luke's Schedule - open Luke Status to Context tab
        const lukeContextBtn = document.getElementById('menu-luke-context');
        if (lukeContextBtn) {
            lukeContextBtn.onclick = (e) => {
                e.preventDefault();
                this.openLiveDataWindow();
                if (this.liveDataManager) {
                    this.liveDataManager.switchTab('context');
                }
            };
        }
        
        // Luke's Media - open Luke Status to Context tab (Now Playing)
        const lukeMediaBtn = document.getElementById('menu-luke-media');
        if (lukeMediaBtn) {
            lukeMediaBtn.onclick = (e) => {
                e.preventDefault();
                this.openLiveDataWindow();
                if (this.liveDataManager) {
                    this.liveDataManager.switchTab('context');
                }
            };
        }
        
        // Luke's Spotify - open Spotify window
        const lukeSpotifyBtn = document.getElementById('menu-luke-spotify');
        if (lukeSpotifyBtn) {
            lukeSpotifyBtn.onclick = (e) => {
                e.preventDefault();
                const spotifyWindow = document.getElementById('spotify-window');
                if (spotifyWindow) {
                    spotifyWindow.style.display = 'flex';
                    this.bringWindowToFront(spotifyWindow);
                    // Start polling when window is opened
                    if (!this.spotifyPollingStarted) {
                        this.startSpotifyPolling();
                        this.spotifyPollingStarted = true;
                    }
                }
            };
        }
        
        // Toggle Widgets visibility
        const toggleWidgetsBtn = document.getElementById('menu-toggle-widgets');
        if (toggleWidgetsBtn) {
            toggleWidgetsBtn.onclick = (e) => {
                e.preventDefault();
                this.widgetsVisible = this.widgetsVisible !== false; // Default to true
                this.widgetsVisible = !this.widgetsVisible;
                
                const widgets = document.querySelectorAll('.desktop-widget');
                widgets.forEach(w => {
                    // Preserve original display type (flex for nowplaying, block for others)
                    if (this.widgetsVisible) {
                        if (w.id === 'widget-nowplaying') {
                            // Only show if there's music playing
                            // Let livedata.js control this one
                        } else {
                            w.style.display = 'block';
                        }
                    } else {
                        w.style.display = 'none';
                    }
                });
            };
        }
        
        // Desktop icon: Lukentosh HD (file explorer)
        const myComputerIcon = document.getElementById('my-computer-icon');
        if (myComputerIcon) {
            myComputerIcon.onclick = () => {
                myComputerIcon.classList.add('selected');
            };
            myComputerIcon.ondblclick = () => {
                this.openFileExplorer();
            };
        }
        
        // Desktop icon: Luke Status (live data)
        const liveDataIcon = document.getElementById('live-data-icon');
        if (liveDataIcon) {
            liveDataIcon.onclick = () => {
                liveDataIcon.classList.add('selected');
            };
            liveDataIcon.ondblclick = () => {
                this.openLiveDataWindow();
            };
        }
        
        // Click on desktop deselects icons
        const desktopArea = document.querySelector('.desktop-area');
        if (desktopArea) {
            desktopArea.onclick = (e) => {
                if (e.target === desktopArea) {
                    document.querySelectorAll('.desktop-icon.selected').forEach(icon => {
                        icon.classList.remove('selected');
                    });
                }
            };
        }
        
        // Window interactions
        this.initializeWindowControls();
        this.initializeExplorerControls();
        this.initializeLiveDataWindow();
        this.initializeSpotifyPlayer();
        this.loadAboutContent();
        
        // Start live data polling for desktop widgets
        if (this.liveDataManager && !this.liveDataManager.isPolling) {
            this.liveDataManager.start();
        }
    }
    
    // Bring a window to front (increase z-index)
    bringWindowToFront(windowEl) {
        const allWindows = document.querySelectorAll('.mac-window');
        allWindows.forEach(w => {
            w.style.zIndex = '10';
        });
        windowEl.style.zIndex = '20';
    }
    
    // File Explorer functionality
    openFileExplorer(path = '/home/me') {
        const explorerWindow = document.getElementById('explorer-window');
        const titleText = explorerWindow.querySelector('.window-title-text');
        const itemCount = document.getElementById('explorer-item-count');
        const diskSpace = document.getElementById('explorer-disk-space');
        
        // Show the explorer window (non-maximized for Mac style)
        explorerWindow.style.display = 'flex';
        explorerWindow.classList.remove('minimized', 'maximized');
        
        // Position it nicely if not already positioned
        if (!explorerWindow.style.top) {
            explorerWindow.style.top = '80px';
            explorerWindow.style.left = '100px';
            explorerWindow.style.width = '450px';
            explorerWindow.style.height = '350px';
        }
        
        // Set current path
        this.explorerPath = path;
        
        // Update window title
        const displayPath = path === '/home/me' ? 'Lukentosh HD' : path.split('/').pop();
        titleText.textContent = displayPath;
        
        // Bring to front
        this.bringWindowToFront(explorerWindow);
        
        // Load directory contents
        this.loadExplorerDirectory(path);
    }
    
    loadExplorerDirectory(path) {
        const content = document.getElementById('explorer-content');
        const itemCount = document.getElementById('explorer-item-count');
        const diskSpace = document.getElementById('explorer-disk-space');
        
        // Get directory from filesystem
        const dir = this.fs.getItemAtPath(path);
        
        if (!dir || dir.type !== 'directory') {
            content.innerHTML = '<div class="explorer-error">Cannot display folder</div>';
            if (itemCount) itemCount.textContent = 'Error';
            return;
        }
        
        // Clear content
        content.innerHTML = '';
        
        // Add "up" button if not at root
        if (path !== '/' && path !== '/home/me') {
            const upButton = this.createExplorerItem({
                name: '..',
                type: 'directory',
                icon: '📂'
            }, true);
            content.appendChild(upButton);
        }
        
        // Get items and sort (directories first, then files)
        const items = Object.keys(dir.contents).map(key => {
            const item = dir.contents[key];
            const displayName = key.startsWith('_user_') ? key.substring(6) : key;
            return {
                key: key,
                name: displayName,
                type: item.type,
                item: item
            };
        }).sort((a, b) => {
            if (a.type === b.type) return a.name.localeCompare(b.name);
            return a.type === 'directory' ? -1 : 1;
        });
        
        // Create explorer items
        items.forEach(({name, type, item}) => {
            const icon = this.getFileIcon(name, type);
            const explorerItem = this.createExplorerItem({name, type, icon}, false);
            content.appendChild(explorerItem);
        });
        
        // Update Mac-style details bar
        if (itemCount) {
            itemCount.textContent = `${items.length} item${items.length !== 1 ? 's' : ''}`;
        }
        if (diskSpace) {
            diskSpace.textContent = '32K available';
            }
    }
    
    createExplorerItem({name, type, icon}, isUpButton = false) {
        const item = document.createElement('div');
        item.className = 'explorer-item';
        
        const itemIcon = document.createElement('div');
        itemIcon.className = 'explorer-item-icon';
        itemIcon.textContent = icon;
        
        const itemName = document.createElement('div');
        itemName.className = 'explorer-item-name';
        itemName.textContent = name;
        
        item.appendChild(itemIcon);
        item.appendChild(itemName);
        
        // Double-click handler
        item.ondblclick = () => {
            if (isUpButton) {
                // Go up one directory
                const parts = this.explorerPath.split('/').filter(p => p);
                parts.pop();
                const newPath = parts.length > 0 ? '/' + parts.join('/') : '/';
                this.openFileExplorer(newPath);
            } else if (type === 'directory') {
                // Navigate into directory
                const newPath = this.explorerPath === '/' ? '/' + name : this.explorerPath + '/' + name;
                this.openFileExplorer(newPath);
            } else {
                // Open file
                this.openFileInViewer(name);
            }
        };
        
        return item;
    }
    
    getFileIcon(name, type) {
        if (type === 'directory') return '📁';
        
        // File extension detection
        const ext = name.split('.').pop().toLowerCase();
        const iconMap = {
            'txt': '📄',
            'md': '📝',
            'jpg': '🖼️',
            'jpeg': '🖼️',
            'png': '🖼️',
            'gif': '🖼️',
            'mp3': '🎵',
            'm4a': '🎵',
            'wav': '🎵',
            'mp4': '🎬',
            'zip': '📦',
            'tar': '📦',
            'gz': '📦',
            'url': '🔗',
            'pdf': '📕',
            'dmg': '💿',
            'js': '📜',
            'json': '📜',
            'html': '🌐',
            'css': '🎨'
        };
        
        return iconMap[ext] || '📄';
    }
    
    openFileInViewer(filename) {
        const filePath = this.explorerPath === '/' ? '/' + filename : this.explorerPath + '/' + filename;
        const file = this.fs.getItemAtPath(filePath);
        
        if (!file || file.type !== 'file') return;
        
        // Open in the text window
        const textWindow = document.getElementById('text-window');
        const titleText = textWindow.querySelector('.window-title-text');
        const content = textWindow.querySelector('.window-content');
        
        textWindow.style.display = 'flex';
        textWindow.classList.remove('minimized');
        textWindow.classList.add('maximized');
        
        titleText.textContent = filename;
        content.innerHTML = `<pre>${this.escapeHtml(file.content)}</pre>`;
    }
    
    initializeExplorerControls() {
        const explorerWindow = document.getElementById('explorer-window');
        const header = document.getElementById('explorer-window-header');
        const closeBtn = document.getElementById('explorer-window-close');
        const maxBtn = document.getElementById('explorer-window-max');
        const resizeHandle = document.getElementById('explorer-window-resize');
        
        // Explorer window state
        this.explorerWindowState = {
            maximized: false,
            prevRect: { top: 80, left: 100, width: 450, height: 350 }
        };
        
        // Close button - hide window
        if (closeBtn) {
            closeBtn.onclick = (e) => {
            e.stopPropagation();
                explorerWindow.style.display = 'none';
        };
        }
        
        // Max/resize button - toggle maximize
        if (maxBtn) {
        maxBtn.onclick = (e) => {
            e.stopPropagation();
                if (this.explorerWindowState.maximized) {
                    // Restore window
                    explorerWindow.classList.remove('maximized');
                    this.explorerWindowState.maximized = false;
                    explorerWindow.style.top = this.explorerWindowState.prevRect.top + 'px';
                    explorerWindow.style.left = this.explorerWindowState.prevRect.left + 'px';
                    explorerWindow.style.width = this.explorerWindowState.prevRect.width + 'px';
                    explorerWindow.style.height = this.explorerWindowState.prevRect.height + 'px';
            } else {
                    // Save current position and maximize
                    this.explorerWindowState.prevRect = {
                        top: explorerWindow.offsetTop,
                        left: explorerWindow.offsetLeft,
                        width: explorerWindow.offsetWidth,
                        height: explorerWindow.offsetHeight
                    };
                    explorerWindow.classList.add('maximized');
                    this.explorerWindowState.maximized = true;
                }
            };
        }
        
        // Make window draggable
        if (header) {
            this.makeWindowDraggable(explorerWindow, header);
        }
        
        // Make window resizable
        if (resizeHandle) {
            this.makeWindowResizable(explorerWindow, resizeHandle);
            }
        
        // Click on window brings it to front
        explorerWindow.onmousedown = () => {
            this.bringWindowToFront(explorerWindow);
        };
    }
    
    initializeWindowControls() {
        const windowEl = document.getElementById('text-window');
        const header = document.getElementById('text-window-header');
        const maxBtn = document.getElementById('text-window-max');
        const closeBtn = document.getElementById('text-window-close');
        const resizeHandle = document.getElementById('text-window-resize');
        const desktopArea = document.querySelector('.desktop-area');
        
        // Window state for text window
        this.textWindowState = {
            maximized: false,
            prevRect: { top: 50, left: 50, width: 700, height: 500 }
        };
        
        // Initialize window as non-maximized
        windowEl.classList.remove('minimized', 'maximized');
        windowEl.style.display = 'flex';
        windowEl.style.top = '50px';
        windowEl.style.left = '130px'; // Offset to reveal desktop widgets
        windowEl.style.width = '700px';
        windowEl.style.height = '500px';
        
        // Close button - hide window
        if (closeBtn) {
        closeBtn.onclick = (e) => {
            e.stopPropagation();
                windowEl.style.display = 'none';
            };
        }
        
        // Max/resize button - toggle maximize
        if (maxBtn) {
            maxBtn.onclick = (e) => {
                e.stopPropagation();
                if (this.textWindowState.maximized) {
                    // Restore window
                    windowEl.classList.remove('maximized');
                    this.textWindowState.maximized = false;
                    windowEl.style.top = this.textWindowState.prevRect.top + 'px';
                    windowEl.style.left = this.textWindowState.prevRect.left + 'px';
                    windowEl.style.width = this.textWindowState.prevRect.width + 'px';
                    windowEl.style.height = this.textWindowState.prevRect.height + 'px';
                } else {
                    // Save current position and maximize
                    this.textWindowState.prevRect = {
                        top: windowEl.offsetTop,
                        left: windowEl.offsetLeft,
                        width: windowEl.offsetWidth,
                        height: windowEl.offsetHeight
                    };
                    windowEl.classList.add('maximized');
                    this.textWindowState.maximized = true;
                }
            };
        }
        
        // Make window draggable
        this.makeWindowDraggable(windowEl, header);
        
        // Make window resizable
        if (resizeHandle) {
            this.makeWindowResizable(windowEl, resizeHandle);
        }
        
        // Click on window brings it to front
        windowEl.onmousedown = () => {
            this.bringWindowToFront(windowEl);
        };
    }
    
    // Make a window draggable by its title bar
    makeWindowDraggable(windowEl, header) {
        let isDragging = false;
        let dragStartX = 0;
        let dragStartY = 0;
        let windowStartX = 0;
        let windowStartY = 0;
        
        const onMouseMove = (e) => {
            if (!isDragging) return;
            const dx = e.clientX - dragStartX;
            const dy = e.clientY - dragStartY;
            windowEl.style.top = Math.max(34, windowStartY + dy) + 'px'; // Keep below menu bar
            windowEl.style.left = windowStartX + dx + 'px';
        };
        
        const endDrag = () => {
            isDragging = false;
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', endDrag);
        };
        
        header.onmousedown = (e) => {
            // Don't drag if clicking on buttons
            if (e.target.closest('button')) return;
            // Don't drag if maximized
            if (windowEl.classList.contains('maximized')) return;
            
            isDragging = true;
            dragStartX = e.clientX;
            dragStartY = e.clientY;
            windowStartX = windowEl.offsetLeft;
            windowStartY = windowEl.offsetTop;
            
            this.bringWindowToFront(windowEl);
            
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', endDrag);
            
            e.preventDefault();
        };
    }
    
    // Make a window resizable by its resize handle
    makeWindowResizable(windowEl, resizeHandle) {
        let isResizing = false;
        let resizeStartX = 0;
        let resizeStartY = 0;
        let startWidth = 0;
        let startHeight = 0;
        
        const onMouseMove = (e) => {
            if (!isResizing) return;
            const dx = e.clientX - resizeStartX;
            const dy = e.clientY - resizeStartY;
            const newWidth = Math.max(200, startWidth + dx);
            const newHeight = Math.max(150, startHeight + dy);
            windowEl.style.width = newWidth + 'px';
            windowEl.style.height = newHeight + 'px';
        };
        
        const endResize = () => {
            isResizing = false;
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', endResize);
        };
        
        resizeHandle.onmousedown = (e) => {
            // Don't resize if maximized
            if (windowEl.classList.contains('maximized')) return;
            
            isResizing = true;
            resizeStartX = e.clientX;
            resizeStartY = e.clientY;
            startWidth = windowEl.offsetWidth;
            startHeight = windowEl.offsetHeight;
            
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', endResize);
            
            e.preventDefault();
            e.stopPropagation();
        };
    }
    
    // ==========================================
    // LIVE DATA WINDOW
    // ==========================================
    
    // Open the Live Data window
    openLiveDataWindow() {
        const windowEl = document.getElementById('livedata-window');
        if (!windowEl) return;
        
        // Show the window
        windowEl.style.display = 'flex';
        windowEl.classList.remove('minimized', 'maximized');
        
        // Position if not already set
        if (!this.liveDataWindowInitialized) {
            windowEl.style.top = '80px';
            windowEl.style.left = '300px';
            windowEl.style.width = '380px';
            windowEl.style.height = '520px';
            this.liveDataWindowInitialized = true;
        }
        
        // Bring to front
        this.bringWindowToFront(windowEl);
        
        // Start polling if not already
        if (this.liveDataManager && !this.liveDataManager.isPolling) {
            this.liveDataManager.start();
        }
    }
    
    // Initialize Live Data window controls
    initializeLiveDataWindow() {
        const windowEl = document.getElementById('livedata-window');
        const header = document.getElementById('livedata-window-header');
        const closeBtn = document.getElementById('livedata-window-close');
        const maxBtn = document.getElementById('livedata-window-max');
        const resizeHandle = document.getElementById('livedata-window-resize');
        
        if (!windowEl) return;
        
        // Window state
        this.liveDataWindowState = {
            maximized: false,
            prevRect: { top: 80, left: 300, width: 380, height: 520 }
        };
        
        // Close button
        if (closeBtn) {
            closeBtn.onclick = (e) => {
                e.stopPropagation();
                windowEl.style.display = 'none';
                // Optionally stop polling when closed to save resources
                // if (this.liveDataManager) this.liveDataManager.stop();
            };
        }
        
        // Maximize button
        if (maxBtn) {
            maxBtn.onclick = (e) => {
                e.stopPropagation();
                
                if (this.liveDataWindowState.maximized) {
                    // Restore
                    windowEl.classList.remove('maximized');
                    windowEl.style.top = this.liveDataWindowState.prevRect.top + 'px';
                    windowEl.style.left = this.liveDataWindowState.prevRect.left + 'px';
                    windowEl.style.width = this.liveDataWindowState.prevRect.width + 'px';
                    windowEl.style.height = this.liveDataWindowState.prevRect.height + 'px';
                    this.liveDataWindowState.maximized = false;
                } else {
                    // Save current rect
                    this.liveDataWindowState.prevRect = {
                        top: windowEl.offsetTop,
                        left: windowEl.offsetLeft,
                        width: windowEl.offsetWidth,
                        height: windowEl.offsetHeight
                    };
                    // Maximize
                    windowEl.classList.add('maximized');
                    this.liveDataWindowState.maximized = true;
                }
            };
        }
        
        // Draggable header
        if (header) {
            let isDragging = false;
            let dragStartX, dragStartY, windowStartX, windowStartY;
            
            header.onmousedown = (e) => {
                if (e.target.tagName === 'BUTTON' || this.liveDataWindowState.maximized) return;
                
                isDragging = true;
                dragStartX = e.clientX;
                dragStartY = e.clientY;
                windowStartX = windowEl.offsetLeft;
                windowStartY = windowEl.offsetTop;
                
                this.bringWindowToFront(windowEl);
                
                const onMouseMove = (e) => {
                    if (!isDragging) return;
                    const deltaX = e.clientX - dragStartX;
                    const deltaY = e.clientY - dragStartY;
                    windowEl.style.left = (windowStartX + deltaX) + 'px';
                    windowEl.style.top = (windowStartY + deltaY) + 'px';
                };
                
                const onMouseUp = () => {
                    isDragging = false;
                    document.removeEventListener('mousemove', onMouseMove);
                    document.removeEventListener('mouseup', onMouseUp);
                };
                
                document.addEventListener('mousemove', onMouseMove);
                document.addEventListener('mouseup', onMouseUp);
            };
        }
        
        // Resizable
        if (resizeHandle) {
            let isResizing = false;
            let resizeStartX, resizeStartY, startWidth, startHeight;
            
            resizeHandle.onmousedown = (e) => {
                isResizing = true;
                resizeStartX = e.clientX;
                resizeStartY = e.clientY;
                startWidth = windowEl.offsetWidth;
                startHeight = windowEl.offsetHeight;
                
                const onMouseMove = (e) => {
                    if (!isResizing) return;
                    const deltaX = e.clientX - resizeStartX;
                    const deltaY = e.clientY - resizeStartY;
                    windowEl.style.width = Math.max(300, startWidth + deltaX) + 'px';
                    windowEl.style.height = Math.max(300, startHeight + deltaY) + 'px';
                };
                
                const endResize = () => {
                    isResizing = false;
                    document.removeEventListener('mousemove', onMouseMove);
                    document.removeEventListener('mouseup', endResize);
                };
                
                document.addEventListener('mousemove', onMouseMove);
                document.addEventListener('mouseup', endResize);
                
                e.preventDefault();
                e.stopPropagation();
            };
        }
        
        // Focus when clicked
        windowEl.onclick = () => {
            this.bringWindowToFront(windowEl);
        };
    }
    
    // Set the live data manager reference
    setLiveDataManager(manager) {
        this.liveDataManager = manager;
    }
    
    // Initialize Spotify Player window
    initializeSpotifyPlayer() {
        const windowEl = document.getElementById('spotify-window');
        const header = document.getElementById('spotify-window-header');
        const maxBtn = document.getElementById('spotify-window-max');
        const closeBtn = document.getElementById('spotify-window-close');
        
        if (!windowEl) return;
        
        // Hide Spotify window by default (open via Luke menu)
        windowEl.style.display = 'none';
        windowEl.style.top = '80px';
        windowEl.style.left = '420px';
        windowEl.style.width = '320px';
        windowEl.style.height = 'auto';
        
        // State tracking
        this.spotifyState = {
            isPlaying: false,
            shuffle: false,
            repeat: 'off',
            volume: 50,
            duration: 0,
            progress: 0,
            deviceId: null
        };
        
        // Window state
        this.spotifyWindowState = {
            maximized: false,
            prevRect: { top: 80, left: 420, width: 320, height: 500 }
        };
        
        // Close button
        if (closeBtn) {
            closeBtn.onclick = (e) => {
                e.stopPropagation();
                windowEl.style.display = 'none';
                this.stopSpotifyPolling();
            };
        }
        
        // Maximize button
        if (maxBtn) {
            maxBtn.onclick = (e) => {
                e.stopPropagation();
                if (this.spotifyWindowState.maximized) {
                    windowEl.classList.remove('maximized');
                    this.spotifyWindowState.maximized = false;
                    windowEl.style.top = this.spotifyWindowState.prevRect.top + 'px';
                    windowEl.style.left = this.spotifyWindowState.prevRect.left + 'px';
                    windowEl.style.width = this.spotifyWindowState.prevRect.width + 'px';
                    windowEl.style.height = this.spotifyWindowState.prevRect.height + 'px';
                } else {
                    this.spotifyWindowState.prevRect = {
                        top: windowEl.offsetTop,
                        left: windowEl.offsetLeft,
                        width: windowEl.offsetWidth,
                        height: windowEl.offsetHeight
                    };
                    windowEl.classList.add('maximized');
                    this.spotifyWindowState.maximized = true;
                }
            };
        }
        
        // Make window draggable
        this.makeWindowDraggable(windowEl, header);
        
        // Initialize controls
        this.initializeSpotifyControls();
        
        // Don't start polling until window is opened (saves resources)
        // Polling will start when user opens via Luke menu
        
        // Bring to front on click
        windowEl.addEventListener('mousedown', () => {
            this.bringWindowToFront(windowEl);
        });
    }
    
    initializeSpotifyControls() {
        // Play/Pause
        const playBtn = document.getElementById('spotify-play');
        if (playBtn) {
            playBtn.onclick = () => this.spotifyControl(this.spotifyState.isPlaying ? 'pause' : 'play');
        }
        
        // Next/Previous
        const nextBtn = document.getElementById('spotify-next');
        const prevBtn = document.getElementById('spotify-prev');
        if (nextBtn) nextBtn.onclick = () => this.spotifyControl('next');
        if (prevBtn) prevBtn.onclick = () => this.spotifyControl('previous');
        
        // Shuffle
        const shuffleBtn = document.getElementById('spotify-shuffle');
        if (shuffleBtn) {
            shuffleBtn.onclick = () => {
                const newState = !this.spotifyState.shuffle;
                this.spotifyControl('shuffle', { state: newState });
            };
        }
        
        // Repeat
        const repeatBtn = document.getElementById('spotify-repeat');
        if (repeatBtn) {
            repeatBtn.onclick = () => {
                const states = ['off', 'context', 'track'];
                const currentIndex = states.indexOf(this.spotifyState.repeat);
                const newState = states[(currentIndex + 1) % 3];
                this.spotifyControl('repeat', { state: newState });
            };
        }
        
        // Volume
        const volumeSlider = document.getElementById('spotify-volume');
        const volumeValue = document.getElementById('spotify-volume-value');
        if (volumeSlider) {
            volumeSlider.oninput = () => {
                if (volumeValue) volumeValue.textContent = volumeSlider.value + '%';
            };
            volumeSlider.onchange = () => {
                this.spotifyControl('volume', { volume: volumeSlider.value });
            };
        }
        
        // Progress bar seek
        const progressBar = document.getElementById('spotify-progress-bar');
        if (progressBar) {
            progressBar.onclick = (e) => {
                if (this.spotifyState.duration <= 0) return;
                const rect = progressBar.getBoundingClientRect();
                const percent = (e.clientX - rect.left) / rect.width;
                const position = Math.round(percent * this.spotifyState.duration);
                this.spotifyControl('seek', { position_ms: position });
            };
        }
        
        // Search
        const searchInput = document.getElementById('spotify-search-input');
        const searchBtn = document.getElementById('spotify-search-btn');
        if (searchInput && searchBtn) {
            searchBtn.onclick = () => this.spotifySearch(searchInput.value);
            searchInput.onkeypress = (e) => {
                if (e.key === 'Enter') this.spotifySearch(searchInput.value);
            };
        }
        
        // Refresh queue
        const refreshQueue = document.getElementById('spotify-refresh-queue');
        if (refreshQueue) {
            refreshQueue.onclick = () => this.updateSpotifyQueue();
        }
    }
    
    async spotifyControl(action, params = {}) {
        try {
            let url = `/spotify-api.php?action=${action}`;
            
            // Always include device_id if we have one (fixes "No active device" errors)
            if (this.spotifyState.deviceId) {
                url += `&device_id=${encodeURIComponent(this.spotifyState.deviceId)}`;
            }
            
            for (const [key, value] of Object.entries(params)) {
                url += `&${key}=${encodeURIComponent(value)}`;
            }
            
            const response = await fetch(url);
            const data = await response.json();
            
            if (data.error) {
                if (data.error === 'rate_limited') {
                    this.showSpotifyToast('Slow down! Wait a moment.');
                } else {
                    console.error('Spotify control error:', data.message);
                    this.showSpotifyToast('Command failed - try again');
                }
                return;
            }
            
            // Update immediately after control action
            setTimeout(() => this.updateSpotifyPlayer(), 500);
            
        } catch (error) {
            console.error('Spotify control failed:', error);
        }
    }
    
    async spotifySearch(query) {
        if (!query.trim()) return;
        
        const resultsEl = document.getElementById('spotify-search-results');
        if (!resultsEl) return;
        
        resultsEl.innerHTML = '<div class="spotify-search-empty">Searching...</div>';
        
        try {
            const response = await fetch(`/spotify-api.php?action=search&q=${encodeURIComponent(query)}`);
            const data = await response.json();
            
            if (data.error || !data.results || data.results.length === 0) {
                resultsEl.innerHTML = '<div class="spotify-search-empty">No results found</div>';
                return;
            }
            
            resultsEl.innerHTML = data.results.map(track => `
                <div class="spotify-search-item" data-uri="${track.uri}">
                    <div class="spotify-search-item-art">
                        ${track.album_art_small ? `<img src="${track.album_art_small}" alt="">` : ''}
                    </div>
                    <div class="spotify-search-item-info">
                        <div class="spotify-search-item-name">${this.escapeHtml(track.name)}</div>
                        <div class="spotify-search-item-artist">${this.escapeHtml(track.artists.join(', '))}</div>
                    </div>
                    <div class="spotify-search-item-add">+</div>
                </div>
            `).join('');
            
            // Add click handlers
            resultsEl.querySelectorAll('.spotify-search-item').forEach(item => {
                item.onclick = () => this.spotifyAddToQueue(item.dataset.uri, item.querySelector('.spotify-search-item-name').textContent);
            });
            
        } catch (error) {
            resultsEl.innerHTML = '<div class="spotify-search-empty">Search failed</div>';
        }
    }
    
    async spotifyAddToQueue(uri, trackName) {
        try {
            let url = `/spotify-api.php?action=queue-add&uri=${encodeURIComponent(uri)}`;
            
            // Include device_id if we have one
            if (this.spotifyState.deviceId) {
                url += `&device_id=${encodeURIComponent(this.spotifyState.deviceId)}`;
            }
            
            const response = await fetch(url);
            const data = await response.json();
            
            if (data.error) {
                this.showSpotifyToast('Failed to add to queue');
                console.error('Queue add error:', data.message);
                return;
            }
            
            this.showSpotifyToast(`Added: ${trackName}`);
            
            // Clear search and refresh queue
            document.getElementById('spotify-search-input').value = '';
            document.getElementById('spotify-search-results').innerHTML = '';
            setTimeout(() => this.updateSpotifyQueue(), 1000);
            
        } catch (error) {
            this.showSpotifyToast('Failed to add to queue');
        }
    }
    
    showSpotifyToast(message) {
        const existing = document.querySelector('.spotify-toast');
        if (existing) existing.remove();
        
        const toast = document.createElement('div');
        toast.className = 'spotify-toast';
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => toast.remove(), 3000);
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    startSpotifyPolling() {
        this.updateSpotifyPlayer();
        this.updateSpotifyQueue();
        
        // Poll now playing every 5 seconds
        this.spotifyPollInterval = setInterval(() => {
            this.updateSpotifyPlayer();
        }, 5000);
        
        // Poll queue every 15 seconds
        this.spotifyQueueInterval = setInterval(() => {
            this.updateSpotifyQueue();
        }, 15000);
    }
    
    stopSpotifyPolling() {
        if (this.spotifyPollInterval) {
            clearInterval(this.spotifyPollInterval);
            this.spotifyPollInterval = null;
        }
        if (this.spotifyQueueInterval) {
            clearInterval(this.spotifyQueueInterval);
            this.spotifyQueueInterval = null;
        }
    }
    
    async updateSpotifyPlayer() {
        const trackName = document.getElementById('spotify-track-name');
        const artistName = document.getElementById('spotify-artist-name');
        const albumName = document.getElementById('spotify-album-name');
        const albumImg = document.getElementById('spotify-album-img');
        const noMusic = document.getElementById('spotify-no-music');
        const progressFill = document.getElementById('spotify-progress-fill');
        const currentTime = document.getElementById('spotify-current-time');
        const totalTime = document.getElementById('spotify-total-time');
        const playIcon = document.getElementById('spotify-play-icon');
        const shuffleBtn = document.getElementById('spotify-shuffle');
        const repeatBtn = document.getElementById('spotify-repeat');
        const volumeSlider = document.getElementById('spotify-volume');
        const volumeValue = document.getElementById('spotify-volume-value');
        const deviceEl = document.getElementById('spotify-device');
        
        if (!trackName) return;
        
        try {
            const response = await fetch('/spotify-api.php?action=now-playing');
            const data = await response.json();
            
            if (data.error) {
                if (data.error === 'nothing_playing') {
                    this.showNotPlaying(trackName, artistName, albumName, albumImg, noMusic, progressFill, currentTime, totalTime, deviceEl);
                    return;
                }
                if (data.error === 'not_authenticated') {
                    trackName.textContent = 'Spotify not connected';
                    trackName.classList.add('idle');
                    artistName.textContent = 'Authorization needed';
                    albumName.textContent = 'Contact Luke to reconnect';
                    if (deviceEl) {
                        deviceEl.innerHTML = '<span class="spotify-status-dot offline"></span><span>Not authenticated</span>';
                    }
                    return;
                }
                return;
            }
            
            // Update state
            this.spotifyState.isPlaying = data.is_playing;
            this.spotifyState.shuffle = data.shuffle_state;
            this.spotifyState.repeat = data.repeat_state;
            this.spotifyState.duration = data.track.duration_ms;
            this.spotifyState.progress = data.track.progress_ms;
            if (data.device) {
                this.spotifyState.volume = data.device.volume;
                this.spotifyState.deviceId = data.device.id;
            }
            
            // Update UI
            const track = data.track;
            trackName.textContent = track.name;
            trackName.classList.remove('idle');
            artistName.textContent = track.artists.join(', ');
            albumName.textContent = track.album;
            
            if (track.album_art_small) {
                if (albumImg.src !== track.album_art_small) {
                    albumImg.src = track.album_art_small;
                }
                albumImg.onload = () => {
                    albumImg.classList.add('loaded');
                    if (noMusic) noMusic.style.display = 'none';
                };
            }
            
            // Progress
            const progress = track.duration_ms > 0 ? (track.progress_ms / track.duration_ms) * 100 : 0;
            progressFill.style.width = progress + '%';
            currentTime.textContent = this.formatSpotifyTime(track.progress_ms);
            totalTime.textContent = this.formatSpotifyTime(track.duration_ms);
            
            // Play/Pause icon
            if (playIcon) {
                playIcon.innerHTML = data.is_playing ? '&#10074;&#10074;' : '&#9654;';
            }
            
            // Shuffle button
            if (shuffleBtn) {
                shuffleBtn.classList.toggle('active', data.shuffle_state);
            }
            
            // Repeat button
            if (repeatBtn) {
                repeatBtn.classList.toggle('active', data.repeat_state !== 'off');
                repeatBtn.querySelector('span').innerHTML = data.repeat_state === 'track' ? '&#128257;' : '&#8635;';
            }
            
            // Volume
            if (volumeSlider && data.device) {
                volumeSlider.value = data.device.volume;
                if (volumeValue) volumeValue.textContent = data.device.volume + '%';
            }
            
            // Device info
            if (deviceEl && data.device) {
                const dotClass = data.is_playing ? 'playing' : 'paused';
                const statusText = data.is_playing ? 'Playing' : 'Paused';
                deviceEl.innerHTML = `<span class="spotify-status-dot ${dotClass}"></span><span>${statusText} on ${data.device.name}</span>`;
            }
            
        } catch (error) {
            console.error('Spotify update error:', error);
            if (deviceEl) {
                deviceEl.innerHTML = '<span class="spotify-status-dot offline"></span><span>Error</span>';
            }
        }
    }
    
    showNotPlaying(trackName, artistName, albumName, albumImg, noMusic, progressFill, currentTime, totalTime, deviceEl) {
        albumImg.classList.remove('loaded');
        if (noMusic) {
            noMusic.style.display = 'flex';
            noMusic.innerHTML = '<div class="spotify-icon">&#9835;</div><div>Idle</div>';
        }
        trackName.textContent = 'Nothing playing right now';
        trackName.classList.add('idle');
        artistName.textContent = 'Luke is away from Spotify';
        albumName.textContent = 'Check back later!';
        progressFill.style.width = '0%';
        currentTime.textContent = '--:--';
        totalTime.textContent = '--:--';
        if (deviceEl) {
            deviceEl.innerHTML = '<span class="spotify-status-dot offline"></span><span>No active device</span>';
        }
    }
    
    async updateSpotifyQueue() {
        const queueEl = document.getElementById('spotify-queue');
        if (!queueEl) return;
        
        try {
            const response = await fetch('/spotify-api.php?action=queue');
            const data = await response.json();
            
            if (data.error || !data.queue || data.queue.length === 0) {
                queueEl.innerHTML = '<div class="spotify-queue-empty">No tracks in queue</div>';
                return;
            }
            
            let html = '';
            
            // Currently playing
            if (data.currently_playing) {
                html += `
                    <div class="spotify-queue-item now-playing">
                        <div class="spotify-queue-item-art">
                            ${data.currently_playing.album_art_small ? `<img src="${data.currently_playing.album_art_small}" alt="">` : ''}
                        </div>
                        <div class="spotify-queue-item-info">
                            <div class="spotify-queue-item-name">${this.escapeHtml(data.currently_playing.name)}</div>
                            <div class="spotify-queue-item-artist">${this.escapeHtml(data.currently_playing.artists.join(', '))}</div>
                        </div>
                        <div class="spotify-queue-item-now">NOW</div>
                    </div>
                `;
            }
            
            // Queue
            data.queue.forEach((track, i) => {
                html += `
                    <div class="spotify-queue-item">
                        <div class="spotify-queue-item-art">
                            ${track.album_art_small ? `<img src="${track.album_art_small}" alt="">` : ''}
                        </div>
                        <div class="spotify-queue-item-info">
                            <div class="spotify-queue-item-name">${this.escapeHtml(track.name)}</div>
                            <div class="spotify-queue-item-artist">${this.escapeHtml(track.artists.join(', '))}</div>
                        </div>
                    </div>
                `;
            });
            
            queueEl.innerHTML = html;
            
        } catch (error) {
            queueEl.innerHTML = '<div class="spotify-queue-empty">Failed to load queue</div>';
        }
    }
    
    formatSpotifyTime(ms) {
        if (!ms) return '0:00';
        const seconds = Math.floor(ms / 1000);
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return mins + ':' + secs.toString().padStart(2, '0');
    }
    
    // Clock removed - Mac System 6 doesn't have a taskbar clock
    
    async loadAboutContent() {
        const contentEl = document.querySelector('#text-window .window-content');
        if (!contentEl) {
            return;
        }
        contentEl.innerHTML = '<pre>Loading document...</pre>';
        try {
            const text = await this.fetchCommandText('about');
            const formattedText = this.parseTerminalLinks(text);
            contentEl.innerHTML = `<pre>${formattedText}</pre>`;
        } catch (error) {
            contentEl.innerHTML = `<pre>Failed to load document: ${error.message}</pre>`;
        }
    }
    
    parseTerminalLinks(text) {
        // Parse jQuery Terminal link format: [[!;;;;url]text]
        // Convert to HTML: <a href="url" target="_blank">text</a>
        
        // Match [[!;;;;url]text] pattern
        // The actual format is: [[!;;;;url]text] (only ONE closing bracket at the end!)
        // Pattern: [[!;;;;  (url)  ]  (text)  ]
        let linkRegex = /\[\[!;;;;([^\]]+)\]([^\]]+)\]/g;
        
        // First, find all matches to verify they exist
        const matches = [];
        // Reset regex lastIndex
        linkRegex.lastIndex = 0;
        let match;
        while ((match = linkRegex.exec(text)) !== null) {
            matches.push({
                fullMatch: match[0],
                url: match[1],
                text: match[2],
                index: match.index
            });
        }
        
        // Process in reverse order to preserve indices
        let html = text;
        for (let i = matches.length - 1; i >= 0; i--) {
            const link = matches[i];
            const safeUrl = this.escapeHtml(link.url);
            const safeText = this.escapeHtml(link.text);
            const linkHtml = `__LINK_${i}__`;
            html = html.substring(0, link.index) + linkHtml + html.substring(link.index + link.fullMatch.length);
            // Store the actual link HTML for later
            matches[i].linkHtml = `<a href="${safeUrl}" target="_blank">${safeText}</a>`;
        }
        
        // Now escape all HTML
        html = this.escapeHtml(html);
        
        // Restore links (unescape the placeholders and replace with actual links)
        for (let i = 0; i < matches.length; i++) {
            const placeholder = this.escapeHtml(`__LINK_${i}__`);
            html = html.replace(placeholder, matches[i].linkHtml);
        }
        
        return html;
    }
    
    async fetchCommandText(command, args = []) {
        try {
            const response = await fetch('/terminal.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ command, args })
            });
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            const text = await response.text();
            return text;
        } catch (error) {
            throw error;
        }
    }

    escapeHtml(str) {
        return str.replace(/[&<>"']/g, (char) => {
            const map = {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            };
            return map[char];
        });
    }
    
    // Set up keyboard listener for test app
    setupTestAppExitListener(terminal) {
        const exitHandler = (e) => {
            if (e.key === 'Escape') {
                document.removeEventListener('keydown', exitHandler);
                this.exit(terminal);
            }
        };
        document.addEventListener('keydown', exitHandler);
    }
    
    // Exit test app, return to terminal
    exit(terminal) {
        const switchEl = document.getElementById('switch');
        const terminalView = document.querySelector('.terminal-view');
        const testAppView = document.querySelector('.test-app-view');
        const shuttingDownScreen = document.querySelector('.gui-shutting-down');
        const desktop = document.querySelector('.gui-desktop');
        const loadingScreen = document.querySelector('.gui-loading');
        
        // Hide desktop and loading screen, show shutting down screen
        desktop.classList.remove('active');
        loadingScreen.classList.remove('active', 'fading');
        shuttingDownScreen.classList.add('active');
        
        // Wait 1.5 seconds showing "Shutting Down" screen
        setTimeout(() => {
            // Reset window state for next launch
            this.resetWindowState();
            
            // Hide shutting down screen
            shuttingDownScreen.classList.remove('active');
            
            // Power off
            this.setCRTPower(false);
            
            // Wait for power-off animation to fully complete, then switch back to terminal
            setTimeout(() => {
                testAppView.classList.remove('active');
                terminalView.classList.add('active');
                
                // Give a moment for the view switch, then power back on
                setTimeout(() => {
                    this.setCRTPower(true);
                    
                    // Restore terminal focus after power-on animation
                    setTimeout(() => {
                        if (terminal) {
                            terminal.focus();
                        }
                    }, 100);
                }, 50);
            }, 1600); // Wait slightly longer than animation duration
        }, 1500); // Show "Shutting Down" for 1.5 seconds
        
        return '';
    }
    
    
    async nowplaying(terminal) {
        terminal.echo('[[;cyan;]Checking Spotify...]');
        
        try {
            const response = await fetch('/spotify-api.php?action=now-playing');
            const data = await response.json();
            
            if (data.error) {
                if (data.error === 'nothing_playing') {
                    // Try to get recently played
                    const recentResponse = await fetch('/spotify-api.php?action=recently-played');
                    const recentData = await recentResponse.json();
                    
                    if (recentData.error) {
                        terminal.echo('[[;gray;]No recent tracks found.]');
                        return;
                    }
                    
                    const track = recentData.track;
                    const playedAt = new Date(recentData.played_at);
                    const timeAgo = this.getTimeAgo(playedAt);
                    
                    terminal.echo('');
                    terminal.echo('[[;gray;]Last played ' + timeAgo + ':]');
                    terminal.echo('');
                    await this.displayTrackAscii(terminal, track, false);
                    return;
                }
                
                if (data.error === 'not_authenticated') {
                    terminal.echo('[[;red;]Spotify not connected.]');
                    terminal.echo('[[;gray;]Admin needs to authorize at /spotify-callback.php]');
                    return;
                }
                
                terminal.echo('[[;red;]Error: ' + data.message + ']');
                return;
            }
            
            terminal.echo('');
            await this.displayTrackAscii(terminal, data.track, data.is_playing);
            
        } catch (error) {
            terminal.error('Failed to fetch now playing: ' + error.message);
        }
    }
    
    getTimeAgo(date) {
        const seconds = Math.floor((new Date() - date) / 1000);
        
        if (seconds < 60) return 'just now';
        if (seconds < 3600) return Math.floor(seconds / 60) + ' minutes ago';
        if (seconds < 86400) return Math.floor(seconds / 3600) + ' hours ago';
        return Math.floor(seconds / 86400) + ' days ago';
    }
    
    async displayTrackAscii(terminal, track, isPlaying) {
        const status = isPlaying ? '[[;#1DB954;]NOW PLAYING]' : '[[;gray;]PAUSED]';
        const artistStr = track.artists.join(', ');
        
        // Calculate progress bar
        const progress = track.duration_ms > 0 ? track.progress_ms / track.duration_ms : 0;
        const barWidth = 30;
        const filled = Math.round(progress * barWidth);
        const empty = barWidth - filled;
        const progressBar = '[[;#1DB954;]' + '='.repeat(filled) + '][[;gray;]' + '-'.repeat(empty) + ']';
        
        const currentTime = this.formatTime(track.progress_ms);
        const totalTime = this.formatTime(track.duration_ms);
        
        // Truncate long strings
        const maxLen = 40;
        const trackName = track.name.length > maxLen ? track.name.substring(0, maxLen - 3) + '...' : track.name;
        const albumName = track.album.length > maxLen ? track.album.substring(0, maxLen - 3) + '...' : track.album;
        const artistName = artistStr.length > maxLen ? artistStr.substring(0, maxLen - 3) + '...' : artistStr;
        
        // ASCII art frame
        const lines = [
            '[[;#1DB954;]+-------------------------------------------+]',
            '[[;#1DB954;]|]  ' + status + '                              [[;#1DB954;]|]',
            '[[;#1DB954;]|]                                           [[;#1DB954;]|]',
            '[[;#1DB954;]|]  [[;white;]' + this.padRight(trackName, 39) + '][[;#1DB954;]|]',
            '[[;#1DB954;]|]  [[;gray;]by ][[;cyan;]' + this.padRight(artistName, 36) + '][[;#1DB954;]|]',
            '[[;#1DB954;]|]  [[;gray;]on ][[;yellow;]' + this.padRight(albumName, 36) + '][[;#1DB954;]|]',
            '[[;#1DB954;]|]                                           [[;#1DB954;]|]',
            '[[;#1DB954;]|]  ' + progressBar + ' [[;gray;]' + currentTime + '/' + totalTime + ']  [[;#1DB954;]|]',
            '[[;#1DB954;]+-------------------------------------------+]'
        ];
        
        // Display with slight animation
        for (const line of lines) {
            terminal.echo(line);
            await new Promise(resolve => setTimeout(resolve, 30));
        }
        
        terminal.echo('');
        terminal.echo('[[;gray;]Open in Spotify: ][[;#1DB954;]' + track.external_url + ']');
    }
    
    formatTime(ms) {
        const seconds = Math.floor(ms / 1000);
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return mins + ':' + secs.toString().padStart(2, '0');
    }
    
    padRight(str, len) {
        if (str.length >= len) return str;
        return str + ' '.repeat(len - str.length);
    }
    
    // Session Command
    
    session(terminal, action) {
        if (action === 'reset' || action === 'clear') {
            this.session.resetSession();
            return '[[;yellow;]All session data cleared. Refresh the page to generate new values.]';
        } else {
            return this.session.getSessionInfo();
        }
    }
    
    // Greeting Commands
    
    async hello(terminal, name) {
        return this.universalGreeting(terminal, 'hello', name);
    }
    
    async hi(terminal, name) {
        return this.universalGreeting(terminal, 'hi', name);
    }
    
    async hey(terminal, name) {
        return this.universalGreeting(terminal, 'hey', name);
    }
    
    async howdy(terminal, name) {
        return this.universalGreeting(terminal, 'howdy', name);
    }
    
    async morning(terminal, name) {
        return this.universalGreeting(terminal, 'morning', name);
    }
    
    async afternoon(terminal, name) {
        return this.universalGreeting(terminal, 'afternoon', name);
    }
    
    async evening(terminal, name) {
        return this.universalGreeting(terminal, 'evening', name);
    }
    
    async hola(terminal, name) {
        return this.universalGreeting(terminal, 'hola', name);
    }
    
    async bonjour(terminal, name) {
        return this.universalGreeting(terminal, 'bonjour', name);
    }
    
    async greetings(terminal, name) {
        return this.universalGreeting(terminal, 'greetings', name);
    }
    
    async salutations(terminal, name) {
        return this.universalGreeting(terminal, 'salutations', name);
    }
    
    // Alias commands
    
    portfolio(terminal) {
        return this.projects(terminal);
    }
    
    '?'(terminal) {
        return this.help(terminal);
    }
    
    menu(terminal) {
        return this.help(terminal);
    }
    
    // File operations - Now with persistence!
    
    touch(terminal, filename) {
        if (!filename) {
            return 'touch: missing file operand';
        }
        
        const result = this.fs.createFile(filename);
        if (result.success) {
            return `[[;green;]Created file: ${result.displayName}]`;
        } else {
            return `[[;red;]${result.message}]`;
        }
    }
    
    mkdir(terminal, dirname) {
        if (!dirname) {
            return 'mkdir: missing operand';
        }
        
        const result = this.fs.createDirectory(dirname);
        if (result.success) {
            return `[[;green;]Created directory: ${result.displayName}]`;
        } else {
            return `[[;red;]${result.message}]`;
        }
    }
    
    rm(terminal, ...args) {
        if (args.length === 0) {
            return 'rm: missing operand';
        }
        
        // Check for recursive flag
        let recursive = false;
        let filename = args[0];
        
        if (args[0] === '-r' || args[0] === '-rf') {
            recursive = true;
            filename = args[1];
            if (!filename) {
                return 'rm: missing operand';
            }
        }
        
        const result = this.fs.remove(filename, recursive);
        if (result.success) {
            return `[[;yellow;]Removed: ${result.name}]`;
        } else {
            return `[[;red;]${result.message}]`;
        }
    }
    
    rmdir(terminal, dirname) {
        if (!dirname) {
            return 'rmdir: missing operand';
        }
        
        const result = this.fs.removeDirectory(dirname);
        if (result.success) {
            return `[[;yellow;]Removed directory: ${result.name}]`;
        } else {
            return `[[;red;]${result.message}]`;
        }
    }
    
    // Filesystem reset command
    filesystem(terminal, action) {
        if (action === 'reset') {
            this.fs.resetToDefaults();
            terminal.echo('[[;green;]Filesystem reset to defaults. Refreshing...]');
            setTimeout(() => window.location.reload(), 1000);
            return '';
        } else if (action === 'info') {
            const saved = localStorage.getItem('lukehurd_virtualFS');
            if (saved) {
                const size = (saved.length / 1024).toFixed(2);
                return `[[;cyan;]Filesystem Info:]\n` +
                       `Storage: localStorage\n` +
                       `Size: ${size} KB\n` +
                       `Status: Persistent\n\n` +
                       `[[;yellow;]Use 'filesystem reset' to restore defaults]`;
            } else {
                return `[[;cyan;]Filesystem Info:]\n` +
                       `Storage: In-memory only\n` +
                       `Status: Using defaults\n\n` +
                       `[[;yellow;]Create files with 'touch' or directories with 'mkdir' to enable persistence]`;
            }
        } else {
            return `[[;red;]Usage: filesystem [reset|info]]`;
        }
    }
    
    // Game Commands - Dynamic Loading
    
    async hack(terminal) {
        try {
            // Load the Hackers game dynamically
            await this.games.loadGame('hackers');
            const ZorkGame = this.games.getGameObject('hackers');
            
            if (!ZorkGame) {
                terminal.error('Adventure game failed to load properly.');
                return;
            }
            
            // Reset game state for new game
            ZorkGame.currentRoom = 'character_select';
            ZorkGame.selectedCharacter = null;
            ZorkGame.inventory = [];
            ZorkGame.gameFlags = {
                laptopBooted: false,
                accessGranted: false,
                plagueEvaded: false,
                gameWon: false
            };
            
            // Display initial game screen
            terminal.echo(ZorkGame.start());
            
            // Push new command interpreter for the game
            terminal.push(function(command) {
                if (!command.trim()) return;
                
                const parts = command.toLowerCase().trim().split(' ');
                const cmd = parts[0];
                const args = parts.slice(1);
                
                // Handle exit/quit commands to leave the game
                if (cmd === 'exit' || cmd === 'quit') {
                    terminal.echo('[[;yellow;]Exiting game. Thanks for playing!]');
                    terminal.pop();
                    return;
                }
                
                // Check if command exists in ZorkGame.commands
                // IMPORTANT: Call with ZorkGame.commands as context so commands can reference each other
                if (ZorkGame.commands[command.toLowerCase()]) {
                    const result = ZorkGame.commands[command.toLowerCase()].call(ZorkGame.commands);
                    if (result) terminal.echo(result);
                } else if (ZorkGame.commands[cmd]) {
                    const result = ZorkGame.commands[cmd].call(ZorkGame.commands, ...args);
                    if (result) terminal.echo(result);
                } else {
                    terminal.echo('[[;red;]Unknown command. Type "help" for available commands.]');
                }
                
                // Check win condition
                if (ZorkGame.gameFlags.gameWon) {
                    terminal.echo('');
                    terminal.echo('[[;green;]═══════════════════════════════════════]');
                    terminal.echo('[[;yellow;]Thanks for playing! Type "hack" to play again.]');
                    terminal.pop();
                }
            }, {
                prompt: '> ',
                name: 'hackers_game'
            });
        } catch (error) {
            terminal.error('Error loading Hackers adventure: ' + error.message);
        }
    }
    
    adventure(terminal) {
        return this.hack(terminal);
    }
    
    async too(terminal, ...args) {
        // Handle "too many secrets" command
        const fullCommand = args.join(' ').toLowerCase();
        
        if (fullCommand === 'many secrets') {
            try {
                // Load the Sneakers game dynamically
                await this.games.loadGame('sneakers');
                const SneakersGame = this.games.getGameObject('sneakers');
                
                if (!SneakersGame) {
                    terminal.error('Sneakers game failed to load properly.');
                    return;
                }
                
                // Reset game state
                if (SneakersGame.reset) {
                    SneakersGame.reset();
                }
                
                // Display initial game screen
                terminal.echo(SneakersGame.start ? SneakersGame.start() : 'Sneakers game loaded!');
                
                // Push new command interpreter for the game
                // IMPORTANT: Sneakers game commands are async, so this handler must be async too
                terminal.push(async function(command) {
                    if (!command.trim()) return;
                    
                    const parts = command.toLowerCase().trim().split(' ');
                    const cmd = parts[0];
                    const args = parts.slice(1);
                    
                    // Handle exit/quit commands to leave the game
                    if (cmd === 'exit' || cmd === 'quit') {
                        terminal.echo('[[;yellow;]Exiting game. Thanks for playing!]');
                        terminal.pop();
                        return;
                    }
                    
                    // Check if command exists in SneakersGame.commands
                    // IMPORTANT: Call with terminal as context and await the result (commands are async)
                    if (SneakersGame.commands[command.toLowerCase()]) {
                        await SneakersGame.commands[command.toLowerCase()].call(terminal);
                    } else if (SneakersGame.commands[cmd]) {
                        await SneakersGame.commands[cmd].call(terminal, ...args);
                    } else {
                        terminal.echo('[[;red;]Unknown command. Type "help" for available commands.]');
                    }
                    
                    // Check win condition (if applicable)
                    if (SneakersGame.gameFlags && SneakersGame.gameFlags.gameWon) {
                        terminal.echo('');
                        terminal.echo('[[;green;]═══════════════════════════════════════]');
                        terminal.echo('[[;yellow;]Thanks for playing! Type "too many secrets" to play again.]');
                        terminal.pop();
                    }
                }, {
                    prompt: '> ',
                    name: 'sneakers_game'
                });
            } catch (error) {
                terminal.error('Error loading Sneakers adventure: ' + error.message);
            }
        } else {
            terminal.echo('[[;red;]Command not found. Did you mean "too many secrets"?]');
        }
    }
    
    // List available games
    games(terminal) {
        const gamesList = this.games.listGames();
        const lines = ['[[;cyan;]Available Text Adventure Games:]', ''];
        
        gamesList.forEach(game => {
            const status = game.loaded ? '[[;green;]✓ Loaded]' : '[[;yellow;]○ Not loaded]';
            lines.push(`[[;yellow;]${game.description}]`);
            lines.push(`  Aliases: ${game.aliases.join(', ')}`);
            lines.push(`  Status: ${status}`);
            lines.push('');
        });
        
        return lines.join('\n');
    }

    resetWindowState() {
        const windowEl = document.getElementById('text-window');
        const explorerWindow = document.getElementById('explorer-window');
        const loadingScreen = document.querySelector('.gui-loading');
        const desktop = document.querySelector('.gui-desktop');
        const shuttingDownScreen = document.querySelector('.gui-shutting-down');
        const contentEl = document.querySelector('#text-window .window-content');

        // Reset text window
        if (windowEl) {
            windowEl.classList.remove('minimized', 'maximized');
            windowEl.style.top = '50px';
            windowEl.style.left = '130px'; // Offset to reveal desktop widgets
            windowEl.style.width = '800px';
            windowEl.style.height = '600px';
            windowEl.style.display = 'flex';
        }
        
        // Reset explorer window
        if (explorerWindow) {
            explorerWindow.classList.remove('minimized', 'maximized');
            explorerWindow.style.display = 'none';
            explorerWindow.style.top = '80px';
            explorerWindow.style.left = '100px';
            explorerWindow.style.width = '450px';
            explorerWindow.style.height = '350px';
        }
        
        // Reset Spotify window and stop polling
        const spotifyWindow = document.getElementById('spotify-window');
        if (spotifyWindow) {
            spotifyWindow.classList.remove('minimized', 'maximized');
            spotifyWindow.style.display = 'none';
            spotifyWindow.style.top = '80px';
            spotifyWindow.style.left = '420px';
            spotifyWindow.style.width = '320px';
            spotifyWindow.style.height = 'auto';
        }
        this.stopSpotifyPolling();
        this.spotifyWindowState = {
            maximized: false,
            prevRect: { top: 80, left: 420, width: 320, height: 500 }
        };
        this.spotifyState = {
            isPlaying: false,
            shuffle: false,
            repeat: 'off',
            volume: 50,
            duration: 0,
            progress: 0,
            deviceId: null
        };
        
        // Don't show loading screen or desktop during reset (they'll be shown when needed)
        if (loadingScreen) loadingScreen.classList.remove('active', 'fading');
        if (desktop) desktop.classList.remove('active');
        if (shuttingDownScreen) shuttingDownScreen.classList.remove('active');
        
        if (contentEl) {
            contentEl.innerHTML = '<pre>Loading document...</pre>';
        }
        
        // Reset window states
        this.textWindowState = {
            maximized: false,
            prevRect: { top: 150, left: 50, width: 800, height: 600 }
        };
        this.explorerWindowState = {
            maximized: false,
            prevRect: { top: 80, left: 100, width: 450, height: 350 }
        };
    }

    // ==========================================
    // LUKE STATUS TERMINAL COMMAND
    // ==========================================
    
    async lukestatus(term) {
        const apiUrl = '/api/livedata.php';
        
        term.echo('\n[[;#00ffff;]╭──────────────────────────────────────────────────╮]');
        term.echo('[[;#00ffff;]│]       [[;#ffffff;]LUKE HURD BIOMETRICS v2.0]              [[;#00ffff;]│]');
        term.echo('[[;#00ffff;]│]       [[;#888888;]iPhone + Apple Watch Integration]       [[;#00ffff;]│]');
        term.echo('[[;#00ffff;]╰──────────────────────────────────────────────────╯]');
        term.echo('');
        
        try {
            const response = await fetch(apiUrl);
            const data = await response.json();
            
            if (!data.online) {
                term.echo('  [[;#ff6666;]⚠ Status: OFFLINE]');
                term.echo(`  [[;#888888;]${data.lastSeen || 'No data received yet'}]`);
                term.echo('');
                term.echo('  [[;#888888;]Luke\'s iPhone is not currently broadcasting.]');
                term.echo('  [[;#888888;]Check back later or type "about" and open Luke Status window.]');
                term.echo('');
                return;
            }
            
            // Check if Watch data is fresh
            const watchFresh = data.watch && data.watch.lastUpdate && 
                (new Date() - new Date(data.watch.lastUpdate)) < 30000;
            
            // Status header
            term.echo('  [[;#00ff00;]● Status: LIVE]');
            term.echo(`  [[;#888888;]Last update: ${data.age}s ago]`);
            if (watchFresh) {
                term.echo('  [[;#ff9500;]⌚ Apple Watch: STREAMING]');
                if (data.watch.isWorkoutActive) {
                    const duration = this.formatDuration(data.watch.workoutDuration || 0);
                    term.echo(`  [[;#00ff00;]   TRACKING SESSION ACTIVE: ${duration}]`);
                }
            }
            term.echo('');
            
            // ═══════════════════════════════════════════════════
            // VITALS (Watch priority)
            // ═══════════════════════════════════════════════════
            const source = watchFresh ? '[[;#ff9500;]⌚]' : '[[;#007aff;]📱]';
            term.echo(`  [[;#ff6b6b;]─── VITALS ───] ${source}`);
            
            // Heart Rate - prefer Watch
            const hr = watchFresh && data.watch.heartRate ? data.watch.heartRate : data.health?.heartRate;
            if (hr) {
                term.echo(`  [[;#ff6b6b;]❤️]  Heart Rate:      [[;#ffffff;]${hr} BPM]`);
            }
            
            // Resting HR (Watch only)
            if (watchFresh && data.watch.restingHeartRate) {
                term.echo(`  [[;#ff9999;]💗] Resting HR:       [[;#ffffff;]${data.watch.restingHeartRate} BPM]`);
            }
            
            // HRV - prefer Watch
            const hrv = watchFresh && data.watch.hrv ? data.watch.hrv : data.health?.hrv;
            if (hrv) {
                term.echo(`  [[;#9f6bff;]📈] HRV:              [[;#ffffff;]${hrv} ms]`);
            }
            
            // SpO2 (iPhone only - Series 4 doesn't have it)
            if (data.health?.spo2) {
                term.echo(`  [[;#6bcfff;]🫁] SpO₂:             [[;#ffffff;]${data.health.spo2}%]`);
            }
            
            // Sleep
            if (data.health?.sleepHours) {
                const hrs = Math.floor(data.health.sleepHours);
                const mins = Math.round((data.health.sleepHours - hrs) * 60);
                term.echo(`  [[;#6b6bff;]😴] Sleep:            [[;#ffffff;]${hrs}h ${mins}m]`);
            }
            term.echo('');
            
            // ═══════════════════════════════════════════════════
            // ACTIVITY (Watch priority)
            // ═══════════════════════════════════════════════════
            term.echo(`  [[;#00ff00;]─── ACTIVITY ───] ${source}`);
            
            // Activity type
            if (data.motion?.activity) {
                const activityIcons = {
                    'stationary': '🧍', 'walking': '🚶', 'running': '🏃',
                    'cycling': '🚴', 'automotive': '🚗', 'unknown': '❓'
                };
                const icon = activityIcons[data.motion.activity] || '❓';
                term.echo(`  [[;#6bffff;]${icon}] Activity:         [[;#ffffff;]${data.motion.activity.toUpperCase()}]`);
            }
            
            // Steps - prefer Watch
            const steps = watchFresh && data.watch.steps !== undefined ? data.watch.steps : data.health?.steps;
            if (steps !== undefined) {
                term.echo(`  [[;#ffff6b;]👟] Steps:            [[;#ffffff;]${steps.toLocaleString()}]`);
            }
            
            // Calories - prefer Watch (with goal)
            const cals = watchFresh && data.watch.activeCalories !== undefined ? data.watch.activeCalories : data.health?.activeCalories;
            if (cals !== undefined) {
                const goal = watchFresh && data.watch.moveCaloriesGoal ? ` / ${data.watch.moveCaloriesGoal}` : '';
                term.echo(`  [[;#ff9f6b;]🔥] Move:             [[;#ffffff;]${cals}${goal} kcal]`);
            }
            
            // Exercise (Watch only)
            if (watchFresh && data.watch.exerciseMinutes !== undefined) {
                const goal = data.watch.exerciseGoal ? ` / ${data.watch.exerciseGoal}` : '';
                term.echo(`  [[;#00ff00;]🏃] Exercise:         [[;#ffffff;]${data.watch.exerciseMinutes}${goal} min]`);
            }
            
            // Stand Hours (Watch only)
            if (watchFresh && data.watch.standHours !== undefined) {
                const goal = data.watch.standGoal ? ` / ${data.watch.standGoal}` : '';
                term.echo(`  [[;#00ffff;]🧍] Stand:            [[;#ffffff;]${data.watch.standHours}${goal} hrs]`);
            }
            
            // Distance - prefer Watch
            const dist = watchFresh && data.watch.distance !== undefined ? data.watch.distance : data.health?.distance;
            if (dist !== undefined) {
                term.echo(`  [[;#6bff9f;]📏] Distance:         [[;#ffffff;]${dist.toFixed(1)} mi]`);
            }
            
            // Flights - prefer Watch
            const flights = watchFresh && data.watch.flightsClimbed !== undefined ? data.watch.flightsClimbed : data.health?.flightsClimbed;
            if (flights !== undefined) {
                term.echo(`  [[;#9f6bff;]🪜] Flights:          [[;#ffffff;]${flights}]`);
            }
            term.echo('');
            
            // ═══════════════════════════════════════════════════
            // WATCH SENSORS (only when Watch is live)
            // ═══════════════════════════════════════════════════
            if (watchFresh && data.watch) {
                term.echo('  [[;#ff9500;]─── WATCH SENSORS ───] [[;#ff9500;]⌚]');
                
                // VO2 Max
                if (data.watch.vo2Max) {
                    const context = data.watch.vo2MaxContext ? ` (${data.watch.vo2MaxContext})` : '';
                    term.echo(`  [[;#ff6bcc;]❤️] VO₂ Max:          [[;#ffffff;]${data.watch.vo2Max.toFixed(1)}${context}]`);
                }
                
                // Noise Level
                if (data.watch.noiseLevel !== undefined) {
                    const warning = data.watch.isNoiseExposureRisk ? ' [[;#ff0000;]⚠️ LOUD]' : '';
                    term.echo(`  [[;#6bccff;]🔊] Noise Level:      [[;#ffffff;]${data.watch.noiseLevel} dB${warning}]`);
                }
                
                // ECG Result
                if (data.watch.lastECGResult) {
                    const color = data.watch.lastECGResult.includes('AFib') ? '#ff0000' : '#00ff00';
                    term.echo(`  [[;${color};]💗] Last ECG:         [[;#ffffff;]${data.watch.lastECGResult}]`);
                }
                
                // Resting Calories
                if (data.watch.restingCalories) {
                    term.echo(`  [[;#ff9f6b;]🔥] Resting Cal:      [[;#ffffff;]${data.watch.restingCalories} kcal]`);
                }
                
                // Watch Battery
                if (data.watch.watchBattery !== undefined) {
                    const charging = data.watch.isWatchCharging ? '⚡ ' : '';
                    term.echo(`  [[;#6bff6b;]🔋] Watch Battery:    [[;#ffffff;]${charging}${data.watch.watchBattery}%]`);
                }
                
                // Workout Stats (if session active)
                if (data.watch.isWorkoutActive) {
                    term.echo('');
                    term.echo('  [[;#00ff00;]─── SESSION STATS ───]');
                    if (data.watch.workoutHeartRateAvg) {
                        term.echo(`  [[;#ff6b6b;]💓] Avg HR:           [[;#ffffff;]${data.watch.workoutHeartRateAvg} BPM]`);
                    }
                    if (data.watch.workoutHeartRateMax) {
                        term.echo(`  [[;#ff0000;]❤️‍🔥] Max HR:           [[;#ffffff;]${data.watch.workoutHeartRateMax} BPM]`);
                    }
                    if (data.watch.workoutCalories) {
                        term.echo(`  [[;#ff9f6b;]🔥] Session Cal:      [[;#ffffff;]${data.watch.workoutCalories} kcal]`);
                    }
                }
                term.echo('');
            }
            
            // ═══════════════════════════════════════════════════
            // DEVICES
            // ═══════════════════════════════════════════════════
            term.echo('  [[;#007aff;]─── DEVICES ───]');
            
            // iPhone
            if (data.device) {
                const d = data.device;
                const batteryIcon = d.isCharging ? '⚡' : (d.battery <= 20 ? '🪫' : '🔋');
                if (d.battery !== null && d.battery !== undefined) {
                    term.echo(`  [[;#6bff6b;]${batteryIcon}] iPhone:           [[;#ffffff;]${d.battery}%] [[;#888888;]${d.deviceModel || ''}]`);
                }
                if (d.networkType) {
                    const net = d.wifiName ? `${d.networkType} (${d.wifiName})` : d.networkType;
                    term.echo(`  [[;#6b9fff;]📶] Network:          [[;#ffffff;]${net}]`);
                }
            }
            
            // Watch connection
            if (data.accessories?.watchConnected || watchFresh) {
                const status = watchFresh ? '[[;#00ff00;]LIVE]' : '[[;#888888;]Connected]';
                term.echo(`  [[;#ff9500;]⌚] Apple Watch:      ${status}`);
            }
            
            // AirPods
            if (data.accessories?.airpodsConnected) {
                term.echo(`  [[;#ffffff;]🎧] AirPods:          [[;#00ff00;]Connected]`);
            }
            term.echo('');
            
            // ═══════════════════════════════════════════════════
            // CONTEXT
            // ═══════════════════════════════════════════════════
            const hasContext = data.context?.eventsToday !== undefined || 
                               data.context?.pendingReminders !== undefined ||
                               (data.weather && data.weather.temperature);
            
            if (hasContext) {
                term.echo('  [[;#ffcc6b;]─── CONTEXT ───]');
                
                // Schedule
                if (data.context?.eventsToday !== undefined) {
                    term.echo(`  [[;#ffcc6b;]📅] Events Today:     [[;#ffffff;]${data.context.eventsToday}]`);
                }
                if (data.context?.nextEventTitle) {
                    term.echo(`  [[;#ffcc6b;]⏰] Next:             [[;#ffffff;]${data.context.nextEventTitle}]`);
                }
                if (data.context?.pendingReminders !== undefined) {
                    const overdue = data.context.overdueReminders ? ` [[;#ff6666;](${data.context.overdueReminders} overdue)]` : '';
                    term.echo(`  [[;#ffcc6b;]✅] Tasks:            [[;#ffffff;]${data.context.pendingReminders}${overdue}]`);
                }
                
                // Weather
                if (data.weather && data.weather.temperature) {
                    const w = data.weather;
                    term.echo(`  [[;#6bccff;]🌡️] Weather:          [[;#ffffff;]${w.temperature}°F] (${w.condition || 'Unknown'})`);
                }
                term.echo('');
            }
            
            // ═══════════════════════════════════════════════════
            // NOW PLAYING
            // ═══════════════════════════════════════════════════
            if (data.nowPlaying && data.nowPlaying.song) {
                const np = data.nowPlaying;
                const playIcon = np.isPlaying ? '▶️' : '⏸️';
                term.echo('  [[;#ff6bcc;]─── NOW PLAYING ───]');
                term.echo(`  [[;#ff6bcc;]${playIcon}] [[;#ffffff;]${np.song}]`);
                if (np.artist) {
                    term.echo(`     [[;#888888;]by ${np.artist}]`);
                }
                term.echo('');
            }
            
            // Footer
            term.echo('  [[;#888888;]─────────────────────────────────────────────────]');
            term.echo('  [[;#888888;]Type "about" and open Luke Status for full GUI dashboard]');
            term.echo('');
            
        } catch (error) {
            term.echo('  [[;#ff6666;]✗ Error fetching data]');
            term.echo(`  [[;#888888;]${error.message}]`);
            term.echo('');
        }
    }
    
    // Helper to format duration
    formatDuration(seconds) {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);
        if (hrs > 0) {
            return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

}

