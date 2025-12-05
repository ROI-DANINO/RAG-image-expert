/**
 * API Key Manager
 * Handles localStorage-based API key storage and management
 */

import { STORAGE_KEYS, API_PROVIDERS, API_CONFIG } from '../config.js';
import { store } from './store.js';

class APIKeyManager {
    constructor() {
        this.storageKey = STORAGE_KEYS.API_KEYS;
        this.loadKeysFromStorage();
    }

    /**
     * Load API keys from localStorage into store
     */
    loadKeysFromStorage() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                const keys = JSON.parse(stored);
                store.setState('apiKeys', keys);
            }
        } catch (error) {
            console.error('Failed to load API keys from localStorage:', error);
        }
    }

    /**
     * Save a single API key
     * @param {string} provider - Provider name (xai, fal, replicate, huggingface)
     * @param {string} key - API key value
     */
    saveKey(provider, key) {
        const keys = this.getAllKeys();
        keys[provider] = key || null;

        // Update localStorage
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(keys));
        } catch (error) {
            console.error('Failed to save API key to localStorage:', error);
            throw new Error('Failed to save API key. Check browser storage permissions.');
        }

        // Update store
        store.updateState('apiKeys', { [provider]: key });

        return this;
    }

    /**
     * Get a single API key
     * @param {string} provider - Provider name
     * @returns {string|null} API key or null
     */
    getKey(provider) {
        return store.getState(`apiKeys.${provider}`);
    }

    /**
     * Get all API keys
     * @returns {Object} All API keys
     */
    getAllKeys() {
        return store.getState('apiKeys') || {
            xai: null,
            fal: null,
            replicate: null,
            huggingface: null
        };
    }

    /**
     * Clear a single API key
     * @param {string} provider - Provider name
     */
    clearKey(provider) {
        this.saveKey(provider, null);
        return this;
    }

    /**
     * Clear all API keys
     */
    clearAllKeys() {
        try {
            localStorage.removeItem(this.storageKey);
        } catch (error) {
            console.error('Failed to clear API keys from localStorage:', error);
        }

        store.setState('apiKeys', {
            xai: null,
            fal: null,
            replicate: null,
            huggingface: null
        });

        return this;
    }

    /**
     * Generate HTTP headers for API requests
     * @returns {Object} Headers object with API keys
     */
    getHeaders() {
        const keys = this.getAllKeys();
        const headers = {};

        Object.values(API_PROVIDERS).forEach(provider => {
            const key = keys[provider.name];
            if (key) {
                headers[provider.headerKey] = key;
            }
        });

        return headers;
    }

    /**
     * Test API key connection
     * @param {string} provider - Provider name
     * @param {string} key - API key to test (optional, uses stored key if not provided)
     *                       Pass null explicitly to test with server-side .env key
     * @returns {Promise<{valid: boolean, error: string|null}>}
     */
    async testConnection(provider, key = null) {
        const providerConfig = Object.values(API_PROVIDERS).find(p => p.name === provider);

        if (!providerConfig) {
            return { valid: false, error: 'Unknown provider' };
        }

        // If key is explicitly null (not undefined), test with server-side .env
        const useEnvKey = key === null && arguments.length > 1;
        const apiKey = useEnvKey ? null : (key || this.getKey(provider));

        // Only fail if not using .env and no key provided
        if (!apiKey && !useEnvKey) {
            return { valid: false, error: 'No API key provided' };
        }

        try {
            // For XAI, test with a simple conversation request
            if (provider === 'xai') {
                const headers = {
                    'Content-Type': 'application/json'
                };

                // Only add API key header if we have one (not testing .env)
                if (apiKey) {
                    headers[providerConfig.headerKey] = apiKey;
                }

                const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CONVERSATION}`, {
                    method: 'POST',
                    headers,
                    body: JSON.stringify({
                        sessionId: 'test-' + Date.now(),
                        message: 'test',
                        topK: 1
                    }),
                    signal: AbortSignal.timeout(10000) // 10 second timeout
                });

                if (response.ok) {
                    return { valid: true, error: null };
                } else if (response.status === 401 || response.status === 403) {
                    return { valid: false, error: 'Invalid API key' };
                } else {
                    const errorText = await response.text();
                    return { valid: false, error: `Server error: ${response.status}` };
                }
            }

            // For other providers, check service status
            const headers = {};

            // Only add API key header if we have one (not testing .env)
            if (apiKey) {
                headers[providerConfig.headerKey] = apiKey;
            }

            const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.SERVICES_STATUS}`, {
                headers,
                signal: AbortSignal.timeout(5000) // 5 second timeout
            });

            if (response.ok) {
                const data = await response.json();

                // Check if the specific service is enabled
                if (provider === 'fal') {
                    const isEnabled = data.imageGeneration?.enabled && data.imageGeneration?.provider === 'fal';
                    if (isEnabled) {
                        return { valid: true, error: null };
                    } else {
                        return { valid: false, error: 'Fal service not enabled on server' };
                    }
                }

                if (provider === 'replicate') {
                    const isEnabled = data.imageGeneration?.enabled && data.imageGeneration?.provider === 'replicate';
                    if (isEnabled) {
                        return { valid: true, error: null };
                    } else {
                        return { valid: false, error: 'Replicate service not enabled on server' };
                    }
                }

                if (provider === 'huggingface') {
                    const isEnabled = data.imageToImage?.enabled;
                    if (isEnabled) {
                        return { valid: true, error: null };
                    } else {
                        return { valid: false, error: 'HuggingFace service not enabled on server' };
                    }
                }

                return { valid: true, error: null };
            } else if (response.status === 401 || response.status === 403) {
                return { valid: false, error: 'Invalid API key' };
            } else {
                return { valid: false, error: `Server error: ${response.status}` };
            }

        } catch (error) {
            if (error.name === 'AbortError' || error.name === 'TimeoutError') {
                return { valid: false, error: 'Connection timeout' };
            }
            return { valid: false, error: error.message || 'Connection failed' };
        }
    }

    /**
     * Check which providers have valid keys
     * @returns {Promise<Object>} Object with provider status
     */
    async checkAllProviders() {
        const keys = this.getAllKeys();
        const results = {};

        for (const [provider, key] of Object.entries(keys)) {
            if (key) {
                results[provider] = await this.testConnection(provider, key);
            } else {
                results[provider] = { valid: false, error: 'No key set' };
            }
        }

        return results;
    }

    /**
     * Get provider status for display
     * @param {string} provider - Provider name
     * @returns {string} Status: 'connected', 'error', 'not-set'
     */
    getProviderStatus(provider) {
        const key = this.getKey(provider);
        if (!key) return 'not-set';

        // This is a synchronous method, so we can't test the connection here
        // The actual status will be determined by the UI calling testConnection
        return 'unknown';
    }
}

// Export singleton instance
export const apiKeyManager = new APIKeyManager();

// Export class for testing
export { APIKeyManager };
