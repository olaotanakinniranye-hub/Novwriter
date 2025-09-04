// AI Model Abstraction Layer for Novwriter AI
import type { Bindings, AIModel, GenerationRequest } from '../types';

// AI Model Configuration
export const AI_MODELS: Record<string, AIModel> = {
  'gpt-4-turbo': {
    id: 'gpt-4-turbo',
    name: 'GPT-4 Turbo',
    provider: 'openai',
    cost_per_token: 0.00001,
    max_tokens: 128000,
    supports_streaming: true,
    description: 'Most capable model, best for complex content generation'
  },
  'gpt-3.5-turbo': {
    id: 'gpt-3.5-turbo',
    name: 'GPT-3.5 Turbo',
    provider: 'openai',
    cost_per_token: 0.000001,
    max_tokens: 16385,
    supports_streaming: true,
    description: 'Fast and efficient for most content generation tasks'
  },
  'claude-3-opus': {
    id: 'claude-3-opus',
    name: 'Claude 3 Opus',
    provider: 'anthropic',
    cost_per_token: 0.000015,
    max_tokens: 200000,
    supports_streaming: true,
    description: 'Most powerful Claude model for complex reasoning'
  },
  'claude-3-sonnet': {
    id: 'claude-3-sonnet',
    name: 'Claude 3 Sonnet',
    provider: 'anthropic',
    cost_per_token: 0.000003,
    max_tokens: 200000,
    supports_streaming: true,
    description: 'Balanced performance and cost for most use cases'
  },
  'gemini-pro': {
    id: 'gemini-pro',
    name: 'Gemini Pro',
    provider: 'google',
    cost_per_token: 0.0000005,
    max_tokens: 32768,
    supports_streaming: true,
    description: 'Google\'s advanced language model'
  },
  'cloudflare-llama': {
    id: '@cf/meta/llama-2-7b-chat-fp16',
    name: 'Llama 2 7B',
    provider: 'cloudflare',
    cost_per_token: 0.0000001,
    max_tokens: 4096,
    supports_streaming: false,
    description: 'Fast and cost-effective model running on Cloudflare'
  }
};

// AI Model Service
export class AIModelService {
  private bindings: Bindings;

  constructor(bindings: Bindings) {
    this.bindings = bindings;
  }

  // Get available models
  getAvailableModels(): AIModel[] {
    return Object.values(AI_MODELS);
  }

  // Get model by ID
  getModel(modelId: string): AIModel | null {
    return AI_MODELS[modelId] || null;
  }

  // Generate content using specified model
  async generateContent(request: GenerationRequest): Promise<{
    content: string;
    tokens_used: number;
    cost: number;
    model: string;
    processing_time: number;
  }> {
    const startTime = Date.now();
    const model = this.getModel(request.model);
    
    if (!model) {
      throw new Error(`Model ${request.model} not found`);
    }

    let content: string;
    let tokensUsed: number;

    try {
      switch (model.provider) {
        case 'openai':
          ({ content, tokensUsed } = await this.generateWithOpenAI(request, model));
          break;
        case 'anthropic':
          ({ content, tokensUsed } = await this.generateWithAnthropic(request, model));
          break;
        case 'google':
          ({ content, tokensUsed } = await this.generateWithGoogle(request, model));
          break;
        case 'cloudflare':
          ({ content, tokensUsed } = await this.generateWithCloudflare(request, model));
          break;
        default:
          throw new Error(`Provider ${model.provider} not supported`);
      }

      const processingTime = Date.now() - startTime;
      const cost = tokensUsed * model.cost_per_token;

      return {
        content,
        tokens_used: tokensUsed,
        cost,
        model: model.id,
        processing_time: processingTime
      };
    } catch (error) {
      console.error(`Error generating content with ${model.id}:`, error);
      throw error;
    }
  }

  // OpenAI Integration
  private async generateWithOpenAI(request: GenerationRequest, model: AIModel): Promise<{
    content: string;
    tokensUsed: number;
  }> {
    if (!this.bindings.OPENAI_API_KEY) {
      throw new Error('OpenAI API key not configured');
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.bindings.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: model.id,
        messages: [
          { role: 'user', content: request.prompt }
        ],
        max_tokens: request.max_tokens || 2000,
        temperature: request.temperature || 0.7
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    
    return {
      content: data.choices[0].message.content,
      tokensUsed: data.usage.total_tokens
    };
  }

  // Anthropic Integration
  private async generateWithAnthropic(request: GenerationRequest, model: AIModel): Promise<{
    content: string;
    tokensUsed: number;
  }> {
    if (!this.bindings.ANTHROPIC_API_KEY) {
      throw new Error('Anthropic API key not configured');
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.bindings.ANTHROPIC_API_KEY}`,
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: model.id,
        max_tokens: request.max_tokens || 2000,
        messages: [
          { role: 'user', content: request.prompt }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(`Anthropic API error: ${response.status}`);
    }

    const data = await response.json();
    
    return {
      content: data.content[0].text,
      tokensUsed: data.usage.input_tokens + data.usage.output_tokens
    };
  }

  // Google Gemini Integration
  private async generateWithGoogle(request: GenerationRequest, model: AIModel): Promise<{
    content: string;
    tokensUsed: number;
  }> {
    if (!this.bindings.GOOGLE_API_KEY) {
      throw new Error('Google API key not configured');
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model.id}:generateContent?key=${this.bindings.GOOGLE_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: request.prompt }]
          }],
          generationConfig: {
            temperature: request.temperature || 0.7,
            maxOutputTokens: request.max_tokens || 2000
          }
        })
      }
    );

    if (!response.ok) {
      throw new Error(`Google API error: ${response.status}`);
    }

    const data = await response.json();
    
    return {
      content: data.candidates[0].content.parts[0].text,
      tokensUsed: data.usageMetadata?.totalTokenCount || 1000 // Estimate if not provided
    };
  }

  // Cloudflare AI Integration
  private async generateWithCloudflare(request: GenerationRequest, model: AIModel): Promise<{
    content: string;
    tokensUsed: number;
  }> {
    if (!this.bindings.AI) {
      throw new Error('Cloudflare AI binding not configured');
    }

    const response = await this.bindings.AI.run(model.id, {
      messages: [
        { role: 'user', content: request.prompt }
      ],
      max_tokens: request.max_tokens || 2000
    });

    return {
      content: response.response,
      tokensUsed: Math.ceil(request.prompt.length / 4) + Math.ceil(response.response.length / 4) // Rough estimate
    };
  }

  // Calculate cost for prompt
  async estimateCost(prompt: string, modelId: string): Promise<{
    estimated_tokens: number;
    estimated_cost: number;
    model: string;
  }> {
    const model = this.getModel(modelId);
    if (!model) {
      throw new Error(`Model ${modelId} not found`);
    }

    // Rough token estimation (4 characters per token)
    const estimatedTokens = Math.ceil(prompt.length / 4) * 1.5; // 1.5x for output estimation
    const estimatedCost = estimatedTokens * model.cost_per_token;

    return {
      estimated_tokens: estimatedTokens,
      estimated_cost: estimatedCost,
      model: model.id
    };
  }

  // Batch processing for multiple prompts
  async batchGenerate(requests: GenerationRequest[]): Promise<Array<{
    success: boolean;
    result?: any;
    error?: string;
    request_id: number;
  }>> {
    const results = await Promise.allSettled(
      requests.map((request, index) => 
        this.generateContent(request).then(result => ({ ...result, request_id: index }))
      )
    );

    return results.map((result, index) => {
      if (result.status === 'fulfilled') {
        return {
          success: true,
          result: result.value,
          request_id: index
        };
      } else {
        return {
          success: false,
          error: result.reason.message,
          request_id: index
        };
      }
    });
  }

  // Get model usage statistics
  async getModelUsageStats(userId: number, days: number = 30): Promise<Array<{
    model: string;
    usage_count: number;
    total_tokens: number;
    total_cost: number;
  }>> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const stats = await this.bindings.DB
      .prepare(`
        SELECT 
          ai_model as model,
          COUNT(*) as usage_count,
          SUM(tokens_used) as total_tokens,
          SUM(cost_usd) as total_cost
        FROM api_usage 
        WHERE user_id = ? 
          AND ai_model IS NOT NULL 
          AND created_at >= ?
        GROUP BY ai_model
        ORDER BY usage_count DESC
      `)
      .bind(userId, cutoffDate.toISOString())
      .all();

    return stats.results as Array<{
      model: string;
      usage_count: number;
      total_tokens: number;
      total_cost: number;
    }>;
  }
}