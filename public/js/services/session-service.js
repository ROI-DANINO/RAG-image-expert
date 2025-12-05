/**
 * Session Service
 * Manages session IDs and history
 */

import { store } from '../state/store.js';
import { apiService } from './api.js';

class SessionService {
    constructor() {
        this.currentSessionId = null;
        this.initialize();
    }

    /**
     * Initialize session on load
     */
    initialize() {
        // Generate new session ID
        this.currentSessionId = 'session-' + Date.now();
        store.setState('session.id', this.currentSessionId);
        store.setState('session.messages', []);
    }

    /**
     * Get current session ID
     * @returns {string} Current session ID
     */
    getSessionId() {
        return this.currentSessionId;
    }

    /**
     * Create a new session
     * @returns {string} New session ID
     */
    createNewSession() {
        this.currentSessionId = 'session-' + Date.now();
        store.setState('session.id', this.currentSessionId);
        store.setState('session.messages', []);
        return this.currentSessionId;
    }

    /**
     * Load session history from server
     * @param {string} sessionId - Session ID to load
     * @returns {Promise<Object>} Session data
     */
    async loadSession(sessionId) {
        try {
            const sessionData = await apiService.getSessionHistory(sessionId);
            this.currentSessionId = sessionId;
            store.setState('session.id', sessionId);
            store.setState('session.messages', sessionData.messages || []);
            return sessionData;
        } catch (error) {
            console.error('Error loading session:', error);
            throw error;
        }
    }

    /**
     * Add a message to current session
     * @param {Object} message - Message object
     */
    addMessage(message) {
        const messages = store.getState('session.messages') || [];
        messages.push(message);
        store.setState('session.messages', messages);
    }

    /**
     * Get all messages in current session
     * @returns {Array} Array of messages
     */
    getMessages() {
        return store.getState('session.messages') || [];
    }

    /**
     * Clear current session
     */
    clearSession() {
        store.setState('session.messages', []);
    }
}

// Export singleton instance
export const sessionService = new SessionService();
