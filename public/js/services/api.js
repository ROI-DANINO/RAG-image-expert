/**
 * API Service Layer
 * Wrapper for all backend API calls
 */

import { apiKeyManager } from '../state/api-keys.js';
import { API_CONFIG } from '../config.js';

class APIService {
    constructor() {
        this.baseURL = API_CONFIG.BASE_URL;
        this.timeout = API_CONFIG.TIMEOUT;
    }

    /**
     * Send a chat message to the conversation endpoint
     * @param {Object} params - Message parameters
     * @param {string} params.sessionId - Current session ID
     * @param {string} params.message - User message text
     * @param {Array} params.images - Optional array of base64 images
     * @param {number} params.topK - Number of context results to return
     * @returns {Promise<Object>} Response with assistant message and context
     */
    async sendMessage({ sessionId, message, images = null, topK = 5 }) {
        try {
            const requestBody = {
                sessionId,
                message,
                topK
            };

            if (images && images.length > 0) {
                requestBody.images = images;
            }

            const response = await fetch(API_CONFIG.ENDPOINTS.CONVERSATION, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...apiKeyManager.getHeaders()
                },
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) {
                throw new Error(`Server error: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Error sending message:', error);
            throw error;
        }
    }

    /**
     * Generate an image based on prompt and settings
     * @param {Object} params - Generation parameters
     * @returns {Promise<Object>} Generation result
     */
    async generateImage(params) {
        try {
            const response = await fetch(API_CONFIG.ENDPOINTS.GENERATE_IMAGE, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...apiKeyManager.getHeaders()
                },
                body: JSON.stringify(params)
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Generation failed: ${response.status} - ${errorText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Error generating image:', error);
            throw error;
        }
    }

    /**
     * Submit user feedback for a response
     * @param {Object} feedbackData - Feedback details
     * @returns {Promise<Object>} Success response
     */
    async submitFeedback(feedbackData) {
        try {
            const response = await fetch(API_CONFIG.ENDPOINTS.FEEDBACK, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...apiKeyManager.getHeaders()
                },
                body: JSON.stringify(feedbackData)
            });

            if (!response.ok) {
                throw new Error('Failed to submit feedback');
            }

            return await response.json();
        } catch (error) {
            console.error('Error submitting feedback:', error);
            throw error;
        }
    }

    /**
     * Get feedback statistics
     * @returns {Promise<Object>} Feedback stats
     */
    async getFeedbackStats() {
        try {
            const response = await fetch(API_CONFIG.ENDPOINTS.FEEDBACK_STATS, {
                headers: apiKeyManager.getHeaders()
            });

            if (!response.ok) {
                throw new Error('Failed to fetch feedback stats');
            }

            return await response.json();
        } catch (error) {
            console.error('Error fetching feedback stats:', error);
            throw error;
        }
    }

    /**
     * Get service status (image generation, memory, etc.)
     * @returns {Promise<Object>} Service status
     */
    async getServiceStatus() {
        try {
            const response = await fetch(API_CONFIG.ENDPOINTS.SERVICES_STATUS, {
                headers: apiKeyManager.getHeaders()
            });

            if (!response.ok) {
                throw new Error('Failed to fetch service status');
            }

            return await response.json();
        } catch (error) {
            console.error('Error fetching service status:', error);
            throw error;
        }
    }

    /**
     * Get session history
     * @param {string} sessionId - Session ID to retrieve
     * @returns {Promise<Object>} Session data
     */
    async getSessionHistory(sessionId) {
        try {
            const response = await fetch(`${API_CONFIG.ENDPOINTS.SESSIONS}/${sessionId}`, {
                headers: apiKeyManager.getHeaders()
            });

            if (!response.ok) {
                throw new Error('Failed to fetch session history');
            }

            return await response.json();
        } catch (error) {
            console.error('Error fetching session history:', error);
            throw error;
        }
    }

    /**
     * Get masked .env API keys
     * @returns {Promise<Object>} Masked keys
     */
    async getEnvKeys() {
        try {
            const response = await fetch(API_CONFIG.ENDPOINTS.API_KEYS_ENV);

            if (!response.ok) {
                throw new Error('Failed to fetch .env keys');
            }

            return await response.json();
        } catch (error) {
            console.error('Error fetching .env keys:', error);
            throw error;
        }
    }
}

// Export singleton instance
export const apiService = new APIService();
