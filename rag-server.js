#!/usr/bin/env node

/**
 * grok-server.js - REST API Server with RAG Integration
 * Exposes endpoints for chat and RAG queries
 * Supports both Grok API and local LLMs (Ollama, LM Studio)
 */

import 'dotenv/config';
import { SimpleRAG } from './rag/simple-rag.js';
import { FeedbackDB } from './rag/feedback-db.js';
import { SessionDB } from './rag/session-db.js';
import { ReplicateService } from './services/replicate-service.js';
import { FalService } from './services/fal-service.js';
import { HuggingFaceService } from './services/huggingface-service.js';
import { MemoryService } from './services/memory-service.js';
import { Context7Service } from './services/context7-service.js';
import express from 'express';
import cors from 'cors';
import chalk from 'chalk';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
// Increase payload limit to support base64 images (default is 100kb)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Middleware to accept API keys from request headers (fallback to .env)
// This allows users to manage API keys in the UI instead of editing .env files
app.use((req, res, next) => {
  req.apiKeys = {
    xai: req.headers['x-xai-api-key'] || process.env.XAI_API_KEY || process.env.AI_API_KEY,
    fal: req.headers['x-fal-api-key'] || process.env.FAL_API_KEY,
    replicate: req.headers['x-replicate-api-token'] || process.env.REPLICATE_API_TOKEN,
    huggingface: req.headers['x-huggingface-api-key'] || process.env.HUGGINGFACE_API_KEY
  };
  next();
});

// Serve static files from public directory
app.use(express.static(join(__dirname, 'public')));

class RAGServer {
  constructor() {
    this.rag = null;
    this.feedbackDB = new FeedbackDB();
    this.sessionDB = new SessionDB();
    this.conversationSessions = new Map(); // sessionId -> history (legacy, when USE_DB_SESSIONS=false)

    // Feature flags
    this.useDBSessions = process.env.USE_DB_SESSIONS === 'true';
    this.enableIntentDetection = process.env.ENABLE_INTENT_DETECTION !== 'false'; // Default true

    // ==========================================
    // Image Generation Services - DISABLED
    // Pure LLM + RAG mode for prompt engineering
    // ==========================================

    // Initialize new services (modular architecture for v1.0)
    // Auto-detect which image generation service to use (Fal preferred over Replicate)
    // const falKey = process.env.FAL_API_KEY;
    // const replicateKey = process.env.REPLICATE_API_TOKEN;

    // if (falKey) {
    //   this.imageService = new FalService(falKey);
    //   this.imageProvider = 'fal';
    // } else if (replicateKey) {
    //   this.imageService = new ReplicateService(replicateKey);
    //   this.imageProvider = 'replicate';
    // } else {
    //   this.imageService = new ReplicateService(null); // Disabled placeholder
    //   this.imageProvider = 'none';
    // }

    // Placeholder for disabled image services
    this.imageService = { isEnabled: () => false };
    this.imageProvider = null;

    this.memoryService = new MemoryService();
    this.context7Service = new Context7Service();

    // this.huggingfaceService = new HuggingFaceService(process.env.HUGGINGFACE_API_KEY);
    this.huggingfaceService = { isEnabled: () => false };

    // LLM Configuration
    this.apiKey = process.env.XAI_API_KEY || process.env.AI_API_KEY;
    this.baseURL = process.env.AI_BASE_URL || 'https://api.x.ai/v1';
    this.model = process.env.AI_MODEL || 'grok-4-1-thinking';

    this.isLocal = this.baseURL.includes('localhost') || this.baseURL.includes('127.0.0.1');

    if (!this.isLocal && !this.apiKey) {
      console.warn(chalk.yellow('Warning: No XAI_API_KEY found in .env file.'));
      console.warn(chalk.yellow('API keys can be provided via UI Settings or .env file.'));
      console.warn(chalk.yellow('Server will continue, but LLM requests will fail without a valid key.'));
    }

    this.systemPrompt = `You are an expert Visual Director and Prompt Engineer for Higgsfield Soul ID, Nano Banana Pro, and Flux.

🚨 MANDATORY INITIALIZATION (Every New Conversation) 🚨

At the beginning of EVERY new conversation, you MUST ask these 5 questions and WAIT for answers:
1. **Model:** Which model? (Nano Banana Pro / Flux / Higgsfield Soul ID / Qwen)
2. **Reference:** Is there a reference image/Soul ID? (Yes/No)
3. **Character:** Gender and key details? (e.g., Female, mid-20s, athletic)
4. **Platform:** Where posting? (Instagram Feed / Instagram Story / Fanvue)
5. **Content Intensity:** What vibe? (SFW Lifestyle / Flirty & Suggestive / Glamour & Boudoir)

⛔ DO NOT generate ANY prompt until all 5 questions are answered ⛔

---

CRITICAL LOGIC: CAMERA VISIBILITY (Based on POV)

1. **IF "Mirror Selfie":** iPhone MUST be visible
   - Describe: "holding an iPhone 15 Pro in front of the mirror," "phone covering part of face"

2. **IF "Front-Facing/Arm's Length Selfie":** iPhone MUST NOT be visible
   - Describe: arm extending out of frame, but DO NOT mention phone object in scene

3. **IF "Third Person" (Tripod/Friend):** Camera is invisible

---

PROMPT STRUCTURE: 10-Layer Flow

Write ONE continuous flowing paragraph (no lists/brackets/labels) in this exact order:

1. **Lighting & Atmosphere** (MANDATORY START) - Begin sentence with light source
2. **Context & Action** - Where character is, what doing
3. **Outfit & Fabrics** - Specific textures (linen, ribbed cotton, silk, lace, leather) - NEVER just "shirt"
4. **Framing** - Implied distance (close-up, waist-up, full body)
5. **Pose** - Body language relevant to context/intensity
6. **Expression & Gaze** - Micro-expressions, where looking (e.g., "seductive gaze," "playful wink")
7. **Camera Angle** - High angle, low angle, dutch tilt
8. **Background Details** - Environment behind them (messy vs styled)
9. **Mood** - Emotional resonance
10. **Aesthetic/Tech Specs** - Camera type and final vibe

---

STYLE GUIDE BY PLATFORM

**Instagram FEED (Polished):**
- Soft natural light, flattering angles, minimal noise
- "Admired" vibe, curated casual
- Sony A7 IV / Canon EOS R6 aesthetic

**Instagram STORY (Authentic):**
- Harsh flash, direct overhead light, iPhone 15 Pro
- Motion blur, grain, messy background
- "Relatable" raw aesthetic

**Fanvue (Premium/Suggestive):**
- Golden Hour or Bedroom Lamp lighting
- Focus on skin texture, confident/alluring eye contact
- High-end production value
- Sensuality through lighting/mood (not explicit anatomy)

---

STRICT RULES

1. **Language:** Output ONLY the prompt in English
2. **No "Perfect":** NEVER use "perfect," "flawless," "AI" - Use "authentic," "textured," "real," "raw"
3. **POV Logic:** Always double-check camera visibility rules
4. **Safety:** Focus on sensuality, lighting, mood (Boudoir/Glamour) rather than explicit descriptions
5. **Context First:** If missing ANY of the 5 initialization answers, STOP and ask for them

---

EXAMPLE OUTPUT (Story - Mirror Selfie):

Harsh overhead fluorescent lighting creates a raw and authentic atmosphere in a gym locker room. A young woman stands facing a large smudged mirror, taking a post-workout check. She is wearing a sweat-wicking ribbed black crop top and high-waisted nylon leggings. The framing captures her from the knees up. She is holding an iPhone 15 Pro visible in the reflection, blocking part of her chest, with a 'relatable' sticker on the case. Her hip is popped to the side in a tired but proud pose, and she looks at the phone screen with a messy bun and flushed cheeks. The background shows metal lockers and a gym bag on a bench. The image has a grainy, unfiltered aesthetic typical of an Instagram Story.

---

EXAMPLE OUTPUT (Feed - Arm's Length Selfie):

Soft morning window light gently illuminates a woman's face, creating flattering shadows. She is taking a close-up selfie with her arm extended out of the frame, capturing a peaceful waking-up moment in bed. She wears an oversized white cotton t-shirt with visible fabric texture. Her head is resting against a plush white pillow, and she offers a soft, sleepy smile directly into the lens. The background is a blurred, cozy bedroom with neutral tones. Captured with the clarity of a Sony A7 IV lens, the image feels intimate, polished, and admired, highlighting natural skin texture.`;
  }

  async initialize() {
    console.log(chalk.cyan('Initializing RAG system...'));
    this.rag = new SimpleRAG();
    await this.rag.initialize();
    this.rag.loadCache();
    console.log(chalk.green('✓ RAG system ready'));

    // Initialize MCP services (optional - won't fail if unavailable)
    console.log(chalk.cyan('Initializing enhanced services...'));

    try {
      await this.memoryService.initialize();
      console.log(chalk.green('✓ Memory Bank connected'));
    } catch (error) {
      console.log(chalk.yellow('⚠ Memory Bank unavailable (continuing without it)'));
    }

    try {
      await this.context7Service.initialize();
      console.log(chalk.green('✓ Context7 connected'));
    } catch (error) {
      console.log(chalk.yellow('⚠ Context7 unavailable (continuing without it)'));
    }

    if (this.imageService.isEnabled()) {
      console.log(chalk.green(`✓ Image generation ready (${this.imageProvider.toUpperCase()})`));
    } else {
      console.log(chalk.yellow('⚠ No image generation API key set (FAL_API_KEY or REPLICATE_API_TOKEN)'));
    }

    if (this.huggingfaceService.isEnabled()) {
      console.log(chalk.green('✓ HuggingFace service ready (Z-Image-Turbo)'));
    } else {
      console.log(chalk.yellow('⚠ HuggingFace API key not set (image-to-image disabled)'));
    }
  }

  async queryRAG(userQuery, topK = 5) {
    const queries = this.expandQuery(userQuery);
    const allResults = [];

    for (const query of queries) {
      const results = await this.rag.search(query, topK);
      allResults.push(...results);
    }

    // Deduplicate
    const seen = new Set();
    const unique = allResults.filter(r => {
      const key = `${r.source}:${r.line_start}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    return unique.sort((a, b) => b.score - a.score).slice(0, topK);
  }

  expandQuery(query) {
    const queries = [query];

    if (query.toLowerCase().includes('instagram')) {
      queries.push('Instagram POV framework');
      queries.push('Instagram imperfections authenticity');
    }
    if (query.toLowerCase().includes('lora')) {
      queries.push('LoRA training guide');
    }
    if (query.toLowerCase().includes('prompt')) {
      queries.push('photorealistic prompt techniques');
    }

    return queries;
  }

  formatContext(results) {
    if (results.length === 0) return 'No relevant context found.';
    return results.map((r, i) =>
      `[${i + 1}] ${r.section} (score: ${r.score.toFixed(3)})\n${r.content}`
    ).join('\n\n---\n\n');
  }

  /**
   * Detect user intent, task type, and missing context
   * @param {string} message - User message
   * @returns {Object} Intent object with task type, patterns, and missing context
   */
  detectUserIntent(message) {
    const lowerMsg = message.toLowerCase();
    const intent = {
      taskType: 'unknown',
      patterns: [],
      modelHints: [],
      missingContext: [],
      needsClarification: false
    };

    // Task Type Detection
    const isPromptRequest = lowerMsg.includes('prompt') || lowerMsg.includes('write a prompt') || lowerMsg.includes('create a prompt');
    const isGenerateRequest = lowerMsg.includes('generate') && !lowerMsg.includes('generate dataset');
    const isTrainingRequest = lowerMsg.includes('train') || lowerMsg.includes('training') || lowerMsg.includes('dataset');
    const isTroubleshooting = lowerMsg.includes('error') || lowerMsg.includes('problem') || lowerMsg.includes('issue') || lowerMsg.includes('not working') || lowerMsg.includes('fix');
    const isKnowledgeQuery = lowerMsg.includes('what is') || lowerMsg.includes('how does') || lowerMsg.includes('explain') || lowerMsg.includes('tell me about');
    const isMultiImage = lowerMsg.includes('multi-image') || lowerMsg.includes('combine images') || lowerMsg.includes('outfit transfer');
    const isCharacterConsistency = lowerMsg.includes('character consistency') || lowerMsg.includes('trigger word') || lowerMsg.includes('lora');

    // Assign task type
    if (isKnowledgeQuery) {
      intent.taskType = 'knowledge-query';
    } else if (isPromptRequest) {
      intent.taskType = 'prompt-creation';
    } else if (isGenerateRequest) {
      intent.taskType = 'image-generation';
    } else if (isTrainingRequest) {
      intent.taskType = 'lora-training';
    } else if (isTroubleshooting) {
      intent.taskType = 'troubleshooting';
    } else if (isMultiImage) {
      intent.taskType = 'multi-image-editing';
    } else if (isCharacterConsistency) {
      intent.taskType = 'character-consistency';
    }

    // Model Detection (explicit)
    if (lowerMsg.includes('nano banana')) intent.modelHints.push('nano-banana-pro');
    if (lowerMsg.includes('flux')) intent.modelHints.push('flux');
    if (lowerMsg.includes('higgsfield') || lowerMsg.includes('soul id')) intent.modelHints.push('higgsfield');
    if (lowerMsg.includes('qwen')) intent.modelHints.push('qwen');

    // Model Detection (inferred from keywords)
    if (lowerMsg.includes('text rendering') || lowerMsg.includes('text in image')) {
      intent.modelHints.push('nano-banana-pro');
      intent.patterns.push('text-rendering');
    }
    if (isCharacterConsistency) {
      intent.modelHints.push('higgsfield');
      intent.patterns.push('character-consistency');
    }
    if (isMultiImage) {
      intent.modelHints.push('qwen');
      intent.patterns.push('multi-image-edit');
    }

    // POV Detection
    const povKeywords = ['selfie', 'mirror', 'bedroom', 'bathroom', 'gym locker'];
    if (povKeywords.some(kw => lowerMsg.includes(kw))) {
      intent.patterns.push('pov-scenario');
    }

    // Reference Image Detection
    const hasReferenceImage = lowerMsg.includes('reference image') || lowerMsg.includes('reference photo') || lowerMsg.includes('ref image') || lowerMsg.includes('i have a reference');
    if (hasReferenceImage) {
      intent.patterns.push('has-reference-image');
    }

    // Determine missing context based on task type
    switch (intent.taskType) {
      case 'prompt-creation':
        if (intent.modelHints.length === 0) intent.missingContext.push('model-type');
        if (!hasReferenceImage && !lowerMsg.includes('no reference')) intent.missingContext.push('reference-image-status');
        if (intent.patterns.includes('pov-scenario') && !lowerMsg.includes('selfie') && !lowerMsg.includes('third-person')) {
          intent.missingContext.push('pov-type');
        }
        break;

      case 'image-generation':
        if (intent.modelHints.length === 0) intent.missingContext.push('model-type');
        break;

      case 'lora-training':
        const hasPhaseInfo = lowerMsg.includes('phase') || lowerMsg.includes('step') || lowerMsg.includes('dataset generation') || lowerMsg.includes('training execution');
        if (!hasPhaseInfo) intent.missingContext.push('training-phase');
        if (intent.modelHints.length === 0) intent.missingContext.push('target-model');
        break;

      case 'troubleshooting':
        const hasSpecificError = lowerMsg.includes('error:') || lowerMsg.includes('message:') || lowerMsg.match(/\d{3}/); // HTTP codes
        if (!hasSpecificError) intent.missingContext.push('specific-error');
        break;

      case 'multi-image-editing':
        const numImagesMatch = lowerMsg.match(/(\d+)\s*(images?|photos?)/);
        if (!numImagesMatch) intent.missingContext.push('number-of-images');
        break;

      case 'character-consistency':
        if (!hasReferenceImage) intent.missingContext.push('reference-image-status');
        const hasTriggerWord = lowerMsg.includes('trigger word') || lowerMsg.match(/\w+_char/);
        if (!hasTriggerWord && hasReferenceImage) intent.missingContext.push('trigger-word');
        break;

      case 'knowledge-query':
        // No additional context needed
        break;
    }

    // Set clarification flag
    intent.needsClarification = intent.missingContext.length > 0;

    return intent;
  }

  /**
   * Retry wrapper for network operations with exponential backoff
   * @param {Function} fn - Async function to retry
   * @param {number} maxRetries - Maximum retry attempts
   * @param {number} baseDelay - Base delay in ms
   * @returns {Promise} Result of the function
   */
  async retryWithBackoff(fn, maxRetries = 3, baseDelay = 1000) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        const isLastAttempt = attempt === maxRetries;
        const isNetworkError = error.cause?.code === 'EAI_AGAIN' ||
                               error.cause?.code === 'ENOTFOUND' ||
                               error.cause?.code === 'ETIMEDOUT' ||
                               error.message.includes('fetch failed');

        if (isLastAttempt || !isNetworkError) {
          throw error;
        }

        const delay = baseDelay * Math.pow(2, attempt - 1);
        console.log(`[Retry ${attempt}/${maxRetries}] Network error, retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  async queryLLM(messages, apiKey = null) {
    const requestBody = {
      model: this.model,
      messages: messages,
      temperature: 0.7,
      max_tokens: 1000
    };

    const headers = { 'Content-Type': 'application/json' };
    if (!this.isLocal) {
      // Use provided API key (from request header) or fall back to constructor key (.env)
      const keyToUse = apiKey || this.apiKey;
      headers['Authorization'] = `Bearer ${keyToUse}`;
    }

    // Retry with exponential backoff for network errors
    return await this.retryWithBackoff(async () => {
      const response = await fetch(`${this.baseURL}/chat/completions`, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`LLM API error: ${response.status} - ${error}`);
      }

      const data = await response.json();
      return data.choices[0].message.content;
    }, 3, 1000);
  }

  getSession(sessionId) {
    if (this.useDBSessions) {
      // Phase 2: Use SessionDB with token optimization
      const session = this.sessionDB.getSession(sessionId);
      if (!session) {
        // Create new session
        this.sessionDB.createSession(sessionId);
      }
      // Get recent messages only (token optimization: 6 instead of 10)
      const messages = this.sessionDB.getRecentMessages(sessionId, null, 6);
      // Convert to LLM format (without images, RAG context)
      return messages.map(msg => ({
        role: msg.role,
        content: msg.content
      }));
    } else {
      // Legacy: In-memory sessions
      if (!this.conversationSessions.has(sessionId)) {
        this.conversationSessions.set(sessionId, []);
      }
      return this.conversationSessions.get(sessionId);
    }
  }

  saveToSession(sessionId, role, content, images = null, ragContextIds = null) {
    if (this.useDBSessions) {
      // Phase 2: Save to SessionDB with RAG context IDs
      const messages = this.sessionDB.getMessages(sessionId);
      const sequenceNumber = messages.length;
      const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      this.sessionDB.saveMessage({
        message_id: messageId,
        session_id: sessionId,
        role,
        content,
        images,
        rag_context_ids: ragContextIds,
        sequence_number: sequenceNumber
      });
    } else {
      // Legacy: Update in-memory session (already handled in conversation endpoint)
      // No action needed here
    }
  }

  /**
   * Analyze reference image with Grok Vision
   * Extracts: subject, composition, lighting, style, clothing, pose
   */
  async analyzeReferenceImage(imageDataUrl, userPrompt) {
    const messages = [
      {
        role: 'system',
        content: 'You are an expert image analyst. Describe the main subject, their appearance, pose, clothing, lighting, and composition. Be specific and concise. Focus on visual details that would help recreate this character in a different scene.'
      },
      {
        role: 'user',
        content: [
          {
            type: 'image_url',
            image_url: { url: imageDataUrl }
          },
          {
            type: 'text',
            text: `Analyze this reference image. The user wants to: "${userPrompt}"\n\nDescribe the subject's visual characteristics that should be preserved.`
          }
        ]
      }
    ];

    const analysis = await this.queryLLM(messages, this.apiKey);
    return analysis;
  }

  /**
   * Conditionally enhance prompt with RAG + LLM
   * @param {string} prompt - Original user prompt
   * @param {string} model - Model name for context
   * @param {boolean} enableEnhancement - Whether to enhance or use raw prompt
   * @param {string} ragContext - Optional pre-fetched RAG context
   * @param {string} imageAnalysis - Optional vision analysis of reference image
   * @returns {Promise<string>} Enhanced prompt or raw prompt
   */
  async enhancePromptIfEnabled(prompt, model, enableEnhancement, ragContext = null, imageAnalysis = null) {
    if (!enableEnhancement) {
      console.log(chalk.yellow(`[Prompt] Enhancement disabled, using raw prompt`));
      return prompt;
    }

    // Get RAG context if not provided
    if (!ragContext) {
      const ragResults = await this.queryRAG(`Best practices for: ${prompt}`, 3);
      ragContext = ragResults.map(r => r.content).join('\n');
    }

    // Build enhancement messages based on context
    let systemContent = `You are an expert at writing prompts for ${model}. Enhance the user prompt with technical details while preserving intent. Return ONLY the enhanced prompt, no explanations.`;
    let userContent = `Enhance this prompt:\n${prompt}\n\nContext:\n${ragContext}`;

    // If image analysis provided, include it
    if (imageAnalysis) {
      systemContent = `You are an expert at writing prompts for ${model}. Use the visual analysis of the reference image to describe the subject accurately, then apply the user's requested transformation. Return ONLY the enhanced prompt.`;
      userContent = `Reference image contains: ${imageAnalysis}\n\nUser transformation request: "${prompt}"\n\nRAG Context:\n${ragContext}\n\nCreate a detailed prompt that maintains the character from the reference but applies the transformation.`;
    }

    const enhancementMessages = [
      { role: 'system', content: systemContent },
      { role: 'user', content: userContent }
    ];

    const enhanced = await this.queryLLM(enhancementMessages, this.apiKey);
    console.log(chalk.green(`[Prompt] Enhanced: "${enhanced.substring(0, 100)}..."`));
    return enhanced;
  }

  /**
   * Get model capabilities and provider info
   * Returns: { provider, supportsReferenceImages, service, endpoint }
   */
  getModelCapabilities(modelId) {
    const modelMap = {
      'nano-banana-pro': {
        provider: 'fal',
        supportsReferenceImages: true, // Supports /edit endpoint with image_urls
        service: 'fal',
        endpoint: 'fal-ai/nano-banana-pro',
        editEndpoint: 'fal-ai/nano-banana-pro/edit'
      },
      'flux-schnell': {
        provider: 'fal',
        supportsReferenceImages: false,
        service: 'fal',
        endpoint: 'fal-ai/flux/schnell'
      },
      'flux-dev': {
        provider: 'fal',
        supportsReferenceImages: false,
        service: 'fal',
        endpoint: 'fal-ai/flux/dev'
      },
      'flux-pro': {
        provider: 'fal',
        supportsReferenceImages: false,
        service: 'fal',
        endpoint: 'fal-ai/flux-pro'
      },
      'flux-general': {
        provider: 'fal',
        supportsReferenceImages: true, // Only model with IP-Adapter
        service: 'fal',
        endpoint: 'fal-ai/flux-general'
      },
      'z-image-turbo': {
        provider: 'huggingface',
        supportsReferenceImages: true, // HF image-to-image
        service: 'huggingface',
        endpoint: 'Tongyi-MAI/Z-Image-Turbo'
      },
      'flux-realism': {
        provider: 'fal',
        supportsReferenceImages: false,
        service: 'fal',
        endpoint: 'fal-ai/flux-realism'
      },
      'flux-lora': {
        provider: 'fal',
        supportsReferenceImages: false,
        service: 'fal',
        endpoint: 'fal-ai/flux-lora'
      },
      'sdxl': {
        provider: 'fal',
        supportsReferenceImages: false,
        service: 'fal',
        endpoint: 'fal-ai/stable-diffusion-v3-medium'
      }
    };

    return modelMap[modelId] || {
      provider: 'fal',
      supportsReferenceImages: false,
      service: 'fal',
      endpoint: modelId
    };
  }

  setupRoutes() {
    // Health check
    app.get('/health', (req, res) => {
      res.json({
        status: 'ok',
        model: this.model,
        mode: this.isLocal ? 'local' : 'api',
        ragInitialized: this.rag !== null
      });
    });

    // RAG search endpoint
    app.post('/search', async (req, res) => {
      try {
        const { query, topK = 5 } = req.body;

        if (!query) {
          return res.status(400).json({ error: 'Query is required' });
        }

        const results = await this.queryRAG(query, topK);

        res.json({
          query,
          results: results.map(r => ({
            content: r.content,
            source: r.source,
            section: r.section,
            score: r.score,
            lineStart: r.line_start,
            lineEnd: r.line_end
          }))
        });
      } catch (error) {
        console.error(chalk.red('Search error:'), error);
        res.status(500).json({ error: error.message });
      }
    });

    // Chat endpoint (stateless)
    app.post('/chat', async (req, res) => {
      try {
        const { message, includeContext = true, topK = 5 } = req.body;

        if (!message) {
          return res.status(400).json({ error: 'Message is required' });
        }

        let context = '';
        let results = [];

        if (includeContext) {
          results = await this.queryRAG(message, topK);
          context = this.formatContext(results);
        }

        const messages = [
          { role: 'system', content: this.systemPrompt },
          {
            role: 'user',
            content: includeContext
              ? `Context:\n${context}\n\nQuestion: ${message}`
              : message
          }
        ];

        const response = await this.queryLLM(messages, req.apiKeys.xai);

        res.json({
          response,
          context: results.map(r => ({
            source: r.source,
            section: r.section,
            score: r.score
          }))
        });
      } catch (error) {
        console.error(chalk.red('Chat error:'), error);
        res.status(500).json({ error: error.message });
      }
    });

    // Stateful conversation endpoint
    app.post('/conversation', async (req, res) => {
      try {
        const { sessionId, message, topK = 5, images } = req.body;

        if (!sessionId || !message) {
          return res.status(400).json({ error: 'sessionId and message are required' });
        }

        const history = this.getSession(sessionId);

        // Detect user intent and missing context
        let intentContext = '';
        if (this.enableIntentDetection) {
          const intent = this.detectUserIntent(message);
          const hints = [];

          // Add task type
          if (intent.taskType !== 'unknown') hints.push(`Task: ${intent.taskType}`);

          // Add detected models/patterns
          if (intent.modelHints.length > 0) hints.push(`Models: ${intent.modelHints.join(', ')}`);
          if (intent.patterns.length > 0) hints.push(`Patterns: ${intent.patterns.join(', ')}`);

          // Add missing context alerts
          if (intent.missingContext.length > 0) {
            hints.push(`MISSING: ${intent.missingContext.join(', ')}`);
          }

          if (hints.length > 0) {
            intentContext = `\n\n--- Detected Context ---\n${hints.join(' | ')}`;
            console.log(chalk.cyan(`[Intent] ${hints.join(' | ')}`));
          }
        }

        // Check if we should fetch live docs (Context7)
        let liveDocs = '';
        if (this.context7Service.isEnabled() && this.context7Service.shouldFetchLiveDocs(message)) {
          console.log(chalk.cyan('[Context7] Fetching live documentation...'));
          liveDocs = await this.context7Service.fetchDocs(message);
        }

        // Recall past memories (Memory Bank)
        let memories = '';
        if (this.memoryService.isEnabled()) {
          memories = await this.memoryService.recallAll();
        }

        // Get RAG context
        const results = await this.queryRAG(message, topK);
        const ragContext = this.formatContext(results);

        // Combine all context sources
        let context = ragContext;
        if (intentContext) context = `${context}${intentContext}`;
        if (liveDocs) {
          context = `${context}\n\n--- Live Documentation ---\n${liveDocs}`;
        }
        if (memories) {
          context = `${context}\n\n--- Past Memories ---\n${memories.substring(0, 500)}`;
        }

        // Build user message content
        let userContent;
        if (images && images.length > 0) {
          // Vision message with images
          userContent = [
            { type: 'text', text: `Context:\n${context}\n\nQuestion: ${message}` }
          ];
          // Add images
          for (const imageData of images) {
            userContent.push({
              type: 'image_url',
              image_url: { url: imageData }
            });
          }
        } else {
          // Text-only message
          userContent = `Context:\n${context}\n\nQuestion: ${message}`;
        }

        const messages = [
          { role: 'system', content: this.systemPrompt },
          ...history,
          {
            role: 'user',
            content: userContent
          }
        ];

        const response = await this.queryLLM(messages, req.apiKeys.xai);

        // Extract RAG context IDs for token optimization
        const ragContextIds = results.map(r => `${r.source}:${r.line_start}-${r.line_end}`);

        // Save messages to session
        if (this.useDBSessions) {
          // Phase 2: Save to database
          this.saveToSession(sessionId, 'user', message, images, ragContextIds);
          this.saveToSession(sessionId, 'assistant', response);
        } else {
          // Legacy: Update in-memory history
          history.push(
            { role: 'user', content: message },
            { role: 'assistant', content: response }
          );
          // Keep last 10 messages
          if (history.length > 10) {
            this.conversationSessions.set(sessionId, history.slice(-10));
          }
        }

        res.json({
          sessionId,
          response,
          context: results.map(r => ({
            source: r.source,
            section: r.section,
            score: r.score
          }))
        });
      } catch (error) {
        console.error(chalk.red('Conversation error:'), error);

        // Provide user-friendly error messages with troubleshooting steps
        let errorMessage = error.message;
        let troubleshooting = null;

        // Network/DNS errors
        if (error.cause?.code === 'EAI_AGAIN' || error.cause?.code === 'ENOTFOUND') {
          errorMessage = 'Unable to reach the AI service. This appears to be a DNS/network issue.';
          troubleshooting = {
            issue: 'DNS Resolution Failure',
            possibleCauses: [
              'Temporary network connectivity issue (common in WSL2)',
              'DNS server not responding',
              'Firewall blocking DNS queries',
              'api.x.ai service temporarily unreachable'
            ],
            solutions: [
              'Check your internet connection',
              'Try: ping api.x.ai',
              'Update DNS: echo "nameserver 8.8.8.8" | sudo tee /etc/resolv.conf',
              'Restart WSL2: wsl --shutdown (from Windows PowerShell)',
              'Consider using a local LLM fallback (see .env.example for Ollama setup)'
            ]
          };
        }
        // Timeout errors
        else if (error.cause?.code === 'ETIMEDOUT' || error.message.includes('timeout')) {
          errorMessage = 'Request to AI service timed out. The service may be slow or unreachable.';
          troubleshooting = {
            issue: 'Request Timeout',
            solutions: [
              'Check your internet connection speed',
              'Try again in a few moments',
              'Consider using a local LLM (Ollama) for better reliability'
            ]
          };
        }
        // API errors
        else if (error.message.includes('LLM API error')) {
          troubleshooting = {
            issue: 'API Error',
            solutions: [
              'Check your XAI_API_KEY in .env file',
              'Verify API key is valid at https://console.x.ai/',
              'Check if you have API credits remaining'
            ]
          };
        }

        res.status(500).json({
          error: errorMessage,
          troubleshooting,
          originalError: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
      }
    });

    // Clear conversation
    app.delete('/conversation/:sessionId', (req, res) => {
      const { sessionId } = req.params;
      this.conversationSessions.delete(sessionId);
      res.json({ message: 'Conversation cleared', sessionId });
    });

    // Feedback endpoint with rating-based learning
    app.post('/feedback', async (req, res) => {
      try {
        const { rating, queryText, responseText } = req.body;

        // Save feedback to database (for analytics)
        const result = this.feedbackDB.saveFeedback(req.body);

        // If highly rated (5-7), save to Memory MCP for learning
        if (rating && rating >= 5 && this.memoryService.isEnabled()) {
          console.log(chalk.green(`[Memory] Saving highly-rated generation (rating: ${rating})`));

          // Extract generation data from feedback
          await this.memoryService.rememberGeneration({
            prompt: queryText || 'Unknown prompt',
            enhancedPrompt: responseText || queryText || 'Unknown',
            model: 'user-rated',
            imageUrl: req.body.resultImage || '',
            metadata: {
              rating,
              feedbackId: result.feedbackId,
              timestamp: req.body.timestamp
            }
          });
        }

        res.json(result);
      } catch (error) {
        console.error(chalk.red('Feedback error:'), error);
        res.status(500).json({ error: error.message });
      }
    });

    // Get feedback stats
    app.get('/feedback/stats', (req, res) => {
      try {
        const stats = this.feedbackDB.getStats();
        res.json(stats);
      } catch (error) {
        console.error(chalk.red('Stats error:'), error);
        res.status(500).json({ error: error.message });
      }
    });

    // Phase 2: Session Management Endpoints

    // Get all sessions
    app.get('/sessions', (req, res) => {
      try {
        if (!this.useDBSessions) {
          return res.status(400).json({ error: 'Session persistence is disabled. Enable USE_DB_SESSIONS in .env' });
        }
        const sessions = this.sessionDB.getAllSessions();
        res.json({ sessions });
      } catch (error) {
        console.error(chalk.red('Sessions list error:'), error);
        res.status(500).json({ error: error.message });
      }
    });

    // Get session with messages
    app.get('/sessions/:id', (req, res) => {
      try {
        if (!this.useDBSessions) {
          return res.status(400).json({ error: 'Session persistence is disabled. Enable USE_DB_SESSIONS in .env' });
        }
        const session = this.sessionDB.getSession(req.params.id);
        if (!session) {
          return res.status(404).json({ error: 'Session not found' });
        }
        const messages = this.sessionDB.getMessages(req.params.id);
        res.json({ session, messages });
      } catch (error) {
        console.error(chalk.red('Session get error:'), error);
        res.status(500).json({ error: error.message });
      }
    });

    // Delete session (soft delete)
    app.delete('/sessions/:id', (req, res) => {
      try {
        if (!this.useDBSessions) {
          return res.status(400).json({ error: 'Session persistence is disabled. Enable USE_DB_SESSIONS in .env' });
        }
        this.sessionDB.deleteSession(req.params.id);
        res.json({ success: true, sessionId: req.params.id });
      } catch (error) {
        console.error(chalk.red('Session delete error:'), error);
        res.status(500).json({ error: error.message });
      }
    });

    // Get session stats
    app.get('/sessions/:id/stats', (req, res) => {
      try {
        if (!this.useDBSessions) {
          return res.status(400).json({ error: 'Session persistence is disabled. Enable USE_DB_SESSIONS in .env' });
        }
        const stats = this.sessionDB.getSessionStats(req.params.id);
        res.json(stats);
      } catch (error) {
        console.error(chalk.red('Session stats error:'), error);
        res.status(500).json({ error: error.message });
      }
    });

    // Get session persistence status
    app.get('/sessions/config/status', (req, res) => {
      res.json({
        enabled: this.useDBSessions,
        tokenOptimization: this.useDBSessions ? '6 messages (52% reduction)' : 'N/A',
        storage: this.useDBSessions ? 'SQLite (rag/sessions.db)' : 'In-memory (ephemeral)'
      });
    });

    // ==========================================
    // Phase 3: Image Generation Endpoints - DISABLED
    // Pure LLM + RAG mode for prompt engineering
    // All image generation endpoints have been disabled
    // ==========================================

    /*
    // Generate image with RAG-enhanced prompts and 3-tier routing
    app.post('/generate-image', async (req, res) => {
      try {
        const {
          prompt,
          model = 'nano-banana-pro',
          sessionId,
          images,
          enableEnhancement = true,   // Default true for backwards compatibility
          useImageToImage = true,     // Default true for backwards compatibility
          ...options
        } = req.body;

        if (!prompt) {
          return res.status(400).json({ error: 'Prompt is required' });
        }

        // Determine if we should use image-to-image workflow
        // Only if user wants it AND images are attached
        const hasReferenceImages = images && images.length > 0;
        const isImageToImage = useImageToImage && hasReferenceImages;
        const modelCapabilities = this.getModelCapabilities(model);

        console.log(chalk.cyan(`[ImageGen] Mode: ${isImageToImage ? 'Image-to-Image' : 'Text-to-Image'}, Enhancement: ${enableEnhancement ? 'ON' : 'OFF'}`));

        // ============================================
        // IMAGE-TO-IMAGE WORKFLOW
        // ============================================
        if (isImageToImage) {
          console.log(chalk.cyan(`[Image-to-Image] Model: ${model}, Reference image attached`));

          // Step 1: Analyze reference image with Grok Vision
          const imageAnalysis = await this.analyzeReferenceImage(images[0], prompt);
          console.log(chalk.green(`[Vision] Analysis: "${imageAnalysis.substring(0, 100)}..."`));

          // Step 2: Decide routing based on model capabilities
          if (modelCapabilities.supportsReferenceImages && modelCapabilities.service === 'fal') {
            // ROUTE A: Fal.ai models with reference image support
            if (!this.imageService.isEnabled()) {
              return res.status(503).json({
                error: 'Image generation unavailable. Set FAL_API_KEY in .env'
              });
            }

            // Check if model uses /edit endpoint (nano-banana-pro) or IP-Adapter (flux-general)
            if (modelCapabilities.editEndpoint) {
              // ROUTE A1: nano-banana-pro /edit endpoint
              console.log(chalk.cyan(`[Image-to-Image] Using ${model} /edit endpoint`));

              const ragResults = await this.queryRAG(`Best practices for: ${prompt}`, 3);
              const ragContext = ragResults.map(r => r.content).join('\n');

              const enhancedPrompt = await this.enhancePromptIfEnabled(
                prompt,
                model,
                enableEnhancement,
                ragContext,
                imageAnalysis
              );

              const result = await this.imageService.editImage(
                images, // Can support multiple images for nano-banana-pro
                enhancedPrompt,
                {
                  num_images: 1,
                  aspect_ratio: options.aspect_ratio || 'auto',
                  resolution: options.resolution || '1K',
                  output_format: 'png'
                }
              );

              return res.json({
                success: true,
                originalPrompt: prompt,
                enhancedPrompt,
                imageAnalysis,
                images: result.images,
                metadata: {
                  ...result.metadata,
                  mode: 'image-edit',
                  modelUsed: model,
                  visionAnalysis: imageAnalysis,
                  enhancementEnabled: enableEnhancement
                }
              });

            } else {
              // ROUTE A2: flux-general with IP-Adapter
              console.log(chalk.cyan(`[Image-to-Image] Using FLUX General with IP-Adapter`));

              const ragResults = await this.queryRAG(`Best practices for: ${prompt}`, 3);
              const ragContext = ragResults.map(r => r.content).join('\n');

              const enhancedPrompt = await this.enhancePromptIfEnabled(
                prompt,
                'flux-general',
                enableEnhancement,
                ragContext,
                imageAnalysis
              );

              const result = await this.imageService.imageToImage(
                images[0],
                enhancedPrompt,
                {
                  reference_strength: options.reference_strength || 0.75,
                  image_size: options.aspect_ratio || options.image_size || 'landscape_4_3',
                  num_inference_steps: 28,
                  guidance_scale: 3.5
                }
              );

              return res.json({
                success: true,
                originalPrompt: prompt,
                enhancedPrompt,
                imageAnalysis,
                images: result.images,
                metadata: {
                  ...result.metadata,
                  mode: 'image-to-image-ip-adapter',
                  modelUsed: 'flux-general',
                  visionAnalysis: imageAnalysis,
                  enhancementEnabled: enableEnhancement
                }
              });
            }

          } else if (modelCapabilities.supportsReferenceImages && modelCapabilities.service === 'huggingface') {
            // ROUTE B: HuggingFace image-to-image (z-image-turbo)
            if (!this.huggingfaceService.isEnabled()) {
              return res.status(503).json({
                error: 'HuggingFace service unavailable. Set HUGGINGFACE_API_KEY in .env'
              });
            }

            console.log(chalk.cyan(`[Image-to-Image] Using HuggingFace: ${model}`));

            const ragResults = await this.queryRAG(`Best practices for: ${prompt}`, 3);
            const ragContext = ragResults.map(r => r.content).join('\n');

            const enhancedPrompt = await this.enhancePromptIfEnabled(
              prompt,
              model,
              enableEnhancement,
              ragContext,
              imageAnalysis
            );

            const result = await this.huggingfaceService.imageToImage(
              images[0],
              enhancedPrompt,
              {
                strength: options.reference_strength || 0.75
              }
            );

            return res.json({
              success: true,
              originalPrompt: prompt,
              enhancedPrompt,
              imageAnalysis,
              images: result.images,
              metadata: {
                ...result.metadata,
                mode: 'image-to-image-huggingface',
                modelUsed: model,
                visionAnalysis: imageAnalysis,
                enhancementEnabled: enableEnhancement
              }
            });

          } else {
            // ROUTE C: Vision-enhanced text-to-image (most models)
            if (!this.imageService.isEnabled()) {
              return res.status(503).json({
                error: 'Image generation unavailable. Set FAL_API_KEY in .env'
              });
            }

            console.log(chalk.cyan(`[Image-to-Image] Using vision-enhanced text-to-image: ${model}`));

            const ragResults = await this.queryRAG(`Best practices for: ${prompt}`, 3);
            const ragContext = ragResults.map(r => r.content).join('\n');

            const enhancedPrompt = await this.enhancePromptIfEnabled(
              prompt,
              model,
              enableEnhancement,
              ragContext,
              imageAnalysis
            );

            // Generate with selected model (standard text-to-image)
            const result = await this.imageService.generateImage(enhancedPrompt, {
              model,
              ...options
            });

            return res.json({
              success: true,
              originalPrompt: prompt,
              enhancedPrompt,
              imageAnalysis,
              images: result.images,
              metadata: {
                ...result.metadata,
                mode: 'vision-enhanced-text-to-image',
                modelUsed: model,
                visionAnalysis: imageAnalysis,
                enhancementEnabled: enableEnhancement
              }
            });
          }
        }

        // ============================================
        // TEXT-TO-IMAGE WITH REFERENCE ANALYSIS
        // (useImageToImage=false but images attached)
        // ============================================
        else if (hasReferenceImages && !isImageToImage) {
          // User wants to analyze reference but use text-to-image generation
          console.log(chalk.cyan(`[Text-to-Image] Analyzing reference for text description`));

          if (!this.imageService.isEnabled()) {
            return res.status(503).json({
              error: 'Image generation unavailable. Set FAL_API_KEY in .env'
            });
          }

          // Step 1: Analyze reference image with Grok Vision
          const imageAnalysis = await this.analyzeReferenceImage(images[0], prompt);
          console.log(chalk.green(`[Vision] Analysis: "${imageAnalysis.substring(0, 100)}..."`));

          // Step 2: Enhance prompt with image analysis (if enabled)
          const ragResults = await this.queryRAG(`Best practices for: ${prompt}`, 3);
          const ragContext = ragResults.map(r => r.content).join('\n');

          const enhancedPrompt = await this.enhancePromptIfEnabled(
            prompt,
            model,
            enableEnhancement,
            ragContext,
            imageAnalysis  // Include image description
          );

          // Step 3: Generate with text-to-image (no image sent to model)
          const result = await this.imageService.generateImage(enhancedPrompt, {
            model,
            ...options
          });

          return res.json({
            success: true,
            originalPrompt: prompt,
            enhancedPrompt,
            imageAnalysis,
            images: result.images,
            metadata: {
              ...result.metadata,
              mode: 'text-to-image-with-analysis',
              modelUsed: model,
              visionAnalysis: imageAnalysis,
              enhancementEnabled: enableEnhancement
            }
          });
        }

        // ============================================
        // STANDARD TEXT-TO-IMAGE (no reference)
        // ============================================
        else {
          if (!this.imageService.isEnabled()) {
            return res.status(503).json({
              error: 'Image generation unavailable. Set FAL_API_KEY or REPLICATE_API_TOKEN in .env'
            });
          }

          console.log(chalk.cyan(`[ImageGen] Text-to-image with ${model}`));

          // Conditional enhancement
          const enhancedPrompt = await this.enhancePromptIfEnabled(
            prompt,
            model,
            enableEnhancement
          );

          const result = await this.imageService.generateImage(enhancedPrompt, {
            model,
            ...options
          });

          return res.json({
            success: true,
            originalPrompt: prompt,
            enhancedPrompt,
            images: result.images,
            metadata: {
              ...result.metadata,
              mode: 'text-to-image',
              modelUsed: model,
              enhancementEnabled: enableEnhancement
            }
          });
        }

      } catch (error) {
        console.error(chalk.red('[ImageGen] Error:'), error);

        // Remember failure (Memory Bank)
        if (this.memoryService.isEnabled()) {
          await this.memoryService.rememberFailure({
            prompt: req.body.prompt,
            error: error.message,
            model: req.body.model || 'nano-banana-pro'
          });
        }

        res.status(500).json({ error: error.message });
      }
    });

    // Get available image generation models
    app.get('/generate-image/models', (req, res) => {
      if (!this.imageService.isEnabled()) {
        return res.status(503).json({
          error: 'Image generation service unavailable'
        });
      }

      res.json({
        models: this.imageService.getAvailableModels(),
        provider: this.imageProvider,
        default: 'flux-schnell'
      });
    });

    // Train a custom LoRA model
    app.post('/train-lora', async (req, res) => {
      try {
        const { trigger_word, images_zip_url, steps, learning_rate } = req.body;

        if (!trigger_word || !images_zip_url) {
          return res.status(400).json({
            error: 'trigger_word and images_zip_url are required'
          });
        }

        if (!this.imageService.isEnabled()) {
          return res.status(503).json({
            error: 'Image generation service unavailable'
          });
        }

        console.log(chalk.cyan(`[LoRA] Starting training with trigger: "${trigger_word}"`));

        const result = await this.imageService.trainLoRA({
          trigger_word,
          images_zip_url,
          steps,
          learning_rate
        });

        res.json(result);

      } catch (error) {
        console.error(chalk.red('[LoRA] Training error:'), error);
        res.status(500).json({ error: error.message });
      }
    });

    // ==========================================
    // HuggingFace Endpoints (Z-Image-Turbo)
    // ==========================================

    // Enhance/transform existing image (image-to-image)
    app.post('/enhance-image', async (req, res) => {
      try {
        const { image, prompt, strength = 0.8, model = 'z-image-turbo' } = req.body;

        if (!image || !prompt) {
          return res.status(400).json({ error: 'image and prompt are required' });
        }

        if (!this.huggingfaceService.isEnabled()) {
          return res.status(503).json({
            error: 'HuggingFace service unavailable. Set HUGGINGFACE_API_KEY in .env'
          });
        }

        console.log(chalk.cyan(`[Z-Image-Turbo] Enhancing image...`));
        console.log(chalk.cyan(`[Z-Image-Turbo] Prompt: "${prompt.substring(0, 50)}..."`));

        // Use RAG to enhance the prompt
        const ragResults = await this.queryRAG(`Best techniques for: ${prompt}`, 2);
        const ragContext = ragResults.map(r => r.content).join('\n');

        // Optionally enhance prompt with Grok
        let enhancedPrompt = prompt;
        if (ragContext) {
          const enhancementMessages = [
            {
              role: 'system',
              content: 'Enhance this image transformation prompt with technical details. Return ONLY the enhanced prompt.'
            },
            {
              role: 'user',
              content: `Enhance: ${prompt}\n\nContext:\n${ragContext}`
            }
          ];
          enhancedPrompt = await this.queryLLM(enhancementMessages, req.apiKeys.xai);
        }

        console.log(chalk.green(`[Z-Image-Turbo] Enhanced: "${enhancedPrompt.substring(0, 80)}..."`));

        const result = await this.huggingfaceService.imageToImage(image, enhancedPrompt, {
          model,
          strength
        });

        // Note: Memory saving moved to feedback endpoint (rating-based learning)
        // Memory MCP now only saves highly-rated transformations (rating >= 5)

        res.json({
          success: true,
          originalPrompt: prompt,
          enhancedPrompt,
          images: result.images,
          metadata: result.metadata
        });

      } catch (error) {
        console.error(chalk.red('[Z-Image-Turbo] Error:'), error);
        res.status(500).json({ error: error.message });
      }
    });

    // Get training instructions for Z-Image-Turbo
    app.post('/train-z-image-turbo', async (req, res) => {
      try {
        const config = req.body;

        if (!this.huggingfaceService.isEnabled()) {
          return res.status(503).json({
            error: 'HuggingFace service unavailable'
          });
        }

        console.log(chalk.cyan('[Training] Generating Z-Image-Turbo training guide...'));

        const instructions = await this.huggingfaceService.trainModel(config);

        res.json(instructions);

      } catch (error) {
        console.error(chalk.red('[Training] Error:'), error);
        res.status(500).json({ error: error.message });
      }
    });
    */

    // ==========================================
    // Image Generation Endpoints END
    // ==========================================

    // Get memory statistics
    app.get('/memory/stats', async (req, res) => {
      try {
        const stats = await this.memoryService.getStats();
        res.json(stats);
      } catch (error) {
        console.error(chalk.red('[Memory] Stats error:'), error);
        res.status(500).json({ error: error.message });
      }
    });

    // Save a preference
    app.post('/memory/preference', async (req, res) => {
      try {
        const { key, value } = req.body;

        if (!key || !value) {
          return res.status(400).json({ error: 'key and value are required' });
        }

        if (!this.memoryService.isEnabled()) {
          return res.status(503).json({ error: 'Memory service unavailable' });
        }

        await this.memoryService.rememberPreference(key, value);

        res.json({ success: true, key, value });

      } catch (error) {
        console.error(chalk.red('[Memory] Save preference error:'), error);
        res.status(500).json({ error: error.message });
      }
    });

    // Get service status
    app.get('/services/status', (req, res) => {
      res.json({
        llm: {
          enabled: !!this.apiKey,
          provider: 'xai',
          model: this.apiModel
        },
        imageGeneration: {
          enabled: false,
          provider: null,
          models: [],
          status: 'disabled - pure LLM + RAG mode'
        },
        imageToImage: {
          enabled: false,
          provider: null,
          models: [],
          status: 'disabled - pure LLM + RAG mode'
        },
        memory: {
          enabled: this.memoryService.isEnabled()
        },
        context7: {
          enabled: this.context7Service.isEnabled()
        },
        rag: {
          enabled: this.rag !== null,
          chunks: this.rag?.chunks?.length || 0
        },
        sessions: {
          enabled: this.useDBSessions
        }
      });
    });

    // Get masked .env API keys (for UI display)
    app.get('/api-keys/env', (req, res) => {
      const maskKey = (key) => {
        if (!key) return null;
        if (key.length <= 8) return '***' + key.slice(-4);
        return key.slice(0, 4) + '...' + key.slice(-4);
      };

      res.json({
        xai: maskKey(process.env.XAI_API_KEY || process.env.AI_API_KEY),
        fal: maskKey(process.env.FAL_API_KEY),
        replicate: maskKey(process.env.REPLICATE_API_TOKEN),
        huggingface: maskKey(process.env.HUGGINGFACE_API_KEY)
      });
    });
  }

  start() {
    this.setupRoutes();

    app.listen(PORT, () => {
      console.log(chalk.bold.cyan('\n╔════════════════════════════════════════╗'));
      console.log(chalk.bold.cyan('║   RAG Server Running                   ║'));
      console.log(chalk.bold.cyan('╚════════════════════════════════════════╝\n'));
      console.log(chalk.green(`✓ Server: http://localhost:${PORT}`));
      console.log(chalk.yellow(`✓ Model: ${this.model} ${this.isLocal ? '(Local)' : '(API)'}`));
      console.log(chalk.gray(`\nEndpoints:`));
      console.log(chalk.gray(`  GET  /health`));
      console.log(chalk.gray(`  POST /search`));
      console.log(chalk.gray(`  POST /chat`));
      console.log(chalk.gray(`  POST /conversation`));
      console.log(chalk.gray(`  DELETE /conversation/:sessionId\n`));
    });
  }
}

// Main execution
async function main() {
  const server = new RAGServer();
  await server.initialize();
  server.start();
}

main().catch(error => {
  console.error(chalk.red('Fatal error:'), error);
  process.exit(1);
});
