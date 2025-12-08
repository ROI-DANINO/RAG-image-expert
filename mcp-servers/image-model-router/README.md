# Image Model Router MCP Server

MCP server for RAG Image Expert that provides model routing capabilities and recommendations.

## Installation

```bash
cd mcp-servers/image-model-router
npm install
```

## Usage

### Standalone Test
```bash
node index.js
```

### Integration with Claude Desktop

Add to your Claude Desktop config (`~/Library/Application Support/Claude/claude_desktop_config.json` on macOS):

```json
{
  "mcpServers": {
    "image-model-router": {
      "command": "node",
      "args": ["/absolute/path/to/RAG-image-expert/mcp-servers/image-model-router/index.js"]
    }
  }
}
```

## Available Tools

### 1. get_model_capabilities
Get capabilities and routing info for an image generation model.

**Input:**
```json
{
  "model": "nano-banana-pro"
}
```

**Output:**
```json
{
  "provider": "fal",
  "supportsReferenceImages": false,
  "supportsIPAdapter": false,
  "speed": "fast",
  "cost": "low",
  "bestFor": "quick iterations, Instagram-style images"
}
```

### 2. recommend_model
Recommend best model based on user requirements.

**Input:**
```json
{
  "hasReferenceImage": true,
  "priority": "character-consistency"
}
```

**Output:**
```json
{
  "model": "flux-general",
  "reason": "Best subject preservation with IP-Adapter",
  "mode": "image-to-image-ip-adapter"
}
```

**Priority Options:**
- `speed` - Fastest generation
- `quality` - Highest quality output
- `cost` - Cheapest option
- `character-consistency` - Best for preserving subject from reference

### 3. list_all_models
List all available models with their capabilities.

**Output:** Full model capabilities map

## Model Capabilities

| Model | Provider | Ref Images | IP-Adapter | Speed | Cost |
|-------|----------|------------|------------|-------|------|
| nano-banana-pro | Fal | No | No | Fast | Low |
| flux-schnell | Fal | No | No | Fast | Low |
| flux-dev | Fal | No | No | Medium | Medium |
| flux-pro | Fal | No | No | Slow | High |
| flux-general | Fal | Yes | Yes | Slow | High |
| z-image-turbo | HuggingFace | Yes | No | Very Fast | Very Low |

## License

MIT
