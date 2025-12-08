#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';

const MODEL_CAPABILITIES = {
  'nano-banana-pro': {
    provider: 'fal',
    supportsReferenceImages: false,
    supportsIPAdapter: false,
    speed: 'fast',
    cost: 'low',
    bestFor: 'quick iterations, Instagram-style images'
  },
  'flux-schnell': {
    provider: 'fal',
    supportsReferenceImages: false,
    supportsIPAdapter: false,
    speed: 'fast',
    cost: 'low',
    bestFor: 'rapid prototyping, simple images'
  },
  'flux-dev': {
    provider: 'fal',
    supportsReferenceImages: false,
    supportsIPAdapter: false,
    speed: 'medium',
    cost: 'medium',
    bestFor: 'high-quality images, artistic outputs'
  },
  'flux-pro': {
    provider: 'fal',
    supportsReferenceImages: false,
    supportsIPAdapter: false,
    speed: 'slow',
    cost: 'high',
    bestFor: 'professional-grade images, maximum quality'
  },
  'flux-general': {
    provider: 'fal',
    supportsReferenceImages: true,
    supportsIPAdapter: true,
    speed: 'slow',
    cost: 'high',
    bestFor: 'character consistency, exact subject preservation'
  },
  'z-image-turbo': {
    provider: 'huggingface',
    supportsReferenceImages: true,
    supportsIPAdapter: false,
    speed: 'very-fast',
    cost: 'very-low',
    bestFor: 'style transfer, quick transformations'
  }
};

const server = new Server(
  {
    name: 'image-model-router',
    version: '0.1.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'get_model_capabilities',
      description: 'Get capabilities and routing info for an image generation model',
      inputSchema: {
        type: 'object',
        properties: {
          model: {
            type: 'string',
            description: 'Model ID (e.g., nano-banana-pro, flux-general, z-image-turbo)',
          },
        },
        required: ['model'],
      },
    },
    {
      name: 'recommend_model',
      description: 'Recommend best model based on user requirements',
      inputSchema: {
        type: 'object',
        properties: {
          hasReferenceImage: {
            type: 'boolean',
            description: 'Whether user has a reference image',
          },
          priority: {
            type: 'string',
            enum: ['speed', 'quality', 'cost', 'character-consistency'],
            description: 'Primary optimization goal',
          },
        },
        required: ['hasReferenceImage', 'priority'],
      },
    },
    {
      name: 'list_all_models',
      description: 'List all available image generation models with their capabilities',
      inputSchema: {
        type: 'object',
        properties: {},
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  switch (request.params.name) {
    case 'get_model_capabilities': {
      const model = request.params.arguments.model;
      const capabilities = MODEL_CAPABILITIES[model];

      if (!capabilities) {
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ error: `Unknown model: ${model}` }),
            },
          ],
        };
      }

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(capabilities, null, 2),
          },
        ],
      };
    }

    case 'recommend_model': {
      const { hasReferenceImage, priority } = request.params.arguments;
      let recommendation;

      if (hasReferenceImage) {
        if (priority === 'character-consistency') {
          recommendation = {
            model: 'flux-general',
            reason: 'Best subject preservation with IP-Adapter',
            mode: 'image-to-image-ip-adapter'
          };
        } else if (priority === 'speed') {
          recommendation = {
            model: 'nano-banana-pro',
            reason: 'Fast vision-enhanced generation',
            mode: 'vision-enhanced-text-to-image'
          };
        } else if (priority === 'cost') {
          recommendation = {
            model: 'z-image-turbo',
            reason: 'Cheapest image-to-image option',
            mode: 'image-to-image-huggingface'
          };
        } else {
          recommendation = {
            model: 'flux-dev',
            reason: 'Good balance of quality and speed with vision enhancement',
            mode: 'vision-enhanced-text-to-image'
          };
        }
      } else {
        if (priority === 'speed') {
          recommendation = { model: 'nano-banana-pro', reason: 'Fastest generation' };
        } else if (priority === 'quality') {
          recommendation = { model: 'flux-pro', reason: 'Highest quality output' };
        } else {
          recommendation = { model: 'flux-schnell', reason: 'Good balance of speed and quality' };
        }
      }

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(recommendation, null, 2),
          },
        ],
      };
    }

    case 'list_all_models': {
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(MODEL_CAPABILITIES, null, 2),
          },
        ],
      };
    }

    default:
      throw new Error('Unknown tool');
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Image Model Router MCP Server running on stdio');
}

main();
