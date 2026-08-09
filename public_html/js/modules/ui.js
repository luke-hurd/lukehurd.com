/**
 * UI Module
 * Handles typewriter effects, greetings, and visual elements
 */

export class TerminalUI {
    constructor() {
        this.interruptRequested = false;
        this.isTyping = false;
        this.currentTimeouts = [];
        
        // Pick a random logo once and cache it (so it doesn't change on resize)
        this.selectedLogoIndex = Math.floor(Math.random() * 2); // 5 logo variations
    }
    
    // Request interrupt (Ctrl+C)
    requestInterrupt() {
        this.interruptRequested = true;
    }
    
    // Check if currently typing
    isCurrentlyTyping() {
        return this.isTyping;
    }
    
    // Type multiple lines with optional delays between them
    async typeLines(terminal, lines, charDelay = 50, lineDelay = 500) {
        // Set typing flag
        this.isTyping = true;
        
        // Hide cursor at start of entire sequence
        $('.cmd-cursor').css('visibility', 'hidden');
        
        // If no delay or very small delay (< 1ms), show lines instantly (setTimeout can't go below ~4ms anyway)
        if (charDelay < 1) {
            for (let i = 0; i < lines.length; i++) {
                // Check for interrupt before each line
                if (this.interruptRequested) {
                    terminal.echo('^C');
                    $('.cmd-cursor').css('visibility', 'visible');
                    this.interruptRequested = false;
                    this.isTyping = false;
                    return 'interrupted';
                }
                
                terminal.echo(lines[i]);
                
                // Give a small chance for interrupt to be processed
                await new Promise(resolve => setTimeout(resolve, 1));
                
                if (this.interruptRequested) {
                    terminal.echo('^C');
                    $('.cmd-cursor').css('visibility', 'visible');
                    this.interruptRequested = false;
                    this.isTyping = false;
                    return 'interrupted';
                }
            }
            
            $('.cmd-cursor').css('visibility', 'visible');
            this.isTyping = false;
            return;
        }
        
        // For delayed typing, use the character-by-character approach
        for (let i = 0; i < lines.length; i++) {
            // Check for interrupt before each line
            if (this.interruptRequested) {
                terminal.echo('^C');
                $('.cmd-cursor').css('visibility', 'visible');
                this.interruptRequested = false;
                this.isTyping = false;
                // Clear any remaining timeouts
                this.currentTimeouts.forEach(timeoutId => clearTimeout(timeoutId));
                this.currentTimeouts = [];
                return 'interrupted';
            }
            
            // Use a modified typeText that doesn't manage cursor visibility
            const result = await this.typeTextNoCursor(terminal, lines[i], charDelay);
            if (result === 'interrupted') {
                this.isTyping = false;
                // Clear any remaining timeouts
                this.currentTimeouts.forEach(timeoutId => clearTimeout(timeoutId));
                this.currentTimeouts = [];
                return 'interrupted';
            }
            
            if (i < lines.length - 1 && lineDelay > 0) {
                // Check for interrupt during line delay
                await new Promise(resolve => {
                    const timeoutId = setTimeout(() => {
                        if (this.interruptRequested) {
                            terminal.echo('^C');
                            $('.cmd-cursor').css('visibility', 'visible');
                            this.interruptRequested = false;
                            this.isTyping = false;
                            // Clear any remaining timeouts
                            this.currentTimeouts.forEach(timeoutId => clearTimeout(timeoutId));
                            this.currentTimeouts = [];
                            resolve('interrupted');
                        } else {
                            resolve();
                        }
                    }, lineDelay);
                    this.currentTimeouts.push(timeoutId);
                });
            }
        }
        
        // Show cursor when all lines are finished
        $('.cmd-cursor').css('visibility', 'visible');
        this.isTyping = false;
        
        // Clear any remaining timeouts
        this.currentTimeouts.forEach(timeoutId => clearTimeout(timeoutId));
        this.currentTimeouts = [];
    }

    // Helper function for typeText without cursor management (for use in typeLines)
    typeTextNoCursor(terminal, text, delay = 50) {
        return new Promise((resolve) => {
            // Echo empty line to reserve space and get its index
            terminal.echo('');
            const lineIndex = terminal.last_index();
            
            let currentText = '';
            let charIndex = 0;
            
            const typeChar = () => {
                // Check for interrupt
                if (this.interruptRequested) {
                    terminal.update(lineIndex, currentText + '^C');
                    // Clear any remaining timeouts
                    this.currentTimeouts.forEach(timeoutId => clearTimeout(timeoutId));
                    this.currentTimeouts = [];
                    resolve('interrupted');
                    return;
                }
                
                if (charIndex < text.length) {
                    currentText += text[charIndex];
                    terminal.update(lineIndex, currentText);
                    charIndex++;
                    
                    if (delay > 0) {
                        const timeoutId = setTimeout(typeChar, delay);
                        this.currentTimeouts.push(timeoutId);
                    } else {
                        // For zero delay, use setImmediate or setTimeout(0) and check interrupt more frequently
                        const timeoutId = setTimeout(() => {
                            if (this.interruptRequested) {
                                terminal.update(lineIndex, currentText + '^C');
                                this.currentTimeouts.forEach(timeoutId => clearTimeout(timeoutId));
                                this.currentTimeouts = [];
                                resolve('interrupted');
                                return;
                            }
                            typeChar();
                        }, 0);
                        this.currentTimeouts.push(timeoutId);
                    }
                } else {
                    // Clear any remaining timeouts
                    this.currentTimeouts.forEach(timeoutId => clearTimeout(timeoutId));
                    this.currentTimeouts = [];
                    resolve();
                }
            };
            
            typeChar();
        });
    }
    
    // Generate greeting display
    generateGreeting(sessionManager) {
        const lastLogin = new Date(sessionManager.realLastVisit);
        
        // Format the date like: "Mon Jul 14 09:00:13"
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        
        const dayName = days[lastLogin.getDay()];
        const monthName = months[lastLogin.getMonth()];
        const dayNum = lastLogin.getDate().toString().padStart(2, ' ');
        const time = lastLogin.toTimeString().split(' ')[0]; // Gets HH:MM:SS
        
        const loginDate = `${dayName} ${monthName} ${dayNum} ${time}`;
        
        // Use media query to detect mobile screens
        const isMobile = window.matchMedia('(max-width: 768px)').matches;
        
        if (isMobile) {
            // Simple greeting for mobile
            return `
╔══════════════════════════════════════╗
║     Welcome to lukehurd.com          ║
╚══════════════════════════════════════╝

Node: ${sessionManager.nodeId.toString().padStart(2, '0')}
Session: ${sessionManager.sessionId}
Uptime: ${sessionManager.currentUptime} days
Last Login: ${loginDate}

Type 'help' or '?' for available commands.
Type 'about' to learn more about Luke.
`;
        } else {
            // Array of ASCII logo variations - randomly selected each time
            const logoVariations = [
                // Variation 1 - Block style
                [
                    ` ▓█░     █▒   ██▒ ██ ▄█▀▓████   ██░ ██ █▒   ██ ██▀███  ▓█████▄`,
                    `▓██░     ██  ▓██▒ ██▄█▒ ▓█   ▀ ▓██░ ██▒██  ▓██▒██  ░██▒▒██▀ ██▌`,
                    `▒██░    ▓██  ▒██░▓███▄░ ▒███   ▒██▀▀██░██  ▒██░██  ░█ ▒░██   █▌`,
                    `▒██░    ▓▓█  ░██░▓██ █▄ ▒▓█  ▄ ░▓█ ░██ ▓█  ░██░██▀▀█▄  ░▓█▄   ▌`,
                    `▒█████▒░▒█████▓ ▒██▒ █▄░▒████▒░▓█▒░██▓▒█████▓░██▓░ ▒██▒░▒████▓.COM`
                ],
                
                // // Variation 2 - Simple block style
                // [
                //     `▄█     ██  █▄  ▄█   ▄█ ▄█████ ▄█  █▄  ██  █▄ ▄████   ███▄`,
                //     `██     ██  ██  ██ ▄██▀ ██  ██ ██  ██  ██  ██ ██  ██ ██ ▀██ `,
                //     `██     ██  ██  ██▐█▀   ██  █▀ ██  ██  ██  ██ ██  ██ ██  ██`,
                //     `██     ██  ██ ▄████▀  ▄██▄▄▄ ▄██▄▄██▄ ██  ██▀██▄▄█▀ ██  ██ `,
                //     `██     ██  ██ ▀████▄ ▀▀██▀▀▀ ▀██▀▀██▀ ██  ██▀██▀▀▀  ██  ██`,
                //     `██     ██  ██  ██▐█▄   ██  █▄ ██  ██  ██  ██ █████  ██  ██ `,
                //     `██   ▄ ██  ██  ██ ▀██▄ ██  ██ ██  ██  ██  ██ ██  ██ ██ ▄██ `,
                //     `██▄▄██ █████▀  ██  ▀█▀ ██████ ██  █▀  █████▀ ██  ██ ████▀.COM`
                // ],
                // 
                // // Variation 3 - Rounded style
                // [
                //     `888     8888 8888 888 88P 888'Y88 888 888 8888 8888 888 88e  888 88e`,
                //     `888     8888 8888 888 8P  888 ,'Y 888 888 8888 8888 888 888D 888 888b`,
                //     `888     8888 8888 888 K   888C8   8888888 8888 8888 888 88"  888 8888D`,
                //     `888  ,d 8888 8888 888 8b  888 ",d 888 888 8888 8888 888 b,   888 888P`,
                //     `888,d88 'Y88 88P' 888 88b 888,d88 888 888 'Y88 88P' 888 88b, 888 88".COM`
                // ],
                // 
                // // Variation 4 - Curved style
                // [
                //     "  d8b         d8b             d8b                                d8b",
                //     " 88P          ?88              ?88                             88P ",
                //     "d88           88b              88b                            d88  ",
                //     "888 ?88  d8P  888  d88' d8888b 888888b ?88   d8P  88bd88b d88888  ",
                //     "?88 d88   88  888bd8P' d8b_,dP 88P `?8bd88   88   88P' `d8P' ?88  ",
                //     "88b  ?8(  d88 d88888b   88b    d88   88P?8(  d88  d88   88b  ,88b ",
                //     " 88b` ?88P'?8bd88' `?88b,`?88P'd88'   88b`?88P'?8bd88    `?88P'`88.COM"
                // ],
                
                // Variation 5 - Box drawing style
                [
                    `██╗     ██╗   ██╗██╗  ██╗███████╗██╗  ██╗██╗   ██╗██████╗ ██████╗ `,
                    `██║     ██║   ██║██║ ██╔╝██╔════╝██║  ██║██║   ██║██╔══██╗██╔══██╗`,
                    `██║     ██║   ██║█████╔╝ █████╗  ███████║██║   ██║██████╔╝██║  ██║`,
                    `██║     ██║   ██║██╔═██╗ ██╔══╝  ██╔══██║██║   ██║██╔══██╗██║  ██║`,
                    `███████╗╚██████╔╝██║  ██╗███████╗██║  ██║╚██████╔╝██║  ██║██████╔╝`,
                    `╚══════╝ ╚═════╝ ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═╝╚═════╝.COM`
                ]
            ];
            
            // Use the cached logo selection (picked once in constructor)
            const selectedLogo = logoVariations[this.selectedLogoIndex];
            
            // Get current time for system info
            const now = new Date();
            
            // Classic terminal welcome screen with random logo at the top
            const lines = [
                ...selectedLogo,
                ``,
                `╔══════════════════════════════════╗`,
                `║     Node ${sessionManager.nodeId.toString().padStart(2, '0')} - Session ${sessionManager.sessionId}     ║`,
                `╚══════════════════════════════════╝`,
                ``,
                `System Status: ONLINE                    Uptime: ${sessionManager.currentUptime} days`,
                `Local Time: ${now.toLocaleString()}     Users: 1 active`,
                ``,
                `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
                ``,
                `▸ Type 'about' to learn about me`,
                `▸ Type 'whoami' to learn about you`,
                `▸ Type 'contact' to chat`,
                `▸ Type 'help' to see more commands`,
                ``,
                `Last successful login: ${loginDate}`
            ];
            
            return lines.join('\n');
        }
    }
}



