# RAG Image Expert - AI Image Generation System

## Project Purpose

A RAG-powered AI assistant for Instagram-style image generation with expert knowledge of:
- FLUX model prompt engineering
- LoRA training parameters
- Photorealistic rendering techniques
- Character consistency across generations

## Core Architecture

### 1. Image Generation Workflow

**Three-Tier System:**

1. **Vision-Enhanced Text-to-Image** (Default for most models)
   - Models: nano-banana-pro, flux-schnell, flux-dev, flux-pro
   - When: User attaches reference image + selects these models
   - Process:
     - Grok Vision analyzes reference → extracts character details
     - RAG retrieves best practices for prompt enhancement
     - Grok LLM combines: vision analysis + user prompt + RAG context
     - Generate with selected model (standard text-to-image)
   - Advantage: Works with any model, fast, cost-effective

2. **True Image-to-Image with IP-Adapter** (flux-general only)
   - Model: flux-general
   - When: User explicitly selects flux-general with reference image
   - Process:
     - Grok Vision analyzes reference (optional)
     - Reference image sent directly to Fal.ai flux-general endpoint
     - IP-Adapter preserves subject identity
   - Advantage: Best character consistency, exact face preservation

3. **HuggingFace Image-to-Image** (z-image-turbo)
   - Model: z-image-turbo
   - When: User selects z-image-turbo with reference image
   - Process:
     - Routes to HuggingFaceService.imageToImage()
     - Fast transformation workflow
   - Advantage: Very fast, very cheap, good for style transfer

### 2. Model Routing Logic

**Backend:** `rag-server.js /generate-image` endpoint

```
if (images && images.length > 0):
    capabilities = getModelCapabilities(model)

    if capabilities.supportsReferenceImages && service === 'fal':
        → Route A: flux-general with IP-Adapter

    elif capabilities.supportsReferenceImages && service === 'huggingface':
        → Route B: HuggingFace image-to-image

    else:
        → Route C: Vision-enhanced text-to-image
```

### 3. Services

- **FalService** (`services/fal-service.js`)
  - Models: nano-banana-pro, flux-schnell, flux-dev, flux-pro, flux-general
  - Methods: `generateImage()`, `imageToImage()` (flux-general only)

- **HuggingFaceService** (`services/huggingface-service.js`)
  - Models: z-image-turbo, sdxl-turbo
  - Methods: `generateImage()`, `imageToImage()`

- **Grok Vision** (via `queryLLM()`)
  - Analyzes reference images
  - Extracts: subject, pose, clothing, lighting, composition

- **RAG System** (`rag-server.js`)
  - 729 chunks of Instagram/FLUX best practices
  - Provides context for prompt enhancement

## Key Design Principles

1. **User's model choice is ALWAYS respected**
   - Never override what user selected in UI
   - Route to appropriate service based on model

2. **Vision analysis for reference images**
   - Always analyze reference with Grok Vision
   - Extract visual details to preserve character
   - Show analysis to user (transparency)

3. **Three-tier fallback**
   - Try true image-to-image if supported
   - Fall back to vision-enhanced if not
   - Always use selected model

4. **RAG-enhanced prompts**
   - Every prompt gets RAG context
   - Best practices from knowledge base
   - Combined with vision analysis + user intent

## Common Workflows

### Workflow 1: Quick Instagram-style image with character
```
User: [uploads selfie] "me skiing in mountains"
Model: nano-banana-pro (selected in UI)

System:
1. Grok Vision → "28-year-old man, casual hoodie, short hair"
2. RAG → "Instagram tips for outdoor sports photos"
3. Enhance prompt → "28-year-old man, casual hoodie, short hair, skiing..."
4. Generate with nano-banana-pro
5. Result: Character from reference, skiing scene
```

### Workflow 2: Maximum character consistency
```
User: [uploads portrait] "business meeting outfit"
Model: flux-general (selected in UI)

System:
1. Grok Vision → "Professional woman, blonde hair, green eyes"
2. RAG → "Business portrait best practices"
3. Enhance prompt → "Professional woman in business attire..."
4. Send reference to flux-general with IP-Adapter
5. Result: EXACT face preserved, new outfit
```

### Workflow 3: Style transfer
```
User: [uploads photo] "cyberpunk aesthetic"
Model: z-image-turbo (selected in UI)

System:
1. Grok Vision → "Young man, urban setting, casual clothes"
2. RAG → "Cyberpunk style guidelines"
3. Route to HuggingFace service
4. Fast transformation
5. Result: Same subject, cyberpunk style
```

## When Working with This System

### For AI Assistants:

- **ALWAYS check model capabilities** before suggesting approach
- **NEVER hardcode model selection** - respect user's UI choice
- **Vision analysis is automatic** - happens for all reference images
- **Three routing paths exist** - understand which applies
- **Show mode used** - transparency with user

### For Developers:

- **Model mapping** in `getModelCapabilities()` is source of truth
- **Vision analysis** in `analyzeReferenceImage()` method
- **Three code paths** in `/generate-image` endpoint
- **Frontend always sends model** from generation-controls.js
- **Backend routing** based on model + hasReferenceImage

## Integration Points

- **MCP Server:** `image-model-router` provides model capabilities lookup
- **Vision API:** Grok multimodal via `queryLLM()` method
- **RAG Database:** 729 chunks in `rag/knowledge/` directory
- **Feedback System:** Tracks which models work best (with generation metadata)

## Model Capabilities Reference

| Model | Provider | Ref Images | IP-Adapter | Speed | Cost | Best For |
|-------|----------|------------|------------|-------|------|----------|
| nano-banana-pro | Fal | No | No | Fast | Low | Quick Instagram-style |
| flux-schnell | Fal | No | No | Fast | Low | Rapid prototyping |
| flux-dev | Fal | No | No | Medium | Medium | High-quality artistic |
| flux-pro | Fal | No | No | Slow | High | Professional-grade |
| flux-general | Fal | Yes | Yes | Slow | High | Character consistency |
| z-image-turbo | HuggingFace | Yes | No | Very Fast | Very Low | Style transfer |

## Future Enhancements

- [ ] LoRA training integration
- [ ] Batch generation support
- [ ] A/B testing different models
- [ ] Cost optimization dashboard
- [ ] Advanced reference strength controls
- [ ] Multi-reference image support
