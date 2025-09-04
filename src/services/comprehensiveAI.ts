// Comprehensive AI Services for Novwriter AI
// Categorized into Text Generation, Image Generation, and Publishing APIs
import type { 
  Bindings, 
  TextGenerationRequest, 
  TextGenerationResponse,
  ImageGenerationRequest,
  ImageGenerationResponse,
  ImageSearchRequest,
  ImageSearchResponse,
  PublishingRequest,
  PublishingResponse
} from '../types';

// ===== 1. TEXT GENERATION APIs =====

export class TextGenerationService {
  private bindings: Bindings;

  constructor(bindings: Bindings) {
    this.bindings = bindings;
  }

  async generateText(request: TextGenerationRequest): Promise<TextGenerationResponse> {
    const startTime = Date.now();
    
    switch (request.provider) {
      case 'openai':
        return await this.generateWithOpenAI(request, startTime);
      case 'anthropic':
        return await this.generateWithAnthropic(request, startTime);
      case 'groq':
        return await this.generateWithGroq(request, startTime);
      case 'openrouter':
        return await this.generateWithOpenRouter(request, startTime);
      default:
        throw new Error(`Unsupported text generation provider: ${request.provider}`);
    }
  }

  // OpenAI GPT-3.5, GPT-4
  private async generateWithOpenAI(request: TextGenerationRequest, startTime: number): Promise<TextGenerationResponse> {
    if (!this.bindings.OPENAI_API_KEY) {
      throw new Error('OpenAI API key not configured');
    }

    const messages = [];
    if (request.system_prompt) {
      messages.push({ role: 'system', content: request.system_prompt });
    }
    messages.push({ role: 'user', content: request.prompt });

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.bindings.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: request.model,
        messages,
        max_tokens: request.max_tokens || 2000,
        temperature: request.temperature || 0.7,
        stream: false
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const processingTime = Date.now() - startTime;
    
    return {
      content: data.choices[0].message.content,
      model: request.model,
      provider: 'openai',
      tokens_used: data.usage.total_tokens,
      cost: this.calculateOpenAICost(request.model, data.usage.total_tokens),
      processing_time: processingTime
    };
  }

  // Anthropic Claude
  private async generateWithAnthropic(request: TextGenerationRequest, startTime: number): Promise<TextGenerationResponse> {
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
        model: request.model,
        max_tokens: request.max_tokens || 2000,
        system: request.system_prompt || '',
        messages: [
          { role: 'user', content: request.prompt }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(`Anthropic API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const processingTime = Date.now() - startTime;
    
    return {
      content: data.content[0].text,
      model: request.model,
      provider: 'anthropic',
      tokens_used: data.usage.input_tokens + data.usage.output_tokens,
      cost: this.calculateAnthropicCost(request.model, data.usage.input_tokens + data.usage.output_tokens),
      processing_time: processingTime
    };
  }

  // Groq LLaMA-3 Ultra-Fast Inference
  private async generateWithGroq(request: TextGenerationRequest, startTime: number): Promise<TextGenerationResponse> {
    if (!this.bindings.GROQ_API_KEY) {
      throw new Error('Groq API key not configured');
    }

    const messages = [];
    if (request.system_prompt) {
      messages.push({ role: 'system', content: request.system_prompt });
    }
    messages.push({ role: 'user', content: request.prompt });

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.bindings.GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: request.model,
        messages,
        max_tokens: request.max_tokens || 2000,
        temperature: request.temperature || 0.7
      })
    });

    if (!response.ok) {
      throw new Error(`Groq API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const processingTime = Date.now() - startTime;
    
    return {
      content: data.choices[0].message.content,
      model: request.model,
      provider: 'groq',
      tokens_used: data.usage.total_tokens,
      cost: this.calculateGroqCost(request.model, data.usage.total_tokens),
      processing_time: processingTime
    };
  }

  // OpenRouter (Aggregated Multi-Model Access)
  private async generateWithOpenRouter(request: TextGenerationRequest, startTime: number): Promise<TextGenerationResponse> {
    if (!this.bindings.OPENROUTER_API_KEY) {
      throw new Error('OpenRouter API key not configured');
    }

    const messages = [];
    if (request.system_prompt) {
      messages.push({ role: 'system', content: request.system_prompt });
    }
    messages.push({ role: 'user', content: request.prompt });

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.bindings.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://novwriter.ai',
        'X-Title': 'Novwriter AI'
      },
      body: JSON.stringify({
        model: request.model,
        messages,
        max_tokens: request.max_tokens || 2000,
        temperature: request.temperature || 0.7
      })
    });

    if (!response.ok) {
      throw new Error(`OpenRouter API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const processingTime = Date.now() - startTime;
    
    return {
      content: data.choices[0].message.content,
      model: request.model,
      provider: 'openrouter',
      tokens_used: data.usage.total_tokens,
      cost: this.calculateOpenRouterCost(request.model, data.usage.total_tokens),
      processing_time: processingTime
    };
  }

  // Cost calculation helpers
  private calculateOpenAICost(model: string, tokens: number): number {
    const rates = {
      'gpt-4': 0.00003,
      'gpt-4-turbo': 0.00001,
      'gpt-3.5-turbo': 0.000001
    };
    return tokens * (rates[model] || rates['gpt-3.5-turbo']);
  }

  private calculateAnthropicCost(model: string, tokens: number): number {
    const rates = {
      'claude-3-opus-20240229': 0.000015,
      'claude-3-sonnet-20240229': 0.000003,
      'claude-3-haiku-20240307': 0.00000025
    };
    return tokens * (rates[model] || rates['claude-3-sonnet-20240229']);
  }

  private calculateGroqCost(model: string, tokens: number): number {
    // Groq is typically very cost-effective
    const rates = {
      'llama3-8b-8192': 0.00000005,
      'llama3-70b-8192': 0.0000003,
      'mixtral-8x7b-32768': 0.0000001
    };
    return tokens * (rates[model] || 0.0000001);
  }

  private calculateOpenRouterCost(model: string, tokens: number): number {
    // OpenRouter rates vary by model, using conservative estimate
    return tokens * 0.000005;
  }

  // Get available models by provider
  getAvailableModels(provider?: string) {
    const models = {
      openai: [
        { id: 'gpt-4', name: 'GPT-4', provider: 'openai', capabilities: ['writing', 'analysis', 'coding'] },
        { id: 'gpt-4-turbo', name: 'GPT-4 Turbo', provider: 'openai', capabilities: ['writing', 'analysis', 'coding'] },
        { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', provider: 'openai', capabilities: ['writing', 'chat'] }
      ],
      anthropic: [
        { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus', provider: 'anthropic', capabilities: ['writing', 'analysis', 'reasoning'] },
        { id: 'claude-3-sonnet-20240229', name: 'Claude 3 Sonnet', provider: 'anthropic', capabilities: ['writing', 'analysis'] },
        { id: 'claude-3-haiku-20240307', name: 'Claude 3 Haiku', provider: 'anthropic', capabilities: ['writing', 'fast-response'] }
      ],
      groq: [
        { id: 'llama3-8b-8192', name: 'LLaMA 3 8B', provider: 'groq', capabilities: ['writing', 'ultra-fast'] },
        { id: 'llama3-70b-8192', name: 'LLaMA 3 70B', provider: 'groq', capabilities: ['writing', 'analysis', 'ultra-fast'] },
        { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B', provider: 'groq', capabilities: ['writing', 'multilingual'] }
      ],
      openrouter: [
        { id: 'openai/gpt-4', name: 'GPT-4 (OpenRouter)', provider: 'openrouter', capabilities: ['writing', 'analysis'] },
        { id: 'anthropic/claude-3-opus', name: 'Claude 3 Opus (OpenRouter)', provider: 'openrouter', capabilities: ['writing', 'analysis'] },
        { id: 'meta-llama/llama-3-70b-instruct', name: 'LLaMA 3 70B (OpenRouter)', provider: 'openrouter', capabilities: ['writing', 'analysis'] }
      ]
    };

    if (provider) {
      return models[provider as keyof typeof models] || [];
    }

    // Return all models if no provider specified
    return Object.values(models).flat();
  }

  // Estimate cost for text generation
  estimateCost(prompt: string, provider: string, model: string) {
    const estimatedTokens = Math.ceil(prompt.length / 4); // Rough estimate: 1 token per 4 characters
    
    let costPerToken = 0.00002; // Default cost per token
    
    switch (provider) {
      case 'openai':
        costPerToken = model.includes('gpt-4') ? 0.00003 : 0.000002;
        break;
      case 'anthropic':
        costPerToken = model.includes('opus') ? 0.000075 : 0.000003;
        break;
      case 'groq':
        costPerToken = 0.000001; // Groq is very affordable
        break;
      case 'openrouter':
        costPerToken = 0.000005; // OpenRouter varies by model
        break;
    }

    return {
      estimated_tokens: estimatedTokens,
      estimated_cost_usd: estimatedTokens * costPerToken,
      provider,
      model
    };
  }
}

// ===== 2. IMAGE GENERATION & MEDIA APIs =====

export class ImageGenerationService {
  private bindings: Bindings;

  constructor(bindings: Bindings) {
    this.bindings = bindings;
  }

  async generateImage(request: ImageGenerationRequest): Promise<ImageGenerationResponse> {
    const startTime = Date.now();
    
    switch (request.provider) {
      case 'openai':
        return await this.generateWithDALLE(request, startTime);
      case 'stability':
        return await this.generateWithStability(request, startTime);
      case 'runware':
        return await this.generateWithRunware(request, startTime);
      case 'fal':
      case 'replicate':
        return await this.generateWithFalReplicate(request, startTime);
      case 'ideogram':
        return await this.generateWithIdeogram(request, startTime);
      default:
        throw new Error(`Unsupported image generation provider: ${request.provider}`);
    }
  }

  async searchImages(request: ImageSearchRequest): Promise<ImageSearchResponse> {
    switch (request.provider) {
      case 'pexels':
        return await this.searchWithPexels(request);
      default:
        throw new Error(`Unsupported image search provider: ${request.provider}`);
    }
  }

  // DALL-E (OpenAI)
  private async generateWithDALLE(request: ImageGenerationRequest, startTime: number): Promise<ImageGenerationResponse> {
    if (!this.bindings.OPENAI_API_KEY) {
      throw new Error('OpenAI API key not configured');
    }

    const response = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.bindings.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: request.model || 'dall-e-3',
        prompt: request.prompt,
        n: request.count || 1,
        size: `${request.width || 1024}x${request.height || 1024}`,
        quality: request.quality || 'standard'
      })
    });

    if (!response.ok) {
      throw new Error(`DALL-E API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const processingTime = Date.now() - startTime;

    return {
      images: data.data.map((item: any) => ({
        url: item.url,
        width: request.width || 1024,
        height: request.height || 1024
      })),
      model: request.model || 'dall-e-3',
      provider: 'openai',
      cost: this.calculateDALLECost(request.model || 'dall-e-3', request.count || 1),
      processing_time: processingTime
    };
  }

  // Stability.ai
  private async generateWithStability(request: ImageGenerationRequest, startTime: number): Promise<ImageGenerationResponse> {
    if (!this.bindings.STABILITY_API_KEY) {
      throw new Error('Stability API key not configured');
    }

    const response = await fetch('https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.bindings.STABILITY_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        text_prompts: [{ text: request.prompt }],
        cfg_scale: 7,
        width: request.width || 1024,
        height: request.height || 1024,
        samples: request.count || 1,
        steps: 30
      })
    });

    if (!response.ok) {
      throw new Error(`Stability API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const processingTime = Date.now() - startTime;

    return {
      images: data.artifacts.map((artifact: any) => ({
        url: `data:image/png;base64,${artifact.base64}`,
        width: request.width || 1024,
        height: request.height || 1024
      })),
      model: request.model || 'stable-diffusion-xl',
      provider: 'stability',
      cost: this.calculateStabilityCost(request.count || 1),
      processing_time: processingTime
    };
  }

  // Runware API
  private async generateWithRunware(request: ImageGenerationRequest, startTime: number): Promise<ImageGenerationResponse> {
    if (!this.bindings.RUNWARE_API_KEY) {
      throw new Error('Runware API key not configured');
    }

    const response = await fetch('https://api.runware.ai/v1/images/generations', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.bindings.RUNWARE_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        prompt: request.prompt,
        model: request.model || 'runware-default',
        width: request.width || 1024,
        height: request.height || 1024,
        num_images: request.count || 1
      })
    });

    if (!response.ok) {
      throw new Error(`Runware API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const processingTime = Date.now() - startTime;

    return {
      images: data.images.map((image: any) => ({
        url: image.url,
        width: image.width || (request.width || 1024),
        height: image.height || (request.height || 1024)
      })),
      model: request.model || 'runware-default',
      provider: 'runware',
      cost: this.calculateRunwareCost(request.count || 1),
      processing_time: processingTime
    };
  }

  // Fal/Replicate (Flux)
  private async generateWithFalReplicate(request: ImageGenerationRequest, startTime: number): Promise<ImageGenerationResponse> {
    if (!this.bindings.FAL_KEY && !this.bindings.REPLICATE_API_TOKEN) {
      throw new Error('Fal or Replicate API key not configured');
    }

    // Use Fal if available, otherwise Replicate
    const useFal = !!this.bindings.FAL_KEY;
    
    if (useFal) {
      return await this.generateWithFal(request, startTime);
    } else {
      return await this.generateWithReplicate(request, startTime);
    }
  }

  private async generateWithFal(request: ImageGenerationRequest, startTime: number): Promise<ImageGenerationResponse> {
    const response = await fetch('https://fal.run/fal-ai/flux/schnell', {
      method: 'POST',
      headers: {
        'Authorization': `Key ${this.bindings.FAL_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        prompt: request.prompt,
        image_size: `${request.width || 1024}x${request.height || 1024}`,
        num_images: request.count || 1
      })
    });

    if (!response.ok) {
      throw new Error(`Fal API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const processingTime = Date.now() - startTime;

    return {
      images: data.images.map((image: any) => ({
        url: image.url,
        width: image.width || (request.width || 1024),
        height: image.height || (request.height || 1024)
      })),
      model: request.model || 'flux-schnell',
      provider: 'fal',
      cost: this.calculateFalCost(request.count || 1),
      processing_time: processingTime
    };
  }

  private async generateWithReplicate(request: ImageGenerationRequest, startTime: number): Promise<ImageGenerationResponse> {
    // Replicate implementation would go here
    throw new Error('Replicate implementation pending');
  }

  // Ideogram API
  private async generateWithIdeogram(request: ImageGenerationRequest, startTime: number): Promise<ImageGenerationResponse> {
    if (!this.bindings.IDEOGRAM_API_KEY) {
      throw new Error('Ideogram API key not configured');
    }

    const response = await fetch('https://api.ideogram.ai/generate', {
      method: 'POST',
      headers: {
        'Api-Key': this.bindings.IDEOGRAM_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        image_request: {
          prompt: request.prompt,
          aspect_ratio: 'ASPECT_1_1',
          model: request.model || 'V_1_TURBO',
          style_type: request.style || 'AUTO'
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Ideogram API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const processingTime = Date.now() - startTime;

    return {
      images: data.data.map((item: any) => ({
        url: item.url,
        width: request.width || 1024,
        height: request.height || 1024
      })),
      model: request.model || 'V_1_TURBO',
      provider: 'ideogram',
      cost: this.calculateIdeogramCost(request.count || 1),
      processing_time: processingTime
    };
  }

  // Pexels Stock Images
  private async searchWithPexels(request: ImageSearchRequest): Promise<ImageSearchResponse> {
    if (!this.bindings.PEXELS_API_KEY) {
      throw new Error('Pexels API key not configured');
    }

    const params = new URLSearchParams({
      query: request.query,
      per_page: (request.per_page || 15).toString(),
      orientation: request.orientation || 'all',
      size: request.size || 'large'
    });

    const response = await fetch(`https://api.pexels.com/v1/search?${params}`, {
      headers: {
        'Authorization': this.bindings.PEXELS_API_KEY
      }
    });

    if (!response.ok) {
      throw new Error(`Pexels API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();

    return {
      images: data.photos.map((photo: any) => ({
        id: photo.id.toString(),
        url: photo.src.large,
        photographer: photo.photographer,
        width: photo.width,
        height: photo.height,
        alt_text: photo.alt || request.query
      })),
      total: data.total_results,
      per_page: data.per_page,
      page: data.page
    };
  }

  // Cost calculation helpers
  private calculateDALLECost(model: string, count: number): number {
    const rates = {
      'dall-e-3': 0.040,
      'dall-e-2': 0.020
    };
    return count * (rates[model] || rates['dall-e-3']);
  }

  private calculateStabilityCost(count: number): number {
    return count * 0.02; // ~$0.02 per image
  }

  private calculateRunwareCost(count: number): number {
    return count * 0.01; // Estimate
  }

  private calculateFalCost(count: number): number {
    return count * 0.015; // Estimate
  }

  private calculateIdeogramCost(count: number): number {
    return count * 0.08; // Estimate based on their pricing
  }

  // Get available models by provider
  getAvailableModels(provider?: string) {
    const models = {
      openai: [
        { id: 'dall-e-3', name: 'DALL-E 3', provider: 'openai', capabilities: ['text-to-image', 'high-quality'] },
        { id: 'dall-e-2', name: 'DALL-E 2', provider: 'openai', capabilities: ['text-to-image'] }
      ],
      stability: [
        { id: 'stable-diffusion-xl', name: 'Stable Diffusion XL', provider: 'stability', capabilities: ['text-to-image', 'artistic'] },
        { id: 'stable-diffusion-core', name: 'Stable Diffusion Core', provider: 'stability', capabilities: ['text-to-image', 'fast'] },
        { id: 'stable-diffusion-ultra', name: 'Stable Diffusion Ultra', provider: 'stability', capabilities: ['text-to-image', 'premium'] }
      ],
      runware: [
        { id: 'runware-default', name: 'Runware Default', provider: 'runware', capabilities: ['text-to-image', 'fast'] },
        { id: 'runware-artistic', name: 'Runware Artistic', provider: 'runware', capabilities: ['text-to-image', 'artistic'] }
      ],
      fal: [
        { id: 'flux-schnell', name: 'Flux Schnell', provider: 'fal', capabilities: ['text-to-image', 'artistic', 'fast'] },
        { id: 'sdxl-lightning', name: 'SDXL Lightning', provider: 'fal', capabilities: ['text-to-image', 'lightning-fast'] }
      ],
      ideogram: [
        { id: 'V_1_TURBO', name: 'Ideogram V1 Turbo', provider: 'ideogram', capabilities: ['text-to-image', 'illustrations', 'styled'] }
      ]
    };

    if (provider) {
      return models[provider as keyof typeof models] || [];
    }

    // Return all models if no provider specified
    return Object.values(models).flat();
  }

  // Estimate cost for image generation
  estimateCost(provider: string, model: string, size?: string, quantity: number = 1) {
    let costPerImage = 0.02; // Default cost per image
    
    switch (provider) {
      case 'openai':
        costPerImage = model === 'dall-e-3' ? 0.04 : 0.02;
        if (size === '1792x1024' || size === '1024x1792') costPerImage *= 2;
        break;
      case 'stability':
        costPerImage = model.includes('ultra') ? 0.08 : 0.04;
        break;
      case 'runware':
        costPerImage = 0.002; // Very affordable
        break;
      case 'fal':
        costPerImage = 0.015;
        break;
      case 'ideogram':
        costPerImage = 0.08;
        break;
    }

    return {
      estimated_cost_usd: costPerImage * quantity,
      cost_per_image: costPerImage,
      quantity,
      provider,
      model
    };
  }
}

// ===== 3. PUBLISHING & COMMERCE APIs =====

export class PublishingService {
  private bindings: Bindings;

  constructor(bindings: Bindings) {
    this.bindings = bindings;
  }

  async publishContent(request: PublishingRequest): Promise<PublishingResponse> {
    switch (request.platform) {
      case 'wordpress':
        return await this.publishToWordPress(request);
      default:
        throw new Error(`Unsupported publishing platform: ${request.platform}`);
    }
  }

  // WordPress API
  private async publishToWordPress(request: PublishingRequest): Promise<PublishingResponse> {
    if (!this.bindings.WORDPRESS_API_URL || !this.bindings.WORDPRESS_API_KEY) {
      throw new Error('WordPress API credentials not configured');
    }

    const postData = {
      title: request.title,
      content: request.content,
      status: request.status || 'draft',
      categories: request.categories || [],
      tags: request.tags || [],
      featured_media: request.featured_image || null,
      date: request.schedule_date || null
    };

    const response = await fetch(`${this.bindings.WORDPRESS_API_URL}/wp/v2/posts`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.bindings.WORDPRESS_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(postData)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(`WordPress API error: ${response.status} ${errorData?.message || response.statusText}`);
    }

    const data = await response.json();

    return {
      success: true,
      post_id: data.id.toString(),
      url: data.link,
      status: data.status,
      metadata: {
        slug: data.slug,
        date_created: data.date,
        categories: data.categories,
        tags: data.tags
      }
    };
  }

  // Get WordPress site information
  async getWordPressSiteInfo() {
    if (!this.bindings.WORDPRESS_API_URL || !this.bindings.WORDPRESS_API_KEY) {
      throw new Error('WordPress API credentials not configured');
    }

    const response = await fetch(`${this.bindings.WORDPRESS_API_URL}/wp/v2/`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.bindings.WORDPRESS_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`WordPress API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return {
      name: data.name || 'WordPress Site',
      description: data.description || '',
      url: data.url,
      home: data.home,
      gmt_offset: data.gmt_offset,
      timezone_string: data.timezone_string
    };
  }

  // Get WordPress categories
  async getWordPressCategories() {
    if (!this.bindings.WORDPRESS_API_URL || !this.bindings.WORDPRESS_API_KEY) {
      throw new Error('WordPress API credentials not configured');
    }

    const response = await fetch(`${this.bindings.WORDPRESS_API_URL}/wp/v2/categories?per_page=100`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.bindings.WORDPRESS_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`WordPress API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.map((category: any) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      count: category.count
    }));
  }

  // Get WordPress tags
  async getWordPressTags() {
    if (!this.bindings.WORDPRESS_API_URL || !this.bindings.WORDPRESS_API_KEY) {
      throw new Error('WordPress API credentials not configured');
    }

    const response = await fetch(`${this.bindings.WORDPRESS_API_URL}/wp/v2/tags?per_page=100`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.bindings.WORDPRESS_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`WordPress API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.map((tag: any) => ({
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
      count: tag.count
    }));
  }

  // Update WordPress post
  async updateWordPressPost(postId: number, updates: Partial<PublishingRequest>) {
    if (!this.bindings.WORDPRESS_API_URL || !this.bindings.WORDPRESS_API_KEY) {
      throw new Error('WordPress API credentials not configured');
    }

    const payload: any = {};
    
    if (updates.title) payload.title = updates.title;
    if (updates.content) payload.content = updates.content;
    if (updates.excerpt) payload.excerpt = updates.excerpt;
    if (updates.status) payload.status = updates.status;
    if (updates.categories) payload.categories = updates.categories;
    if (updates.tags) payload.tags = updates.tags;
    if (updates.featured_image_url) payload.featured_media = updates.featured_image_url;

    const response = await fetch(`${this.bindings.WORDPRESS_API_URL}/wp/v2/posts/${postId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.bindings.WORDPRESS_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(`WordPress API error: ${response.status} ${errorData?.message || response.statusText}`);
    }

    const data = await response.json();
    return {
      success: true,
      post_id: data.id.toString(),
      url: data.link,
      status: data.status
    };
  }

  // Delete WordPress post
  async deleteWordPressPost(postId: number) {
    if (!this.bindings.WORDPRESS_API_URL || !this.bindings.WORDPRESS_API_KEY) {
      throw new Error('WordPress API credentials not configured');
    }

    const response = await fetch(`${this.bindings.WORDPRESS_API_URL}/wp/v2/posts/${postId}?force=true`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${this.bindings.WORDPRESS_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(`WordPress API error: ${response.status} ${errorData?.message || response.statusText}`);
    }

    const data = await response.json();
    return {
      success: true,
      deleted: data.deleted,
      previous: data.previous
    };
  }
}

// Comprehensive AI Service Manager
export class ComprehensiveAIService {
  public textGeneration: TextGenerationService;
  public imageGeneration: ImageGenerationService;
  public publishing: PublishingService;

  constructor(bindings: Bindings) {
    this.textGeneration = new TextGenerationService(bindings);
    this.imageGeneration = new ImageGenerationService(bindings);
    this.publishing = new PublishingService(bindings);
  }

  // Get available models by category
  getAvailableModels(category?: 'text_generation' | 'image_generation' | 'publishing') {
    const models = {
      text_generation: [
        // OpenAI Models
        { id: 'gpt-4', name: 'GPT-4', provider: 'openai', category: 'text_generation' as const, capabilities: ['writing', 'analysis', 'coding'] },
        { id: 'gpt-4-turbo', name: 'GPT-4 Turbo', provider: 'openai', category: 'text_generation' as const, capabilities: ['writing', 'analysis', 'coding'] },
        { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', provider: 'openai', category: 'text_generation' as const, capabilities: ['writing', 'chat'] },
        
        // Anthropic Models
        { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus', provider: 'anthropic', category: 'text_generation' as const, capabilities: ['writing', 'analysis', 'reasoning'] },
        { id: 'claude-3-sonnet-20240229', name: 'Claude 3 Sonnet', provider: 'anthropic', category: 'text_generation' as const, capabilities: ['writing', 'analysis'] },
        { id: 'claude-3-haiku-20240307', name: 'Claude 3 Haiku', provider: 'anthropic', category: 'text_generation' as const, capabilities: ['writing', 'fast-response'] },
        
        // Groq Models (Ultra-fast LLaMA)
        { id: 'llama3-8b-8192', name: 'LLaMA 3 8B', provider: 'groq', category: 'text_generation' as const, capabilities: ['writing', 'ultra-fast'] },
        { id: 'llama3-70b-8192', name: 'LLaMA 3 70B', provider: 'groq', category: 'text_generation' as const, capabilities: ['writing', 'analysis', 'ultra-fast'] },
        { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B', provider: 'groq', category: 'text_generation' as const, capabilities: ['writing', 'multilingual'] },
        
        // OpenRouter Models (Aggregated)
        { id: 'openai/gpt-4', name: 'GPT-4 (OpenRouter)', provider: 'openrouter', category: 'text_generation' as const, capabilities: ['writing', 'analysis'] },
        { id: 'anthropic/claude-3-opus', name: 'Claude 3 Opus (OpenRouter)', provider: 'openrouter', category: 'text_generation' as const, capabilities: ['writing', 'analysis'] },
        { id: 'meta-llama/llama-3-70b-instruct', name: 'LLaMA 3 70B (OpenRouter)', provider: 'openrouter', category: 'text_generation' as const, capabilities: ['writing', 'analysis'] }
      ],
      
      image_generation: [
        // OpenAI DALL-E
        { id: 'dall-e-3', name: 'DALL-E 3', provider: 'openai', category: 'image_generation' as const, capabilities: ['text-to-image', 'high-quality'] },
        { id: 'dall-e-2', name: 'DALL-E 2', provider: 'openai', category: 'image_generation' as const, capabilities: ['text-to-image'] },
        
        // Stability.ai
        { id: 'stable-diffusion-xl', name: 'Stable Diffusion XL', provider: 'stability', category: 'image_generation' as const, capabilities: ['text-to-image', 'artistic'] },
        
        // Runware
        { id: 'runware-default', name: 'Runware Default', provider: 'runware', category: 'image_generation' as const, capabilities: ['text-to-image', 'fast'] },
        
        // Fal/Replicate (Flux)
        { id: 'flux-schnell', name: 'Flux Schnell', provider: 'fal', category: 'image_generation' as const, capabilities: ['text-to-image', 'artistic', 'fast'] },
        
        // Ideogram
        { id: 'V_1_TURBO', name: 'Ideogram V1 Turbo', provider: 'ideogram', category: 'image_generation' as const, capabilities: ['text-to-image', 'illustrations', 'styled'] }
      ],
      
      publishing: [
        { id: 'wordpress', name: 'WordPress', provider: 'wordpress', category: 'publishing' as const, capabilities: ['blog-publishing', 'scheduling', 'categories'] }
      ]
    };

    if (category) {
      return models[category];
    }

    return {
      text_generation: models.text_generation,
      image_generation: models.image_generation,
      publishing: models.publishing
    };
  }
}