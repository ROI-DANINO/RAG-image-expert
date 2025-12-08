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
        // Image generation endpoints disabled - pure LLM + RAG mode
        // GENERATE_IMAGE: '/generate-image',
        // GENERATE_IMAGE_MODELS: '/generate-image/models',
        // ENHANCE_IMAGE: '/enhance-image',
        // TRAIN_LORA: '/train-lora',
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

// Image generation configuration - DISABLED (pure LLM + RAG prompt engineering mode)
/*
export const IMAGE_GEN_DEFAULTS = {
    MODELS: [
        { id: 'nano-banana-pro', name: 'Nano Banana Pro (Default)', provider: 'fal' },
        { id: 'z-image-turbo', name: 'Z-Image Turbo (Ultra Fast)', provider: 'huggingface' },
        { id: 'flux-schnell', name: 'Flux Schnell (Fast)', provider: 'fal' },
        { id: 'flux-dev', name: 'Flux Dev (High Quality)', provider: 'fal' },
        { id: 'flux-pro', name: 'Flux Pro (Ultra)', provider: 'fal' }
    ],
    ASPECT_RATIOS: [
        { id: 'square_hd', label: 'Square (1:1)', width: 1024, height: 1024 },
        { id: 'portrait_16_9', label: 'Portrait (9:16)', width: 576, height: 1024 },
        { id: 'landscape_16_9', label: 'Landscape (16:9)', width: 1024, height: 576 },
        { id: 'portrait_4_3', label: 'Portrait (3:4)', width: 768, height: 1024 },
        { id: 'landscape_4_3', label: 'Landscape (4:3)', width: 1024, height: 768 }
    ],
    DEFAULT_SETTINGS: {
        model: 'nano-banana-pro',
        aspect_ratio: 'square_hd',
        num_images: 1,
        safety_tolerance: '2', // 1 (strict) to 5 (permissive)
        seed: null,
        enableEnhancement: true,  // Enable RAG + LLM prompt enhancement
        useImageToImage: true     // Use image-to-image mode when reference images attached
    }
};
*/

export const STORAGE_KEYS = {
    API_KEYS: 'apiKeys',
    SESSION_ID: 'sessionId',
    USER_PREFERENCES: 'userPreferences',
    USE_DB_SESSIONS: 'useDBSessions'
};
