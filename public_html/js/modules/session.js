/**
 * Session Management Module
 * Handles persistent session info, uptime tracking, and localStorage
 */

export class SessionManager {
    constructor() {
        this.sessionId = this.getOrCreatePersistentValue('lukehurd_terminal_sessionId', () => {
            return Math.random().toString(36).substring(2, 8).toUpperCase();
        });
        
        this.nodeId = parseInt(this.getOrCreatePersistentValue('lukehurd_terminal_nodeId', () => {
            return (Math.floor(Math.random() * 99) + 1).toString();
        }));
        
        const { uptime, lastVisitDate } = this.calculateCurrentUptimeAndLastVisit();
        this.currentUptime = uptime;
        this.realLastVisit = lastVisitDate;
    }
    
    getOrCreatePersistentValue(key, generator) {
        let value = localStorage.getItem(key);
        if (!value) {
            value = generator();
            localStorage.setItem(key, value);
        }
        return value;
    }
    
    calculateCurrentUptimeAndLastVisit() {
        const now = new Date();
        
        // Get or create base uptime (initial fake uptime in days)
        const baseUptime = parseInt(this.getOrCreatePersistentValue('lukehurd_terminal_baseUptime', () => {
            return (Math.floor(Math.random() * 500) + 400).toString(); // 400-899 days
        }));
        
        // Get or create the date when uptime tracking started
        const uptimeStartDate = this.getOrCreatePersistentValue('lukehurd_terminal_uptimeStart', () => {
            return now.toISOString();
        });
        
        // Get last visit date (defaults to uptime start date for first visit)
        const previousLastVisit = this.getOrCreatePersistentValue('lukehurd_terminal_lastVisit', () => {
            return uptimeStartDate;
        });
        
        // Calculate days since uptime tracking started
        const startDate = new Date(uptimeStartDate);
        const daysSinceStart = Math.floor((now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
        
        // Update last visit date to now (for next time)
        localStorage.setItem('lukehurd_terminal_lastVisit', now.toISOString());
        
        // Return both values
        return {
            uptime: baseUptime + daysSinceStart,
            lastVisitDate: previousLastVisit
        };
    }
    
    resetSession() {
        localStorage.removeItem('lukehurd_terminal_sessionId');
        localStorage.removeItem('lukehurd_terminal_nodeId');
        localStorage.removeItem('lukehurd_terminal_baseUptime');
        localStorage.removeItem('lukehurd_terminal_uptimeStart');
        localStorage.removeItem('lukehurd_terminal_lastVisit');
    }
    
    getSessionInfo() {
        const baseUptime = localStorage.getItem('lukehurd_terminal_baseUptime');
        const uptimeStart = localStorage.getItem('lukehurd_terminal_uptimeStart');
        const lastVisit = localStorage.getItem('lukehurd_terminal_lastVisit');
        
        return [
            '[[;cyan;]Current Session Information:]',
            '',
            `Node ID: ${this.nodeId.toString().padStart(2, '0')}`,
            `Session ID: ${this.sessionId}`,
            `Current Uptime: ${this.currentUptime} days`,
            '',
            '[[;yellow;]Uptime Tracking Details:]',
            `Base Uptime: ${baseUptime} days (generated on first visit)`,
            `Tracking Started: ${new Date(uptimeStart).toLocaleDateString()}`,
            `Last Visit: ${new Date(lastVisit).toLocaleDateString()}`,
            `Days Added: ${this.currentUptime - parseInt(baseUptime)}`,
            '',
            'This information is stored in your browser\'s localStorage.',
            'Uptime increases based on real days that pass between visits.',
            'Use "session reset" to clear and generate new values on refresh.',
            ''
        ].join('\n');
    }
}

