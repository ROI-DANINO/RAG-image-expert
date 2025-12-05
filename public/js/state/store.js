/**
 * Simple state management with pub-sub pattern
 * Lightweight alternative to Redux/Vuex for vanilla JS
 */

class Store {
    constructor(initialState = {}) {
        this.state = {
            session: {
                id: null,
                messages: []
            },
            apiKeys: {
                xai: null,
                fal: null,
                replicate: null,
                huggingface: null
            },
            services: {
                imageGen: false,
                imageToImage: false,
                memory: false,
                sessions: false,
                rag: false
            },
            ui: {
                settingsOpen: false,
                currentModal: null,
                loading: false
            },
            ...initialState
        };

        this.listeners = new Map();
    }

    /**
     * Get state value by path
     * @param {string} path - Dot-separated path (e.g., 'session.id')
     * @returns {*} State value
     */
    getState(path = null) {
        if (!path) return this.state;

        const keys = path.split('.');
        let value = this.state;

        for (const key of keys) {
            if (value === undefined || value === null) return undefined;
            value = value[key];
        }

        return value;
    }

    /**
     * Set state value by path and notify listeners
     * @param {string} path - Dot-separated path
     * @param {*} value - New value
     */
    setState(path, value) {
        const keys = path.split('.');
        const lastKey = keys.pop();
        let target = this.state;

        // Navigate to parent object
        for (const key of keys) {
            if (!(key in target)) {
                target[key] = {};
            }
            target = target[key];
        }

        // Set value
        const oldValue = target[lastKey];
        target[lastKey] = value;

        // Notify listeners
        this.emit(path, value, oldValue);

        // Notify wildcard listeners
        this.emit('*', { path, value, oldValue });

        return this;
    }

    /**
     * Subscribe to state changes
     * @param {string} path - Path to watch (or '*' for all changes)
     * @param {Function} callback - Callback(newValue, oldValue)
     * @returns {Function} Unsubscribe function
     */
    subscribe(path, callback) {
        if (!this.listeners.has(path)) {
            this.listeners.set(path, new Set());
        }

        this.listeners.get(path).add(callback);

        // Return unsubscribe function
        return () => {
            const callbacks = this.listeners.get(path);
            if (callbacks) {
                callbacks.delete(callback);
                if (callbacks.size === 0) {
                    this.listeners.delete(path);
                }
            }
        };
    }

    /**
     * Emit event to listeners
     * @private
     */
    emit(path, value, oldValue) {
        const callbacks = this.listeners.get(path);
        if (callbacks) {
            callbacks.forEach(callback => {
                try {
                    callback(value, oldValue);
                } catch (error) {
                    console.error(`Error in subscriber for ${path}:`, error);
                }
            });
        }
    }

    /**
     * Update nested object (merge)
     * @param {string} path - Path to object
     * @param {Object} updates - Updates to merge
     */
    updateState(path, updates) {
        const current = this.getState(path) || {};
        const updated = { ...current, ...updates };
        this.setState(path, updated);
        return this;
    }

    /**
     * Reset state to initial values
     */
    reset() {
        this.state = {
            session: { id: null, messages: [] },
            apiKeys: { xai: null, fal: null, replicate: null, huggingface: null },
            services: { imageGen: false, imageToImage: false, memory: false, sessions: false, rag: false },
            ui: { settingsOpen: false, currentModal: null, loading: false }
        };
        this.emit('*', { path: 'reset', value: this.state, oldValue: null });
    }

    /**
     * Get all current listeners (for debugging)
     */
    getListeners() {
        const result = {};
        this.listeners.forEach((callbacks, path) => {
            result[path] = callbacks.size;
        });
        return result;
    }
}

// Create and export singleton instance
export const store = new Store();

// Export Store class for testing
export { Store };
