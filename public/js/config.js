/**
 * Configuration constants for the RAG Image Expert UI
 */

export const API_CONFIG = {
    BASE_URL: window.location.origin,
    ENDPOINTS: {
        CONVERSATION: '/conversation',
        FEEDBACK: '/feedback',
        FEEDBACK_STATS: '/feedback/stats',
        SESSIONS: '/sessions',
        SERVICES_STATUS: '/services/status',
        API_KEYS_ENV: '/api-keys/env',
        GENERATE_IMAGE: '/generate-image',
        GENERATE_IMAGE_MODELS: '/generate-image/models',
        ENHANCE_IMAGE: '/enhance-image',
        TRAIN_LORA: '/train-lora',
        MEMORY_STATS: '/memory/stats',
        MEMORY_PREFERENCE: '/memory/preference'
    },
    TIMEOUT: 120000, // 2 minutes
    MAX_IMAGE_SIZE: 50 * 1024 * 1024 // 50MB
};

export const API_PROVIDERS = {
    XAI: {
        name: 'xai',
        label: 'Grok (xAI)',
        headerKey: 'X-XAI-API-Key',
        required: true,
        testEndpoint: '/conversation' // Will test with a simple query
    },
    FAL: {
        name: 'fal',
        label: 'Fal.ai',
        headerKey: 'X-FAL-API-Key',
        required: false,
        testEndpoint: '/services/status'
    },
    REPLICATE: {
        name: 'replicate',
        label: 'Replicate',
        headerKey: 'X-Replicate-API-Token',
        required: false,
        testEndpoint: '/services/status'
    },
    HUGGINGFACE: {
        name: 'huggingface',
        label: 'HuggingFace',
        headerKey: 'X-HuggingFace-API-Key',
        required: false,
        testEndpoint: '/services/status'
    }
};

export const UI_CONFIG = {
    MESSAGE_MAX_WIDTH: '70%',
    TEXTAREA_MIN_HEIGHT: 44,
    TEXTAREA_MAX_HEIGHT: 150,
    AUTO_SCROLL_THRESHOLD: 100,
    ANIMATION_DURATION: 300,
    DEBOUNCE_DELAY: 300
};

export const STORAGE_KEYS = {
    API_KEYS: 'apiKeys',
    SESSION_ID: 'sessionId',
    USER_PREFERENCES: 'userPreferences',
    USE_DB_SESSIONS: 'useDBSessions'
};
