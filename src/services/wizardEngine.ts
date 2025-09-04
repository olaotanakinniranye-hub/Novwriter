// 1-Click Wizard Module - Intelligent Content Generation Engine
// Provides intelligent presets, adaptive prompts, and multi-variant generation
import type { 
  Bindings, 
  User, 
  TextGenerationRequest, 
  TextGenerationResponse 
} from '../types';
import { ComprehensiveAIService } from './comprehensiveAI';

// Wizard-specific types
export interface WizardRequest {
  topic: string;
  content_type: ContentType;
  target_audience?: string;
  tone?: ToneType;
  length?: LengthType;
  keywords?: string[];
  generate_variants?: boolean;
  variant_count?: number;
  streaming?: boolean;
  user_preferences?: UserPreferences;
}

export interface WizardResponse {
  content: string;
  variants?: string[];
  metadata: {
    content_type: ContentType;
    word_count: number;
    estimated_reading_time: string;
    seo_score?: number;
    preset_used: string;
    model_used: string;
    processing_time: number;
  };
  suggestions?: {
    improvements: string[];
    seo_keywords: string[];
    cta_suggestions: string[];
  };
}

export type ContentType = 
  | 'blog_post'
  | 'social_media_post'
  | 'product_description'
  | 'email_newsletter'
  | 'press_release'
  | 'product_review'
  | 'landing_page_copy'
  | 'ad_copy'
  | 'video_script'
  | 'podcast_outline'
  | 'case_study'
  | 'white_paper'
  | 'how_to_guide'
  | 'listicle'
  | 'comparison_article';

export type ToneType = 
  | 'professional'
  | 'casual'
  | 'friendly'
  | 'authoritative'
  | 'persuasive'
  | 'informative'
  | 'entertaining'
  | 'inspirational'
  | 'conversational'
  | 'technical';

export type LengthType = 
  | 'short' // 100-300 words
  | 'medium' // 300-800 words  
  | 'long' // 800-1500 words
  | 'extended'; // 1500+ words

export interface UserPreferences {
  default_tone: ToneType;
  default_length: LengthType;
  preferred_model: string;
  include_seo: boolean;
  include_cta: boolean;
  brand_voice_guidelines?: string;
}

export interface ContentPreset {
  content_type: ContentType;
  default_tone: ToneType;
  default_length: LengthType;
  structure_template: string[];
  prompt_template: string;
  seo_optimized: boolean;
  includes_cta: boolean;
  target_word_count: {
    short: number;
    medium: number;
    long: number;
    extended: number;
  };
  best_practices: string[];
  example_formats: string[];
}

// Intelligent Presets Engine
export class IntelligentPresetsEngine {
  private presets: Map<ContentType, ContentPreset>;

  constructor() {
    this.presets = new Map();
    this.initializePresets();
  }

  private initializePresets() {
    // Blog Post Preset
    this.presets.set('blog_post', {
      content_type: 'blog_post',
      default_tone: 'informative',
      default_length: 'long',
      structure_template: [
        'compelling_headline',
        'hook_introduction',
        'main_content_with_h2_sections',
        'actionable_conclusion',
        'call_to_action'
      ],
      prompt_template: `Write a comprehensive blog post about "{topic}". 
Structure: 1) Compelling headline, 2) Hook introduction that addresses reader pain points, 
3) Main content with clear H2 sections, 4) Actionable conclusion, 5) Strong call-to-action.
Include SEO keywords naturally and maintain {tone} tone throughout.
Target length: {word_count} words.`,
      seo_optimized: true,
      includes_cta: true,
      target_word_count: { short: 300, medium: 600, long: 1200, extended: 2000 },
      best_practices: [
        'Use compelling headlines with power words',
        'Start with a hook that addresses reader problems',
        'Include 3-5 H2 subheadings for structure',
        'Add actionable tips and examples',
        'End with clear call-to-action'
      ],
      example_formats: [
        'Ultimate Guide format',
        'Listicle format (5 Ways to...)',
        'Problem-Solution format',
        'Case study format'
      ]
    });

    // Social Media Post Preset
    this.presets.set('social_media_post', {
      content_type: 'social_media_post',
      default_tone: 'casual',
      default_length: 'short',
      structure_template: [
        'attention_grabbing_hook',
        'concise_value_proposition',
        'engaging_call_to_action',
        'relevant_hashtags'
      ],
      prompt_template: `Create an engaging social media post about "{topic}".
Structure: 1) Attention-grabbing hook, 2) Concise value or insight, 
3) Clear call-to-action, 4) 3-5 relevant hashtags.
Keep it {tone} and under {word_count} words. Include emojis where appropriate.`,
      seo_optimized: false,
      includes_cta: true,
      target_word_count: { short: 50, medium: 100, long: 150, extended: 200 },
      best_practices: [
        'Start with a question or bold statement',
        'Use emojis to increase engagement',
        'Include 3-5 relevant hashtags',
        'Add clear call-to-action',
        'Keep sentences short and punchy'
      ],
      example_formats: [
        'Question + Answer format',
        'Tip sharing format',
        'Behind-the-scenes format',
        'User-generated content format'
      ]
    });

    // Product Description Preset
    this.presets.set('product_description', {
      content_type: 'product_description',
      default_tone: 'persuasive',
      default_length: 'medium',
      structure_template: [
        'compelling_headline',
        'key_benefits_overview',
        'detailed_features',
        'social_proof',
        'urgency_call_to_action'
      ],
      prompt_template: `Write a compelling product description for "{topic}".
Structure: 1) Compelling headline, 2) Key benefits overview, 
3) Detailed features and specifications, 4) Social proof elements, 
5) Urgency-driven call-to-action.
Focus on benefits over features, use {tone} tone, target {word_count} words.`,
      seo_optimized: true,
      includes_cta: true,
      target_word_count: { short: 150, medium: 300, long: 500, extended: 800 },
      best_practices: [
        'Lead with benefits, not features',
        'Use sensory language and power words',
        'Include social proof and testimonials',
        'Address common objections',
        'Create urgency in call-to-action'
      ],
      example_formats: [
        'Feature-benefit format',
        'Problem-solution format',
        'Comparison format',
        'Story-driven format'
      ]
    });

    // Email Newsletter Preset  
    this.presets.set('email_newsletter', {
      content_type: 'email_newsletter',
      default_tone: 'friendly',
      default_length: 'medium',
      structure_template: [
        'personal_subject_line',
        'warm_greeting',
        'valuable_content_sections',
        'community_element',
        'clear_next_steps'
      ],
      prompt_template: `Create an email newsletter about "{topic}".
Structure: 1) Personal subject line, 2) Warm greeting, 
3) Valuable content in digestible sections, 4) Community building element, 
5) Clear next steps or call-to-action.
Maintain {tone} tone and {word_count} words. Focus on providing value first.`,
      seo_optimized: false,
      includes_cta: true,
      target_word_count: { short: 200, medium: 400, long: 600, extended: 900 },
      best_practices: [
        'Personalize subject line and greeting',
        'Provide immediate value',
        'Use scannable format with sections',
        'Include community building elements',
        'End with single, clear call-to-action'
      ],
      example_formats: [
        'Weekly roundup format',
        'Educational content format',
        'Behind-the-scenes format',
        'Curated resources format'
      ]
    });

    // Product Review Preset
    this.presets.set('product_review', {
      content_type: 'product_review',
      default_tone: 'authoritative',
      default_length: 'long',
      structure_template: [
        'product_overview',
        'detailed_pros_cons',
        'performance_testing',
        'comparison_alternatives',
        'final_verdict_recommendation'
      ],
      prompt_template: `Write a comprehensive product review of "{topic}".
Structure: 1) Product overview and first impressions, 2) Detailed pros and cons, 
3) Performance testing and real-world usage, 4) Comparison with alternatives, 
5) Final verdict and recommendation.
Use {tone} tone, be objective and thorough, target {word_count} words.`,
      seo_optimized: true,
      includes_cta: true,
      target_word_count: { short: 400, medium: 800, long: 1200, extended: 1800 },
      best_practices: [
        'Start with clear product overview',
        'Balance pros and cons objectively',
        'Include real-world testing scenarios',
        'Compare with similar products',
        'Provide clear recommendation'
      ],
      example_formats: [
        'Traditional pros/cons format',
        'Category-based review format',
        'Comparison matrix format',
        'Use-case scenarios format'
      ]
    });

    // Landing Page Copy Preset
    this.presets.set('landing_page_copy', {
      content_type: 'landing_page_copy',
      default_tone: 'persuasive',
      default_length: 'medium',
      structure_template: [
        'compelling_headline',
        'problem_agitation',
        'solution_presentation',
        'benefits_features',
        'social_proof',
        'urgency_cta'
      ],
      prompt_template: `Create high-converting landing page copy for "{topic}".
Structure: 1) Compelling headline with value proposition, 2) Problem agitation, 
3) Solution presentation, 4) Benefits and key features, 5) Social proof and testimonials, 
6) Urgency-driven call-to-action.
Use {tone} tone, focus on conversion, target {word_count} words.`,
      seo_optimized: true,
      includes_cta: true,
      target_word_count: { short: 250, medium: 500, long: 750, extended: 1000 },
      best_practices: [
        'Lead with benefit-focused headline',
        'Agitate the problem before presenting solution',
        'Use bullet points for easy scanning',
        'Include testimonials and social proof',
        'Create urgency with limited-time offers'
      ],
      example_formats: [
        'AIDA (Attention, Interest, Desire, Action)',
        'PAS (Problem, Agitation, Solution)',
        'Before/After transformation',
        'Feature-benefit matrix'
      ]
    });

    // How-to Guide Preset
    this.presets.set('how_to_guide', {
      content_type: 'how_to_guide',
      default_tone: 'informative',
      default_length: 'long',
      structure_template: [
        'clear_title_outcome',
        'prerequisites_requirements',
        'step_by_step_instructions',
        'tips_troubleshooting',
        'conclusion_next_steps'
      ],
      prompt_template: `Create a comprehensive how-to guide for "{topic}".
Structure: 1) Clear title stating the outcome, 2) Prerequisites and requirements, 
3) Step-by-step instructions with details, 4) Pro tips and troubleshooting, 
5) Conclusion with next steps.
Use {tone} tone, be thorough and actionable, target {word_count} words.`,
      seo_optimized: true,
      includes_cta: false,
      target_word_count: { short: 400, medium: 800, long: 1400, extended: 2200 },
      best_practices: [
        'State clear outcome in title',
        'List all prerequisites upfront',
        'Number steps clearly',
        'Include screenshots or examples',
        'Add troubleshooting section'
      ],
      example_formats: [
        'Traditional step-by-step format',
        'Visual walkthrough format',
        'Video script format',
        'Checklist format'
      ]
    });

    // Listicle Preset
    this.presets.set('listicle', {
      content_type: 'listicle',
      default_tone: 'engaging',
      default_length: 'medium',
      structure_template: [
        'numbered_headline',
        'brief_introduction',
        'numbered_list_items',
        'conclusion_summary',
        'engagement_cta'
      ],
      prompt_template: `Create an engaging listicle about "{topic}".
Structure: 1) Numbered headline (5 Ways to..., 10 Best...), 2) Brief introduction, 
3) Numbered list items with explanations, 4) Summary conclusion, 
5) Engagement call-to-action.
Use {tone} tone, make it scannable, target {word_count} words.`,
      seo_optimized: true,
      includes_cta: true,
      target_word_count: { short: 300, medium: 600, long: 900, extended: 1200 },
      best_practices: [
        'Use odd numbers in headlines (5, 7, 9)',
        'Make each item substantial but scannable',
        'Include examples or case studies',
        'Use consistent formatting',
        'End with engagement question'
      ],
      example_formats: [
        'Best practices listicle',
        'Tools/resources listicle',
        'Tips and tricks listicle',
        'Mistakes to avoid listicle'
      ]
    });
  }

  getPreset(contentType: ContentType): ContentPreset | undefined {
    return this.presets.get(contentType);
  }

  getAllPresets(): ContentPreset[] {
    return Array.from(this.presets.values());
  }

  getContentTypes(): ContentType[] {
    return Array.from(this.presets.keys());
  }

  // Intelligent preset recommendation based on topic analysis
  recommendPreset(topic: string): ContentPreset {
    const topicLower = topic.toLowerCase();
    
    // Simple keyword-based recommendation logic
    if (topicLower.includes('how to') || topicLower.includes('step by step')) {
      return this.getPreset('how_to_guide')!;
    }
    
    if (topicLower.includes('best') || topicLower.includes('top') || /\d+\s+(ways|tips|methods)/.test(topicLower)) {
      return this.getPreset('listicle')!;
    }
    
    if (topicLower.includes('review') || topicLower.includes('vs') || topicLower.includes('comparison')) {
      return this.getPreset('product_review')!;
    }
    
    if (topicLower.includes('product') || topicLower.includes('buy') || topicLower.includes('price')) {
      return this.getPreset('product_description')!;
    }
    
    // Default to blog post for general topics
    return this.getPreset('blog_post')!;
  }
}

// Adaptive Prompt Builder
export class AdaptivePromptBuilder {
  private presetsEngine: IntelligentPresetsEngine;

  constructor() {
    this.presetsEngine = new IntelligentPresetsEngine();
  }

  buildPrompt(request: WizardRequest): string {
    const preset = request.content_type ? 
      this.presetsEngine.getPreset(request.content_type) : 
      this.presetsEngine.recommendPreset(request.topic);

    if (!preset) {
      throw new Error(`No preset found for content type: ${request.content_type}`);
    }

    let prompt = preset.prompt_template;
    
    // Replace template variables
    prompt = prompt.replace(/{topic}/g, request.topic);
    prompt = prompt.replace(/{tone}/g, request.tone || preset.default_tone);
    
    const length = request.length || preset.default_length;
    const wordCount = preset.target_word_count[length];
    prompt = prompt.replace(/{word_count}/g, wordCount.toString());

    // Add additional context based on request
    const additions: string[] = [];

    if (request.target_audience) {
      additions.push(`Target audience: ${request.target_audience}`);
    }

    if (request.keywords && request.keywords.length > 0) {
      additions.push(`SEO keywords to include naturally: ${request.keywords.join(', ')}`);
    }

    if (request.user_preferences?.brand_voice_guidelines) {
      additions.push(`Brand voice guidelines: ${request.user_preferences.brand_voice_guidelines}`);
    }

    if (preset.seo_optimized) {
      additions.push('Optimize for SEO with relevant keywords and meta-friendly structure');
    }

    if (additions.length > 0) {
      prompt += '\n\nAdditional requirements:\n' + additions.map(item => `- ${item}`).join('\n');
    }

    return prompt;
  }

  buildVariantPrompts(basePrompt: string, variantCount: number = 3): string[] {
    const variants: string[] = [];
    const variantModifiers = [
      'Write this with a more conversational and friendly tone',
      'Create a version that\'s more professional and authoritative', 
      'Make this more engaging and entertaining with storytelling elements',
      'Focus on being more persuasive and action-oriented',
      'Create a version that\'s more educational and informative'
    ];

    for (let i = 0; i < Math.min(variantCount, variantModifiers.length); i++) {
      variants.push(`${basePrompt}\n\nVariation request: ${variantModifiers[i]}`);
    }

    return variants;
  }
}

// Main 1-Click Wizard Engine
export class OneClickWizardEngine {
  private aiService: ComprehensiveAIService;
  private presetsEngine: IntelligentPresetsEngine;
  private promptBuilder: AdaptivePromptBuilder;

  constructor(bindings: Bindings) {
    this.aiService = new ComprehensiveAIService(bindings);
    this.presetsEngine = new IntelligentPresetsEngine();
    this.promptBuilder = new AdaptivePromptBuilder();
  }

  async generateContent(request: WizardRequest): Promise<WizardResponse> {
    const startTime = Date.now();
    
    // Build the main prompt
    const mainPrompt = this.promptBuilder.buildPrompt(request);
    
    // Determine the best AI model to use
    const model = this.selectBestModel(request);
    
    // Generate main content
    const textRequest: TextGenerationRequest = {
      prompt: mainPrompt,
      provider: model.provider,
      model: model.id,
      max_tokens: this.calculateMaxTokens(request.length || 'medium'),
      temperature: this.selectTemperature(request.tone || 'informative')
    };

    const mainResponse = await this.aiService.textGeneration.generateText(textRequest);
    
    // Generate variants if requested
    let variants: string[] = [];
    if (request.generate_variants && request.variant_count && request.variant_count > 0) {
      variants = await this.generateVariants(mainPrompt, request.variant_count, model);
    }

    // Analyze and enhance the content
    const analysis = this.analyzeContent(mainResponse.content, request);
    
    const processingTime = Date.now() - startTime;

    return {
      content: mainResponse.content,
      variants: variants.length > 0 ? variants : undefined,
      metadata: {
        content_type: request.content_type || this.presetsEngine.recommendPreset(request.topic).content_type,
        word_count: this.countWords(mainResponse.content),
        estimated_reading_time: this.calculateReadingTime(mainResponse.content),
        seo_score: analysis.seo_score,
        preset_used: request.content_type || 'auto_detected',
        model_used: `${model.provider}/${model.id}`,
        processing_time: processingTime
      },
      suggestions: analysis.suggestions
    };
  }

  private async generateVariants(basePrompt: string, count: number, model: any): Promise<string[]> {
    const variantPrompts = this.promptBuilder.buildVariantPrompts(basePrompt, count);
    const variants: string[] = [];

    for (const variantPrompt of variantPrompts) {
      try {
        const textRequest: TextGenerationRequest = {
          prompt: variantPrompt,
          provider: model.provider,
          model: model.id,
          max_tokens: this.calculateMaxTokens('medium'),
          temperature: 0.8 // Higher temperature for more variety
        };

        const response = await this.aiService.textGeneration.generateText(textRequest);
        variants.push(response.content);
      } catch (error) {
        console.error('Error generating variant:', error);
        // Continue with other variants even if one fails
      }
    }

    return variants;
  }

  private selectBestModel(request: WizardRequest) {
    // Use user preference if available
    if (request.user_preferences?.preferred_model) {
      // Parse preferred model (format: "provider/model")
      const [provider, modelId] = request.user_preferences.preferred_model.split('/');
      return { provider, id: modelId };
    }

    // Default model selection based on content type
    const contentType = request.content_type;
    
    switch (contentType) {
      case 'blog_post':
      case 'how_to_guide':
      case 'white_paper':
        return { provider: 'openai', id: 'gpt-4' }; // Best for long-form content
      
      case 'social_media_post':
      case 'ad_copy':
        return { provider: 'anthropic', id: 'claude-3-sonnet-20240229' }; // Great for creative copy
      
      case 'product_description':
      case 'landing_page_copy':
        return { provider: 'openai', id: 'gpt-4-turbo' }; // Good for persuasive content
      
      case 'email_newsletter':
      case 'listicle':
        return { provider: 'groq', id: 'llama3-70b-8192' }; // Fast and effective
      
      default:
        return { provider: 'openai', id: 'gpt-4' }; // Safe default
    }
  }

  private calculateMaxTokens(length: LengthType): number {
    switch (length) {
      case 'short': return 500;
      case 'medium': return 1200;
      case 'long': return 2000;
      case 'extended': return 3000;
      default: return 1200;
    }
  }

  private selectTemperature(tone: ToneType): number {
    switch (tone) {
      case 'professional':
      case 'authoritative':
      case 'informative':
        return 0.3; // More focused and consistent
      
      case 'casual':
      case 'friendly':
      case 'conversational':
        return 0.7; // Balanced creativity
      
      case 'entertaining':
      case 'inspirational':
        return 0.8; // More creative and varied
      
      case 'persuasive':
      case 'technical':
        return 0.5; // Moderate creativity with precision
      
      default:
        return 0.7; // Good default balance
    }
  }

  private analyzeContent(content: string, request: WizardRequest) {
    // Simple content analysis - could be enhanced with more sophisticated tools
    const wordCount = this.countWords(content);
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const avgWordsPerSentence = wordCount / sentences.length;

    // Basic SEO scoring
    let seoScore = 50; // Base score
    
    if (request.keywords && request.keywords.length > 0) {
      const keywordDensity = this.calculateKeywordDensity(content, request.keywords);
      seoScore += Math.min(keywordDensity * 10, 30); // Max 30 points for keywords
    }

    if (content.includes('##') || content.includes('###')) {
      seoScore += 10; // Bonus for headings
    }

    if (content.length > 300) {
      seoScore += 10; // Bonus for sufficient length
    }

    return {
      seo_score: Math.min(seoScore, 100),
      suggestions: {
        improvements: this.generateImprovements(content, avgWordsPerSentence),
        seo_keywords: request.keywords || [],
        cta_suggestions: this.generateCTASuggestions(request.content_type)
      }
    };
  }

  private calculateKeywordDensity(content: string, keywords: string[]): number {
    const contentLower = content.toLowerCase();
    const totalWords = this.countWords(content);
    let keywordMatches = 0;

    keywords.forEach(keyword => {
      const matches = (contentLower.match(new RegExp(keyword.toLowerCase(), 'g')) || []).length;
      keywordMatches += matches;
    });

    return keywordMatches / totalWords;
  }

  private generateImprovements(content: string, avgWordsPerSentence: number): string[] {
    const improvements: string[] = [];

    if (avgWordsPerSentence > 25) {
      improvements.push('Consider breaking down long sentences for better readability');
    }

    if (!content.includes('?')) {
      improvements.push('Add engaging questions to improve reader interaction');
    }

    if (content.length < 200) {
      improvements.push('Consider expanding the content for better depth and SEO');
    }

    if (!content.match(/\b(you|your)\b/gi)) {
      improvements.push('Use more second-person language to connect with readers');
    }

    return improvements;
  }

  private generateCTASuggestions(contentType?: ContentType): string[] {
    const ctaMap: Record<ContentType, string[]> = {
      blog_post: [
        'Share your thoughts in the comments below',
        'Subscribe to our newsletter for more insights',
        'Download our free guide to learn more'
      ],
      social_media_post: [
        'Double-tap if you agree!',
        'Save this post for later',
        'Share with someone who needs to see this'
      ],
      product_description: [
        'Order now and get free shipping',
        'Add to cart - limited stock available',
        'Buy now with 30-day money-back guarantee'
      ],
      email_newsletter: [
        'Reply and let us know your thoughts',
        'Forward this to a friend who might be interested',
        'Click here to read the full article'
      ],
      landing_page_copy: [
        'Get started with your free trial today',
        'Join thousands of satisfied customers',
        'Claim your limited-time discount now'
      ],
      product_review: [
        'Check current price and availability',
        'Read more customer reviews',
        'Compare with similar products'
      ],
      press_release: [
        'Contact us for media inquiries',
        'Download high-resolution images',
        'Schedule an interview with our spokesperson'
      ],
      ad_copy: [
        'Shop now - limited time offer',
        'Learn more about our solution',
        'Get your free consultation today'
      ],
      video_script: [
        'Subscribe for more videos like this',
        'Leave a comment with your questions',
        'Check the description for helpful links'
      ],
      podcast_outline: [
        'Subscribe to our podcast',
        'Leave a review on Apple Podcasts',
        'Follow us on social media'
      ],
      case_study: [
        'Contact us to discuss your project',
        'Download the detailed case study PDF',
        'Schedule a consultation call'
      ],
      white_paper: [
        'Download the executive summary',
        'Contact our experts for implementation',
        'Subscribe for future research updates'
      ],
      how_to_guide: [
        'Try this method and let us know how it works',
        'Share this guide with others who might benefit',
        'Check out our related tutorials'
      ],
      listicle: [
        'Which tip will you try first?',
        'Save this list for future reference',
        'Share your own tips in the comments'
      ],
      comparison_article: [
        'Use our comparison tool to decide',
        'Get personalized recommendations',
        'Contact us for expert advice'
      ]
    };

    return contentType ? ctaMap[contentType] || [] : [];
  }

  private countWords(text: string): number {
    return text.trim().split(/\s+/).filter(word => word.length > 0).length;
  }

  private calculateReadingTime(text: string): string {
    const wordCount = this.countWords(text);
    const wordsPerMinute = 200; // Average reading speed
    const minutes = Math.ceil(wordCount / wordsPerMinute);
    return `${minutes} min read`;
  }

  // Get available content types for UI
  getContentTypes(): ContentType[] {
    return this.presetsEngine.getContentTypes();
  }

  // Get preset information for UI
  getPresetInfo(contentType: ContentType) {
    return this.presetsEngine.getPreset(contentType);
  }

  // Get all presets for UI
  getAllPresets() {
    return this.presetsEngine.getAllPresets();
  }
}