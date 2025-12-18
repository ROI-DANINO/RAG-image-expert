# RAG Image Expert - Feature Map

**Last Updated:** 2025-12-09
**Current Mode:** Pure LLM + RAG Consultation (Image Generation Disabled)

## Table of Contents
- [Executive Summary](#executive-summary)
- [Core Active Features](#core-active-features)
- [UI/Frontend Features](#uifrontend-features)
- [Backend/API Features](#backendapi-features)
- [Data Layer Features](#data-layer-features)
- [Integration Features](#integration-features)
- [Disabled/Legacy Features](#disabledlegacy-features)
- [Cleanup Recommendations](#cleanup-recommendations)
- [Integration Issues](#integration-issues)
- [Quick Reference](#quick-reference)

---

## Executive Summary

**RAG Image Expert** is a specialized AI consultation system for prompt engineering and AI image generation workflows. Originally a full-stack image generation platform, it was recently refactored (commits `cab7f10`, `80916b6`, `43ebcf4`) to focus exclusively on being a **Visual Director and Prompt Engineering Assistant**.

### System Architecture
- **Purpose**: RAG-powered LLM consultant for photorealistic prompting, LoRA training, and Instagram authenticity
- **Core Technology**: Semantic search (Xenova transformers) + OpenAI-compatible LLM APIs
- **Knowledge Base**: 18 markdown files (729 chunks) covering technical and business domains
- **Interface**: Web UI (8 custom components) + CLI chat mode
- **Storage**: 3 SQLite databases (sessions, feedback, knowledge)

### Key Metrics
- 18 knowledge files (12 core technical + 6 business strategy)
- 729 indexed semantic chunks
- 8 web components (7 active + 1 disabled)
- 3 SQLite databases
- ~7ms RAG query response time
- 52% token optimization via context ID compression

### Recent Changes
**Major Refactor (Dec 2024):**
- ✅ Disabled all image generation functionality
- ✅ Removed generation UI controls
- ✅ Focused on pure consultation mode
- ⚠️ Left disabled code in codebase for potential future reactivation

---

## Core Active Features

### 1. RAG Semantic Search Engine ✅
**Purpose:** Find relevant knowledge from 18 domain-specific guides to enhance LLM responses

**Description:** Local semantic search using Xenova/all-MiniLM-L6-v2 embeddings (~90MB model). Supports multi-query expansion, intent detection, and smart context gathering. Returns top-K results with cosine similarity scoring (0-1 range) in ~7ms.

**Key Files:**
- `rag/simple-rag.js` - Core RAG implementation (274 lines)
- `rag/embeddings/core/embeddings-cache.json` - Cached embeddings
- `knowledge/core/` - 12 technical guides (20KB avg each)
- `knowledge/business/` - 6 business strategy files

**Features:**
- 500-char chunking with 100-char overlap
- Table and code block preservation
- Multi-query expansion for better recall
- Intent detection (v0.6+)
- Fast local inference (no API calls)

---

### 2. LLM Integration (OpenAI-Compatible) ✅
**Purpose:** Universal LLM API support for any OpenAI-compatible provider

**Description:** Flexible LLM integration supporting Grok (xAI), OpenAI, Ollama, LM Studio, and any custom OpenAI-compatible endpoint. Includes retry logic, vision support, and configurable parameters.

**Configuration:**
- `AI_BASE_URL` - API endpoint (default: `https://api.x.ai/v1`)
- `AI_MODEL` - Model name (default: `grok-4-1-thinking`)
- `XAI_API_KEY` - API key (not needed for localhost)

**Supported Providers:**
- **xAI Grok** (default) - `https://api.x.ai/v1`
- **OpenAI** - `https://api.openai.com/v1`
- **Ollama** (local) - `http://localhost:11434/v1`
- **LM Studio** (local) - `http://localhost:1234/v1`

**Features:**
- Retry logic with exponential backoff (3 attempts)
- Vision support (Grok Vision for image analysis)
- Temperature: 0.7, Max tokens: 1000
- 10-layer Visual Director system prompt

---

### 3. Conversation Management ✅
**Purpose:** Persistent, token-optimized conversation history across sessions

**Description:** SQLite-based session storage with 52% token reduction by storing RAG context as IDs instead of full text. Supports branching infrastructure for future conversation forks.

**Key Files:**
- `rag/sessions.db` - SQLite database
- `rag/session-db.js` - CRUD operations (188 lines)
- `rag-server.js:1024-1171` - Session API endpoints

**Features:**
- Session persistence across page reloads
- Token optimization (stores context IDs, not full text)
- Branching infrastructure (prepared but not active)
- Soft deletes with `is_deleted` flag
- Configurable via `USE_DB_SESSIONS` env var

**Fallback Mode:**
- In-memory sessions (when `USE_DB_SESSIONS=false`)
- Limited to last 10 messages
- Lost on server restart

---

### 4. Feedback & Learning System ✅
**Purpose:** Collect user ratings to continuously improve response quality

**Description:** Multi-level feedback system with thumbs up/down, 1-7 star ratings, detailed notes, and result image uploads. High-rated responses (≥5 stars) are automatically saved to Memory Bank MCP for long-term learning.

**Key Files:**
- `rag/feedback.db` - SQLite database
- `rag/feedback-db.js` - Database interface
- `public/js/components/chat/feedback-widget.js` - UI component (195 lines)

**Features:**
- Quick feedback (thumbs up/down)
- Detailed ratings (1-7 stars)
- Notes and corrections
- Result image upload (stored in `/rag/feedback_images/`)
- Automatic Memory Bank integration (rating ≥5)

**Roadmap:**
- Export high-rated examples
- Add to knowledge base
- Fine-tune model on best examples

---

### 5. Knowledge Base ✅
**Purpose:** Domain expertise in photorealistic prompting, LoRA training, and Instagram authenticity

**Description:** 18 curated markdown guides (729 chunks) covering technical AI image generation and creator economy business strategies.

**Structure:**
```
knowledge/
├── core/ (12 files - Technical Knowledge)
│   ├── Photorealistic prompting techniques
│   ├── LoRA training (Ostris, Qwen, Flux)
│   ├── Model integration (Fal.ai, Higgsfield, Replicate)
│   ├── Instagram authenticity framework
│   ├── Troubleshooting guides
│   └── Content safety guidelines
└── business/ (6 files - Creator Economy)
    ├── FanVue/OnlyFans startup guides
    ├── Content schedules
    ├── Pricing strategies
    └── Boudoir/adult content creation
```

**Features:**
- 729 indexed chunks
- Section-aware chunking
- Code and table preservation
- Auto-indexed on server start

---

### 6. Web UI (Chat Interface) ✅
**Purpose:** Modern, component-based chat interface with rich media support

**Description:** Vanilla JavaScript web components providing an interactive chat experience with image upload, markdown rendering, and session persistence.

**Key Files:**
- `public/index.html` - Main entry point
- `public/js/components/chat/` - 4 active components
- `public/js/components/settings/` - 3 settings components
- `public/css/` - Component styles (653 lines)

**Components:**
- `chat-container.js` (274 lines) - Main orchestrator
- `chat-input.js` (326 lines) - Message input + image attachment
- `chat-message.js` (180 lines) - Message rendering
- `feedback-widget.js` (195 lines) - User feedback
- `settings-modal.js` (248 lines) - Settings dialog
- `api-key-input.js` (245 lines) - API key management
- `service-status.js` (30 lines) - Status indicators

**Features:**
- Markdown rendering with `marked.js`
- Image upload/paste (Ctrl+V) - 50MB limit
- Click-to-enlarge image modal
- Multiline input (Shift+Enter)
- Session persistence (localStorage)
- Service status display

---

### 7. CLI Chat Mode ✅
**Purpose:** Terminal-based interface for developers and power users

**Description:** Interactive command-line chat using the same RAG + LLM backend as the web UI.

**Key File:**
- `rag-chat.js` - CLI implementation

**Features:**
- Color-coded output (Chalk)
- Same RAG + LLM backend
- Stateless (no session persistence)
- Fast for quick queries

**Usage:**
```bash
npm run chat
```

---

### 8. MCP Services ✅
**Purpose:** External context providers for live documentation and memory

**Description:** Model Context Protocol integrations that enhance responses with live docs and persistent learning.

**Services:**

#### Memory Bank MCP ✅ (Partial)
- **Package:** `@modelcontextprotocol/server-memory`
- **Purpose:** Store successful prompts and user preferences
- **Status:** Write-only (read disabled due to SDK compatibility)
- **Auto-start:** `npx -y @modelcontextprotocol/server-memory`
- **Integration:** Automatically saves feedback with rating ≥5

#### Context7 MCP ✅
- **Package:** `@upstash/context7-mcp`
- **Purpose:** Fetch live documentation from GitHub/web
- **Status:** Active and optional (gracefully degrades if unavailable)
- **Auto-start:** `npx -y @upstash/context7-mcp`
- **Triggers:** Queries with "latest", "new", "recent", "updated"

---

## UI/Frontend Features

### Chat Interface Components ✅

#### 1. Chat Container
**Purpose:** Main orchestrator for chat interactions

**File:** `public/js/components/chat/chat-container.js` (274 lines)

**Features:**
- Message history management
- API interaction routing
- Session persistence
- Component coordination

#### 2. Chat Input
**Purpose:** Message composition and media attachment

**File:** `public/js/components/chat/chat-input.js` (326 lines)

**Features:**
- Auto-resize textarea
- Image upload via button
- Paste support (Ctrl+V)
- Image preview with removal
- Enter to send (Shift+Enter for newline)

#### 3. Chat Message
**Purpose:** Individual message rendering with rich media

**File:** `public/js/components/chat/chat-message.js` (180 lines)

**Features:**
- Markdown parsing for assistant messages
- Image gallery display
- Click-to-enlarge modal with navigation
- Context source display
- Keyboard navigation (arrows, ESC)

#### 4. Feedback Widget
**Purpose:** Collect user feedback on responses

**File:** `public/js/components/chat/feedback-widget.js` (195 lines)

**Features:**
- Thumbs up/down buttons
- 7-star rating system
- Optional text notes
- Result image upload

---

### Settings Components ✅

#### 1. Settings Modal
**Purpose:** Configure API keys and view service status

**File:** `public/js/components/settings/settings-modal.js` (248 lines)

**Features:**
- API key management interface
- Service status overview
- Test connections functionality
- Clear all keys option

#### 2. API Key Input
**Purpose:** Reusable API key input field

**File:** `public/js/components/settings/api-key-input.js` (245 lines)

**Features:**
- Password masking toggle
- Test connection button
- .env key detection
- Status indicators

#### 3. Service Status
**Purpose:** Display service availability

**File:** `public/js/components/settings/service-status.js` (30 lines)

**Features:**
- Enabled/disabled indicator
- Provider details display

---

### Supporting Infrastructure ✅

**State Management:**
- `public/js/state/store.js` (171 lines) - Pub-sub pattern
- `public/js/state/api-keys.js` - API key storage

**Services:**
- `public/js/services/api.js` (197 lines) - API wrapper

**Utils:**
- `public/js/utils/image-utils.js` - Image processing
- `public/js/utils/markdown.js` - Markdown parsing wrapper

**Configuration:**
- `public/js/config.js` (101 lines) - API endpoints and constants

---

## Backend/API Features

### REST API Endpoints ✅

**Main Server:** `rag-server.js` (1613 lines) on port 3000

#### Health & Status
- `GET /health` - Server health check
- `GET /services/status` - Service availability
- `GET /sessions/config/status` - Session config status

#### RAG & Chat
- `POST /search` - Semantic search (RAG only, no LLM)
- `POST /chat` - Stateless chat with optional RAG
- `POST /conversation` - Stateful chat with session history
- `DELETE /conversation/:sessionId` - Clear conversation

#### Session Management
- `GET /sessions` - List all sessions with filters
- `GET /sessions/:id` - Get session with full history
- `DELETE /sessions/:id` - Soft delete session
- `GET /sessions/:id/stats` - Session statistics

#### Feedback
- `POST /feedback` - Submit user feedback
- `GET /feedback/stats` - Aggregated analytics

#### Memory & Context
- `GET /memory/stats` - Memory Bank statistics
- `POST /memory/preference` - Save user preferences

#### API Keys
- `GET /api-keys/env` - Get masked .env keys (for UI)

---

### Intent Detection System ✅
**Purpose:** Automatically detect task type and missing context

**Description:** Analyzes user queries to identify task type (prompt-creation, image-generation, lora-training, troubleshooting), model hints, patterns, and missing context. Adds clarification prompts to system message.

**Features:**
- Task type detection (8 categories)
- Model hint extraction (nano-banana-pro, flux, higgsfield, qwen)
- Pattern detection (POV scenarios, reference images, text rendering)
- Missing context identification
- Controlled via `ENABLE_INTENT_DETECTION` env var (default: true)

---

### Multi-Source Context Gathering ✅
**Purpose:** Aggregate context from multiple sources in parallel

**Description:** Combines RAG search, live documentation, and memory recall to provide comprehensive context for LLM responses.

**Sources:**
1. **RAG Context** - Semantic search in local knowledge base
2. **Live Docs** (Context7 MCP) - GitHub/web documentation
3. **Memories** (Memory Bank MCP) - Past successful prompts (disabled)
4. **Intent Context** - Task hints and missing context alerts

---

### Vision Support (Grok Vision) ✅
**Purpose:** Analyze reference images for character preservation

**Description:** Uses Grok Vision to extract detailed image descriptions including subject, appearance, pose, clothing, lighting, and composition.

**Function:** `analyzeReferenceImage()` in `rag-server.js`

**Output:**
- Subject description
- Physical appearance details
- Pose and body language
- Clothing and accessories
- Lighting and mood
- Composition analysis

---

## Data Layer Features

### SQLite Databases ✅

#### 1. Sessions Database
**File:** `rag/sessions.db`

**Purpose:** Persistent conversation storage with token optimization

**Tables:**
- `sessions` - Session metadata (id, title, summary, rating, status, timestamps)
- `messages` - Full conversation history (text, images, RAG context IDs, sequence)
- `branches` - Conversation branches/forks

**Features:**
- Token optimization (52% reduction)
- Soft deletes with `is_deleted` flag
- Foreign key constraints
- Branch support (prepared but not active)

#### 2. Feedback Database
**File:** `rag/feedback.db`

**Purpose:** User feedback and quality tracking

**Schema:** feedback_id, session_id, timestamp, thumbs, rating (1-7), notes, result_image_path, message_id, branch_id, query_text, response_text, rag_context, generation metadata

**Features:**
- Feedback image storage (`/rag/feedback_images/`)
- Generation metadata tracking
- Indexed by session, timestamp, message, branch
- Memory Bank integration (rating ≥5)

#### 3. Knowledge Database
**File:** `rag/knowledge.db` (2.4 MB)

**Purpose:** Legacy or alternative embedding store

**Status:** ⚠️ Unclear relationship with embeddings cache

---

### Vector Embeddings ✅

**File:** `rag/embeddings/core/embeddings-cache.json`

**Purpose:** Pre-computed embeddings for fast server startup

**Features:**
- Model: `Xenova/all-MiniLM-L6-v2` (~90MB)
- Chunk size: 500 chars, overlap: 100 chars
- Table and code block preservation
- Auto-generated on index build

---

### Markdown Knowledge Base ✅

**Location:** `knowledge/` directory

**Structure:**
- `core/` - 12 technical files (~20KB each)
- `business/` - 6 business strategy files

**Features:**
- 729 indexed chunks
- Section-aware chunking
- Auto-indexed on server start

---

### Token Optimization ✅

**Purpose:** Reduce LLM API costs by 52%

**Method:** Store RAG context as IDs in session DB instead of full text. Only send last 6 messages to LLM, but maintain full history in database.

**Implementation:** `rag/session-db.js:61-82` - `reconstructContextFromIds()`

---

## Integration Features

### OpenAI-Compatible LLM APIs ✅

**Supported Providers:**
- **xAI Grok** (default) - `https://api.x.ai/v1`
- **OpenAI** - `https://api.openai.com/v1`
- **Ollama** (local) - `http://localhost:11434/v1`
- **LM Studio** (local) - `http://localhost:1234/v1`
- **Custom endpoints** - Any OpenAI-compatible API

**Configuration:** `.env` file or UI-managed API keys

---

### MCP Memory Bank ⚠️ (Partial)

**Package:** `@modelcontextprotocol/server-memory`

**Status:** Write-only (read disabled due to SDK issues)

**Operations:**
- `create_entities` - Save generations, preferences, failures ✅
- `read_graph` - Recall memories 🚫 (disabled)

**Auto-Save Trigger:** Feedback with rating ≥5

---

### MCP Context7 ✅

**Package:** `@upstash/context7-mcp`

**Status:** Active and optional

**Operations:**
- `fetch_documentation` - Live doc retrieval from GitHub/web

**Triggers:** Queries containing "latest", "new", "recent", "updated", etc.

---

### Express.js Web Server ✅

**Port:** 3000 (configurable via `PORT` env var)

**Features:**
- Static file serving (`public/` directory)
- REST API routing
- CORS enabled
- JSON body parsing

---

## Disabled/Legacy Features

### 1. Image Generation UI 🚫
**File:** `public/js/components/chat/generation-controls.js` (325 lines)

**Status:** Component exists but not imported since commit `80916b6`

**Features (Disabled):**
- Model selection (nano-banana-pro, flux variants, z-image-turbo)
- Aspect ratio picker (square, portrait, landscape)
- Enhancement toggle (RAG + LLM prompt improvement)
- Image-to-Image mode toggle
- Advanced settings (safety tolerance, seed)

**Evidence:**
```javascript
// public/js/components/chat/chat-input.js:7
// Generation controls disabled - pure chat interface
// import './generation-controls.js';
```

---

### 2. Fal.ai Service Integration 🚫
**File:** `services/fal-service.js`

**Status:** Disabled - `isEnabled: false`

**Models (Disabled):**
- `nano-banana-pro` - Fast photorealistic (~2s, $0.003/image)
- `flux-schnell` - Fast Flux variant (~5s)
- `flux-dev` - Balanced quality/speed (~12s)
- `flux-pro` - Highest quality (~15s, $0.04/image)
- `flux-realism` - Photorealistic Flux
- `sdxl` - Stable Diffusion XL

**Features (Disabled):**
- Image-to-image editing
- Character preservation (IP-Adapter)
- LoRA training endpoints

---

### 3. Replicate Service Integration 🚫
**File:** `services/replicate-service.js`

**Status:** Disabled - `isEnabled: false`

**Features (Disabled):**
- Similar model support to Fal.ai
- Pricing: ~$0.003-0.055/image
- Alternative to Fal.ai routing

---

### 4. HuggingFace Service Integration 🚫
**File:** `services/huggingface-service.js`

**Status:** Disabled - `isEnabled: false`

**Models (Disabled):**
- `z-image-turbo` - Fast image-to-image style transfer

---

### 5. Image Generation Endpoints 🚫

**Endpoints (Commented Out in rag-server.js):**
- `POST /generate-image` - 3-tier routing (Fal/HuggingFace/Replicate)
- `POST /enhance-image` - Z-Image-Turbo image-to-image
- `POST /train-lora` - LoRA training
- `POST /train-z-image-turbo` - Z-Image training

**Evidence:** Lines 814-1002 in `rag-server.js` (commented out)

---

### 6. Legacy HTML Interface 🔄
**File:** `public/index.legacy.html`

**Status:** Backup of older interface

**Purpose:** Preserved for rollback if needed

**Recommendation:** Can be removed if confident in new component architecture

---

### 7. In-Memory Session Mode 🔄
**Location:** `rag-server.js` (Map-based storage)

**Status:** Legacy fallback when `USE_DB_SESSIONS=false`

**Features:**
- Limited to last 10 messages
- Ephemeral (lost on server restart)
- No token optimization

**Recommendation:** Prefer DB sessions, remove fallback mode

---

## Cleanup Recommendations

### High Priority - Remove Completely

These features are disabled and unlikely to be reactivated. Removing them will simplify the codebase and reduce maintenance burden.

#### 1. Disabled Service Files 🎯
**Action:** Delete or move to archive folder

**Files:**
- `services/fal-service.js` (if never reactivating image generation)
- `services/replicate-service.js`
- `services/huggingface-service.js`

**Impact:** Reduces codebase by ~800 lines, eliminates 3 npm dependencies

**Caution:** Only if certain you won't reactivate image generation

---

#### 2. Commented-Out Endpoints 🎯
**Action:** Remove commented code from `rag-server.js`

**Location:** `rag-server.js:814-1002` (image generation endpoints)

**Impact:** Cleaner code, easier to maintain

**Alternative:** Move to a separate `archive/` branch if preservation needed

---

#### 3. Unused Generation Controls Component 🎯
**Action:** Delete `public/js/components/chat/generation-controls.js`

**Reasoning:** Component exists (325 lines) but not imported since refactor

**Impact:** Removes 325 lines of unused UI code

---

#### 4. Legacy HTML Backup 🎯
**Action:** Delete `public/index.legacy.html`

**Reasoning:** Backup of old interface, no longer needed if new architecture is stable

**Impact:** Removes confusion, cleans up public directory

---

### Medium Priority - Consolidate

These features have dual implementations or workarounds that could be simplified.

#### 1. Unify Session Storage 🔧
**Action:** Choose either DB or in-memory sessions, not both

**Current State:** Both modes exist, controlled by `USE_DB_SESSIONS`

**Recommendation:**
- **Default to DB sessions** (token optimization, persistence)
- Remove in-memory fallback mode from `rag-server.js`
- Remove `USE_DB_SESSIONS` env var

**Impact:** Simplifies session management, reduces code paths

---

#### 2. Clean Up Dual API Key Systems 🔧
**Action:** Unify .env and header-based API keys

**Current State:** API keys can come from .env OR request headers

**Recommendation:**
- **Primary:** .env file (server-side security)
- **Optional:** Header override for per-request keys (UI-managed)
- Document which takes precedence

**Impact:** Clearer configuration model

---

#### 3. Remove MCP Read Workarounds 🔧
**Action:** Fix or remove Memory Bank read functionality

**Current State:** Memory recall disabled due to SDK compatibility issues

**Options:**
1. Wait for SDK fix and re-enable
2. Implement custom memory recall
3. Accept write-only mode and remove read code

**Impact:** Clearer MCP integration story

---

### Low Priority - Document

These features need documentation rather than code changes.

#### 1. Clarify Knowledge DB vs Embeddings Cache 📝
**Action:** Document the relationship between `knowledge.db` and `embeddings-cache.json`

**Question:** Are they redundant? Different purposes?

**Impact:** Reduces developer confusion

---

#### 2. Document Branching Feature 📝
**Action:** Add documentation or remove branching infrastructure

**Current State:** Database tables and code exist but feature not active

**Options:**
1. Document roadmap for activation
2. Remove if not planning to implement
3. Add UI to enable branching

**Impact:** Clarifies feature status

---

#### 3. Update README to Reflect Current Mode 📝
**Action:** Update project README to emphasize "Pure LLM + RAG Consultation"

**Current State:** README may still reference image generation

**Impact:** Accurate project description for new developers

---

### Keep - Critical Infrastructure

**DO NOT REMOVE:**
- ✅ All RAG pipeline code (`rag/simple-rag.js`)
- ✅ LLM integration layer (OpenAI-compatible)
- ✅ Session management (DB mode)
- ✅ Feedback system (`feedback-db.js`, `feedback-widget.js`)
- ✅ Active web components (7 components)
- ✅ Knowledge base files (`knowledge/core/`, `knowledge/business/`)
- ✅ MCP service integrations (Memory Bank, Context7)
- ✅ Intent detection system
- ✅ Vision support (image analysis)

---

## Integration Issues

### 1. Mixed Session Architecture ⚠️
**Problem:** Both DB and in-memory session modes exist

**Impact:** Confusion about which mode is active, potential data loss

**Solution:** Remove in-memory mode, standardize on DB sessions

**Priority:** Medium

---

### 2. Disabled Services Still in Codebase ⚠️
**Problem:** Fal.ai, Replicate, HuggingFace code present but `isEnabled: false`

**Impact:** Maintenance burden, unclear project purpose

**Solution:** Delete or archive disabled service files

**Priority:** High

---

### 3. MCP Read Disabled ⚠️
**Problem:** Memory Bank recall broken due to SDK issues

**Impact:** No memory retrieval, only storage

**Solution:** Wait for SDK fix or implement custom recall

**Priority:** Low (write-only mode still useful)

---

### 4. Dual Configuration Systems ⚠️
**Problem:** API keys can come from .env OR request headers

**Impact:** Security confusion, unclear precedence

**Solution:** Document precedence, prefer .env for security

**Priority:** Medium

---

### 5. Unused Branching Infrastructure ⚠️
**Problem:** Database tables and code exist but feature not active

**Impact:** Dead code, wasted storage

**Solution:** Document roadmap or remove

**Priority:** Low

---

### 6. Legacy HTML Backup ⚠️
**Problem:** `index.legacy.html` preserved as backup

**Impact:** Confusion about which interface is active

**Solution:** Delete if new architecture is stable

**Priority:** High

---

### 7. Knowledge DB vs Embeddings Cache ⚠️
**Problem:** Two storage mechanisms for embeddings (unclear relationship)

**Impact:** Developer confusion, potential redundancy

**Solution:** Document or consolidate

**Priority:** Low

---

## Quick Reference

### Active Features by Priority

| Feature | Status | Key Files | Priority | LOC |
|---------|--------|-----------|----------|-----|
| RAG Search Engine | ✅ Active | `rag/simple-rag.js` | Critical | 274 |
| LLM Integration | ✅ Active | `rag-server.js:177-284` | Critical | ~100 |
| Chat UI | ✅ Active | `public/js/components/chat/` | Critical | ~980 |
| Session Management | ✅ Active | `rag/session-db.js` | High | 188 |
| Feedback System | ✅ Active | `rag/feedback-db.js`, `feedback-widget.js` | High | ~300 |
| Knowledge Base | ✅ Active | `knowledge/` | Critical | 18 files |
| Settings UI | ✅ Active | `public/js/components/settings/` | Medium | ~523 |
| Intent Detection | ✅ Active | `rag-server.js:286-394` | Medium | ~100 |
| Vision Support | ✅ Active | `rag-server.js:475-525` | Medium | ~50 |
| Memory Bank MCP | ⚠️ Partial | `rag-server.js:1273-1336` | Low | ~60 |
| Context7 MCP | ✅ Active | `rag-server.js:1338-1377` | Low | ~40 |
| CLI Chat | ✅ Active | `rag-chat.js` | Low | N/A |

### Disabled Features by Removal Priority

| Feature | Status | Key Files | Remove Priority | LOC |
|---------|--------|-----------|-----------------|-----|
| Generation Controls UI | 🚫 Disabled | `generation-controls.js` | High | 325 |
| Fal.ai Service | 🚫 Disabled | `services/fal-service.js` | High | ~300 |
| Replicate Service | 🚫 Disabled | `services/replicate-service.js` | High | ~200 |
| HuggingFace Service | 🚫 Disabled | `services/huggingface-service.js` | High | ~300 |
| Generation Endpoints | 🚫 Commented | `rag-server.js:814-1002` | High | 188 |
| Legacy HTML | 🔄 Backup | `public/index.legacy.html` | High | N/A |
| In-Memory Sessions | 🔄 Fallback | `rag-server.js` | Medium | ~50 |

---

## Usage Notes

### For Development
- **Start Server:** `npm start` (port 3000)
- **CLI Chat:** `npm run chat`
- **View Features:** Read this document before making changes

### For Planning
- Use this map to identify what to keep/remove
- Focus on High Priority cleanup items first
- Document decisions in commit messages

### For New Contributors
- Start by reading [Executive Summary](#executive-summary)
- Understand that image generation is disabled
- Focus on RAG + LLM consultation features

---

**Document Maintained By:** Auto-generated feature exploration
**Review Schedule:** Update after major architectural changes
**Questions?** Check codebase or ask the team
