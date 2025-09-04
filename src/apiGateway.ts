// API Gateway for Novwriter AI
// Provides authentication, authorization, rate limiting, and routing
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { jwt } from 'hono/jwt'
import { logger } from 'hono/logger'
import { HTTPException } from 'hono/http-exception'
import type { Context } from 'hono'
import type { Bindings, User, APIUsage } from './types'
import { AuthService, authMiddleware } from './auth'
import { AIModelService } from './services/aiModels'
import { ProjectService, ContentJobService, TemplateService, CMSIntegrationService, AnalyticsService } from './services/coreServices'
import { ComprehensiveAIService } from './services/comprehensiveAI'
import { OneClickWizardEngine } from './services/wizardEngine'

// Rate limiting configuration
const RATE_LIMITS = {
  // Requests per minute by subscription tier
  starter: { requests: 20, ai_calls: 5 },
  growth: { requests: 100, ai_calls: 25 }, 
  business: { requests: 500, ai_calls: 100 },
  enterprise: { requests: 2000, ai_calls: 500 }
};

// API Gateway Class
export class APIGateway {
  private app: Hono<{ Bindings: Bindings }>;
  private services: {
    auth: AuthService;
    aiModel: AIModelService;
    project: ProjectService;
    contentJob: ContentJobService;
    template: TemplateService;
    cmsIntegration: CMSIntegrationService;
    analytics: AnalyticsService;
    comprehensiveAI: ComprehensiveAIService;
    wizard: OneClickWizardEngine;
  };

  constructor() {
    this.app = new Hono<{ Bindings: Bindings }>();
    this.setupMiddleware();
    this.setupRoutes();
  }

  // Initialize services with bindings
  initServices(bindings: Bindings) {
    if (!this.services) {
      this.services = {
        auth: new AuthService(bindings.JWT_SECRET || 'dev_secret', bindings.DB),
        aiModel: new AIModelService(bindings),
        project: new ProjectService(bindings.DB),
        contentJob: new ContentJobService(bindings.DB),
        template: new TemplateService(bindings.DB),
        cmsIntegration: new CMSIntegrationService(bindings.DB),
        analytics: new AnalyticsService(bindings.DB),
        comprehensiveAI: new ComprehensiveAIService(bindings),
        wizard: new OneClickWizardEngine(bindings)
      };
    }
  }

  // Setup middleware
  private setupMiddleware() {
    // CORS for all API routes
    this.app.use('/*', cors({
      origin: '*',
      allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowHeaders: ['Content-Type', 'Authorization']
    }));

    // Request logging
    this.app.use('/*', logger());

    // Authentication middleware for protected routes
    this.app.use('/protected/*', async (c, next) => {
      const user = await authMiddleware(c);
      if (!user) {
        throw new HTTPException(401, { message: 'Authentication required' });
      }
      c.set('user', user);
      await next();
    });

    // Rate limiting middleware
    this.app.use('/protected/*', async (c, next) => {
      const user = c.get('user') as User;
      const isAllowed = await this.checkRateLimit(c, user);
      
      if (!isAllowed) {
        throw new HTTPException(429, { message: 'Rate limit exceeded' });
      }
      
      await next();
    });

    // API usage tracking middleware
    this.app.use('/protected/*', async (c, next) => {
      const startTime = Date.now();
      const user = c.get('user') as User;
      
      await next();
      
      // Track API usage
      await this.trackAPIUsage(c, user, Date.now() - startTime);
    });
  }

  // Setup API routes
  private setupRoutes() {
    // Health check
    this.app.get('/health', (c) => {
      return c.json({ 
        status: 'healthy', 
        timestamp: new Date().toISOString(),
        version: '1.0.0'
      });
    });

    // Authentication routes
    this.setupAuthRoutes();
    
    // AI Model routes
    this.setupAIRoutes();
    
    // Project management routes  
    this.setupProjectRoutes();
    
    // Content generation routes
    this.setupContentRoutes();
    
    // Template management routes
    this.setupTemplateRoutes();
    
    // CMS integration routes
    this.setupCMSRoutes();
    
    // Analytics routes
    this.setupAnalyticsRoutes();
    
    // Comprehensive AI routes (categorized API breakdown)
    this.setupComprehensiveAIRoutes();
    
    // 1-Click Wizard routes
    this.setupWizardRoutes();
  }

  // Authentication routes
  private setupAuthRoutes() {
    // Login (with demo user support)
    this.app.post('/auth/login', async (c) => {
      const { email, password } = await c.req.json();
      
      if (!email || !password) {
        throw new HTTPException(400, { message: 'Email and password required' });
      }

      try {
        // Handle demo login
        if (email === 'demo@novwriter.ai' && password === 'demo123') {
          if (!this.services?.auth) {
            throw new Error('Auth service not initialized');
          }
          
          const demoUser = {
            id: 1,
            email: 'demo@novwriter.ai',
            first_name: 'Demo',
            last_name: 'User',
            role: 'admin',
            subscription_tier: 'enterprise',
            created_at: new Date().toISOString(),
            is_active: true,
            email_verified: true,
            company_name: 'Novwriter AI',
            job_title: 'Content Manager'
          } as User;
          
          const token = await this.services.auth.generateToken(demoUser);
          return c.json({ 
            success: true, 
            token: token,
            user: {
              email: demoUser.email,
              name: `${demoUser.first_name} ${demoUser.last_name}`,
              role: demoUser.role,
              subscription_tier: demoUser.subscription_tier
            }
          });
        }
        
        // Handle regular user login
        if (!this.services?.auth) {
          throw new Error('Auth service not initialized');
        }
        const result = await this.services.auth.login(email, password);
        return c.json(result);
      } catch (error) {
        throw new HTTPException(401, { message: 'Invalid credentials' });
      }
    });

    // Register
    this.app.post('/auth/register', async (c) => {
      const userData = await c.req.json();
      
      try {
        const result = await this.services.auth.register(userData);
        return c.json(result);
      } catch (error) {
        throw new HTTPException(400, { message: error.message });
      }
    });

    // Refresh token
    this.app.post('/auth/refresh', async (c) => {
      const { refresh_token } = await c.req.json();
      
      try {
        const result = await this.services.auth.refreshToken(refresh_token);
        return c.json(result);
      } catch (error) {
        throw new HTTPException(401, { message: 'Invalid refresh token' });
      }
    });

    // Get current user
    this.app.get('/protected/auth/me', async (c) => {
      const user = c.get('user') as User;
      return c.json({ user });
    });
  }

  // AI Model routes
  private setupAIRoutes() {
    // Get available models
    this.app.get('/protected/ai/models', async (c) => {
      const models = this.services.aiModel.getAvailableModels();
      return c.json({ models });
    });

    // Generate content
    this.app.post('/protected/ai/generate', async (c) => {
      const user = c.get('user') as User;
      const request = await c.req.json();

      try {
        const result = await this.services.aiModel.generateContent(request);
        
        // Track AI usage
        await this.trackAIUsage(c, user, request.model, result.tokens_used, result.cost);
        
        return c.json(result);
      } catch (error) {
        throw new HTTPException(400, { message: error.message });
      }
    });

    // Estimate cost
    this.app.post('/protected/ai/estimate-cost', async (c) => {
      const { prompt, model } = await c.req.json();
      
      try {
        const estimate = await this.services.aiModel.estimateCost(prompt, model);
        return c.json(estimate);
      } catch (error) {
        throw new HTTPException(400, { message: error.message });
      }
    });

    // Batch generate
    this.app.post('/protected/ai/batch-generate', async (c) => {
      const user = c.get('user') as User;
      const { requests } = await c.req.json();

      // Check batch limits
      const tierLimits = RATE_LIMITS[user.subscription_tier];
      if (requests.length > tierLimits.ai_calls) {
        throw new HTTPException(400, { 
          message: `Batch size exceeds limit of ${tierLimits.ai_calls} for ${user.subscription_tier} tier` 
        });
      }

      try {
        const results = await this.services.aiModel.batchGenerate(requests);
        return c.json({ results });
      } catch (error) {
        throw new HTTPException(400, { message: error.message });
      }
    });
  }

  // Project management routes
  private setupProjectRoutes() {
    // Get user projects
    this.app.get('/protected/projects', async (c) => {
      const user = c.get('user') as User;
      const projects = await this.services.project.getUserProjects(user.id);
      return c.json({ projects });
    });

    // Create project
    this.app.post('/protected/projects', async (c) => {
      const user = c.get('user') as User;
      const projectData = await c.req.json();
      
      const project = await this.services.project.createProject(user.id, projectData);
      
      if (!project) {
        throw new HTTPException(400, { message: 'Failed to create project' });
      }
      
      return c.json({ project });
    });

    // Update project
    this.app.put('/protected/projects/:id', async (c) => {
      const user = c.get('user') as User;
      const projectId = parseInt(c.req.param('id'));
      const updates = await c.req.json();
      
      const success = await this.services.project.updateProject(projectId, user.id, updates);
      
      if (!success) {
        throw new HTTPException(400, { message: 'Failed to update project' });
      }
      
      return c.json({ success: true });
    });

    // Delete project
    this.app.delete('/protected/projects/:id', async (c) => {
      const user = c.get('user') as User;
      const projectId = parseInt(c.req.param('id'));
      
      const success = await this.services.project.deleteProject(projectId, user.id);
      
      if (!success) {
        throw new HTTPException(400, { message: 'Failed to delete project' });
      }
      
      return c.json({ success: true });
    });
  }

  // Content generation routes
  private setupContentRoutes() {
    // Get content jobs
    this.app.get('/protected/content/jobs', async (c) => {
      const user = c.get('user') as User;
      const jobs = await this.services.contentJob.getUserJobs(user.id);
      return c.json({ jobs });
    });

    // Create content job
    this.app.post('/protected/content/jobs', async (c) => {
      const user = c.get('user') as User;
      const jobData = await c.req.json();
      
      const job = await this.services.contentJob.createJob(user.id, jobData);
      
      if (!job) {
        throw new HTTPException(400, { message: 'Failed to create content job' });
      }
      
      return c.json({ job });
    });

    // Get job status
    this.app.get('/protected/content/jobs/:id', async (c) => {
      const user = c.get('user') as User;
      const jobId = parseInt(c.req.param('id'));
      
      const job = await this.services.contentJob.getJobDetails(jobId, user.id);
      
      if (!job) {
        throw new HTTPException(404, { message: 'Content job not found' });
      }
      
      return c.json({ job });
    });

    // Cancel job
    this.app.post('/protected/content/jobs/:id/cancel', async (c) => {
      const user = c.get('user') as User;
      const jobId = parseInt(c.req.param('id'));
      
      const success = await this.services.contentJob.cancelJob(jobId, user.id);
      
      if (!success) {
        throw new HTTPException(400, { message: 'Failed to cancel job' });
      }
      
      return c.json({ success: true });
    });
  }

  // Template management routes
  private setupTemplateRoutes() {
    // Get templates
    this.app.get('/protected/templates', async (c) => {
      const user = c.get('user') as User;
      const templates = await this.services.template.getUserTemplates(user.id);
      return c.json({ templates });
    });

    // Create template
    this.app.post('/protected/templates', async (c) => {
      const user = c.get('user') as User;
      const templateData = await c.req.json();
      
      const template = await this.services.template.createTemplate(user.id, templateData);
      
      if (!template) {
        throw new HTTPException(400, { message: 'Failed to create template' });
      }
      
      return c.json({ template });
    });
  }

  // CMS integration routes
  private setupCMSRoutes() {
    // Get CMS connections
    this.app.get('/protected/cms/connections', async (c) => {
      const user = c.get('user') as User;
      const connections = await this.services.cmsIntegration.getUserConnections(user.id);
      return c.json({ connections });
    });

    // Create CMS connection
    this.app.post('/protected/cms/connections', async (c) => {
      const user = c.get('user') as User;
      const connectionData = await c.req.json();
      
      const connection = await this.services.cmsIntegration.createConnection(user.id, connectionData);
      
      if (!connection) {
        throw new HTTPException(400, { message: 'Failed to create CMS connection' });
      }
      
      return c.json({ connection });
    });

    // Test CMS connection
    this.app.post('/protected/cms/connections/:id/test', async (c) => {
      const user = c.get('user') as User;
      const connectionId = parseInt(c.req.param('id'));
      
      const isValid = await this.services.cmsIntegration.testConnection(connectionId, user.id);
      
      return c.json({ valid: isValid });
    });
  }

  // Analytics routes
  private setupAnalyticsRoutes() {
    // Get dashboard stats
    this.app.get('/protected/analytics/dashboard', async (c) => {
      const user = c.get('user') as User;
      const stats = await this.services.analytics.getDashboardStats(user.id);
      return c.json(stats);
    });

    // Get usage analytics
    this.app.get('/protected/analytics/usage', async (c) => {
      const user = c.get('user') as User;
      const days = parseInt(c.req.query('days') || '30');
      
      const usage = await this.services.analytics.getUsageAnalytics(user.id, days);
      return c.json(usage);
    });
  }

  // Comprehensive AI routes (categorized API breakdown)
  private setupComprehensiveAIRoutes() {
    // Get available models by category
    this.app.get('/protected/ai/models/categories', async (c) => {
      const category = c.req.query('category') as 'text_generation' | 'image_generation' | 'publishing' | undefined;
      const models = this.services.comprehensiveAI.getAvailableModels(category);
      return c.json({ models, category: category || 'all' });
    });

    // ===================
    // TEXT GENERATION API
    // ===================
    
    // Generate text content
    this.app.post('/protected/text/generate', async (c) => {
      const user = c.get('user') as User;
      const request = await c.req.json();

      try {
        const result = await this.services.comprehensiveAI.textGeneration.generateText(request);
        
        // Track AI usage
        await this.trackAIUsage(c, user, request.provider + '/' + request.model, result.tokens_used || 0, result.cost || 0);
        
        return c.json(result);
      } catch (error) {
        throw new HTTPException(400, { message: error.message });
      }
    });

    // Get text generation models
    this.app.get('/protected/text/models', async (c) => {
      const provider = c.req.query('provider');
      const models = this.services.comprehensiveAI.textGeneration.getAvailableModels(provider);
      return c.json({ models, provider: provider || 'all' });
    });

    // Estimate text generation cost
    this.app.post('/protected/text/estimate-cost', async (c) => {
      const { prompt, provider, model } = await c.req.json();
      
      try {
        const estimate = this.services.comprehensiveAI.textGeneration.estimateCost(prompt, provider, model);
        return c.json(estimate);
      } catch (error) {
        throw new HTTPException(400, { message: error.message });
      }
    });

    // ===================
    // IMAGE GENERATION API
    // ===================
    
    // Generate images
    this.app.post('/protected/images/generate', async (c) => {
      const user = c.get('user') as User;
      const request = await c.req.json();

      try {
        const result = await this.services.comprehensiveAI.imageGeneration.generateImage(request);
        
        // Track AI usage
        await this.trackAIUsage(c, user, request.provider + '/generate', 0, result.cost || 0);
        
        return c.json(result);
      } catch (error) {
        throw new HTTPException(400, { message: error.message });
      }
    });

    // Search stock images
    this.app.post('/protected/images/search', async (c) => {
      const user = c.get('user') as User;
      const request = await c.req.json();

      try {
        const result = await this.services.comprehensiveAI.imageGeneration.searchStockImages(request);
        
        // Track API usage (no cost for search)
        await this.trackAIUsage(c, user, 'pexels/search', 0, 0);
        
        return c.json(result);
      } catch (error) {
        throw new HTTPException(400, { message: error.message });
      }
    });

    // Get image generation models
    this.app.get('/protected/images/models', async (c) => {
      const provider = c.req.query('provider');
      const models = this.services.comprehensiveAI.imageGeneration.getAvailableModels(provider);
      return c.json({ models, provider: provider || 'all' });
    });

    // Estimate image generation cost
    this.app.post('/protected/images/estimate-cost', async (c) => {
      const { provider, model, size, quantity } = await c.req.json();
      
      try {
        const estimate = this.services.comprehensiveAI.imageGeneration.estimateCost(provider, model, size, quantity);
        return c.json(estimate);
      } catch (error) {
        throw new HTTPException(400, { message: error.message });
      }
    });

    // ===================
    // PUBLISHING API
    // ===================
    
    // Publish to WordPress
    this.app.post('/protected/publishing/wordpress', async (c) => {
      const user = c.get('user') as User;
      const request = await c.req.json();

      try {
        const result = await this.services.comprehensiveAI.publishing.publishToWordPress(request);
        
        // Track publishing usage
        await this.trackAIUsage(c, user, 'wordpress/publish', 0, 0);
        
        return c.json(result);
      } catch (error) {
        throw new HTTPException(400, { message: error.message });
      }
    });

    // Get WordPress site info
    this.app.get('/protected/publishing/wordpress/info', async (c) => {
      try {
        const info = await this.services.comprehensiveAI.publishing.getWordPressSiteInfo();
        return c.json(info);
      } catch (error) {
        throw new HTTPException(400, { message: error.message });
      }
    });

    // Get WordPress categories
    this.app.get('/protected/publishing/wordpress/categories', async (c) => {
      try {
        const categories = await this.services.comprehensiveAI.publishing.getWordPressCategories();
        return c.json({ categories });
      } catch (error) {
        throw new HTTPException(400, { message: error.message });
      }
    });

    // Get WordPress tags
    this.app.get('/protected/publishing/wordpress/tags', async (c) => {
      try {
        const tags = await this.services.comprehensiveAI.publishing.getWordPressTags();
        return c.json({ tags });
      } catch (error) {
        throw new HTTPException(400, { message: error.message });
      }
    });

    // Update WordPress post
    this.app.put('/protected/publishing/wordpress/:postId', async (c) => {
      const user = c.get('user') as User;
      const postId = parseInt(c.req.param('postId'));
      const updates = await c.req.json();

      try {
        const result = await this.services.comprehensiveAI.publishing.updateWordPressPost(postId, updates);
        
        // Track publishing usage
        await this.trackAIUsage(c, user, 'wordpress/update', 0, 0);
        
        return c.json(result);
      } catch (error) {
        throw new HTTPException(400, { message: error.message });
      }
    });

    // Delete WordPress post
    this.app.delete('/protected/publishing/wordpress/:postId', async (c) => {
      const user = c.get('user') as User;
      const postId = parseInt(c.req.param('postId'));

      try {
        const result = await this.services.comprehensiveAI.publishing.deleteWordPressPost(postId);
        
        // Track publishing usage
        await this.trackAIUsage(c, user, 'wordpress/delete', 0, 0);
        
        return c.json(result);
      } catch (error) {
        throw new HTTPException(400, { message: error.message });
      }
    });

    // ===================
    // BATCH OPERATIONS
    // ===================
    
    // Batch text generation
    this.app.post('/protected/batch/text-generate', async (c) => {
      const user = c.get('user') as User;
      const { requests } = await c.req.json();

      // Check batch limits
      const tierLimits = RATE_LIMITS[user.subscription_tier];
      if (requests.length > tierLimits.ai_calls) {
        throw new HTTPException(400, { 
          message: `Batch size exceeds limit of ${tierLimits.ai_calls} for ${user.subscription_tier} tier` 
        });
      }

      try {
        const results = await Promise.all(
          requests.map(async (request: any) => {
            try {
              return await this.services.comprehensiveAI.textGeneration.generateText(request);
            } catch (error) {
              return { error: error.message, request };
            }
          })
        );

        // Track batch usage
        const totalTokens = results.reduce((sum, result) => sum + (result.tokens_used || 0), 0);
        const totalCost = results.reduce((sum, result) => sum + (result.cost || 0), 0);
        await this.trackAIUsage(c, user, 'batch/text-generation', totalTokens, totalCost);

        return c.json({ results, batch_size: requests.length });
      } catch (error) {
        throw new HTTPException(400, { message: error.message });
      }
    });

    // Batch image generation
    this.app.post('/protected/batch/image-generate', async (c) => {
      const user = c.get('user') as User;
      const { requests } = await c.req.json();

      // Check batch limits
      const tierLimits = RATE_LIMITS[user.subscription_tier];
      if (requests.length > tierLimits.ai_calls) {
        throw new HTTPException(400, { 
          message: `Batch size exceeds limit of ${tierLimits.ai_calls} for ${user.subscription_tier} tier` 
        });
      }

      try {
        const results = await Promise.all(
          requests.map(async (request: any) => {
            try {
              return await this.services.comprehensiveAI.imageGeneration.generateImage(request);
            } catch (error) {
              return { error: error.message, request };
            }
          })
        );

        // Track batch usage
        const totalCost = results.reduce((sum, result) => sum + (result.cost || 0), 0);
        await this.trackAIUsage(c, user, 'batch/image-generation', 0, totalCost);

        return c.json({ results, batch_size: requests.length });
      } catch (error) {
        throw new HTTPException(400, { message: error.message });
      }
    });
  }

  // ===================
  // 1-CLICK WIZARD API
  // ===================
  
  private setupWizardRoutes() {
    // Generate content with 1-Click Wizard
    this.app.post('/protected/wizard/generate', async (c) => {
      const user = c.get('user') as User;
      const request = await c.req.json();

      try {
        const result = await this.services.wizard.generateContent(request);
        
        // Track wizard usage
        await this.trackAIUsage(c, user, 'wizard/generate', result.metadata.word_count, 0);
        
        return c.json(result);
      } catch (error) {
        throw new HTTPException(400, { message: error.message });
      }
    });

    // Get available content type presets
    this.app.get('/protected/wizard/presets', async (c) => {
      try {
        const presets = this.services.wizard.getAllPresets();
        return c.json({ presets });
      } catch (error) {
        throw new HTTPException(400, { message: error.message });
      }
    });

    // Get preset information for a specific content type
    this.app.get('/protected/wizard/presets/:type', async (c) => {
      const contentType = c.req.param('type') as any;
      
      try {
        const preset = this.services.wizard.getPresetInfo(contentType);
        if (!preset) {
          throw new HTTPException(404, { message: 'Preset not found' });
        }
        return c.json({ preset });
      } catch (error) {
        throw new HTTPException(400, { message: error.message });
      }
    });

    // Get available content types
    this.app.get('/protected/wizard/content-types', async (c) => {
      try {
        const contentTypes = this.services.wizard.getContentTypes();
        return c.json({ content_types: contentTypes });
      } catch (error) {
        throw new HTTPException(400, { message: error.message });
      }
    });

    // Save generated content
    this.app.post('/protected/wizard/save', async (c) => {
      const user = c.get('user') as User;
      const { content, metadata } = await c.req.json();

      try {
        // Save to database using ContentJobService
        const contentJob = await this.services.contentJob.createJob(user.id, {
          type: 'wizard_generation',
          status: 'completed',
          configuration: {
            content_type: metadata.content_type,
            topic: metadata.topic,
            variant_index: metadata.variant_index
          },
          output: {
            content: content,
            metadata: metadata
          }
        });

        return c.json({ 
          success: true, 
          job_id: contentJob?.id,
          message: 'Content saved successfully' 
        });
      } catch (error) {
        throw new HTTPException(400, { message: error.message });
      }
    });

    // Get wizard generation history
    this.app.get('/protected/wizard/history', async (c) => {
      const user = c.get('user') as User;
      const limit = parseInt(c.req.query('limit') || '20');
      const offset = parseInt(c.req.query('offset') || '0');

      try {
        // Get wizard jobs from database
        const jobs = await this.services.contentJob.getUserJobs(user.id, {
          type: 'wizard_generation',
          limit,
          offset
        });

        return c.json({ 
          jobs: jobs || [],
          limit,
          offset
        });
      } catch (error) {
        throw new HTTPException(400, { message: error.message });
      }
    });

    // Delete wizard content
    this.app.delete('/protected/wizard/content/:id', async (c) => {
      const user = c.get('user') as User;
      const contentId = parseInt(c.req.param('id'));

      try {
        const success = await this.services.contentJob.cancelJob(contentId, user.id);
        
        if (!success) {
          throw new HTTPException(400, { message: 'Failed to delete content' });
        }

        return c.json({ success: true, message: 'Content deleted successfully' });
      } catch (error) {
        throw new HTTPException(400, { message: error.message });
      }
    });
  }

  // Rate limiting check
  private async checkRateLimit(c: Context, user: User): Promise<boolean> {
    const now = Math.floor(Date.now() / 1000);
    const windowStart = now - 60; // 1 minute window
    
    const key = `rate_limit:${user.id}:${windowStart}`;
    
    try {
      // Get current count from KV store
      const currentCount = parseInt(await c.env.KV?.get(key) || '0');
      const tierLimits = RATE_LIMITS[user.subscription_tier];
      
      if (currentCount >= tierLimits.requests) {
        return false;
      }
      
      // Increment counter
      await c.env.KV?.put(key, (currentCount + 1).toString(), { expirationTtl: 60 });
      
      return true;
    } catch (error) {
      // If KV is not available, allow the request
      console.warn('Rate limiting unavailable:', error);
      return true;
    }
  }

  // Track API usage
  private async trackAPIUsage(c: Context, user: User, responseTime: number) {
    try {
      const usage: Omit<APIUsage, 'id' | 'created_at'> = {
        user_id: user.id,
        endpoint: c.req.path,
        method: c.req.method,
        response_time_ms: responseTime,
        status_code: c.res.status,
        user_agent: c.req.header('user-agent') || null,
        ip_address: c.req.header('cf-connecting-ip') || c.req.header('x-forwarded-for') || null,
        ai_model: null,
        tokens_used: null,
        cost_usd: null
      };
      
      await c.env.DB
        .prepare(`
          INSERT INTO api_usage (
            user_id, endpoint, method, response_time_ms, status_code,
            user_agent, ip_address, ai_model, tokens_used, cost_usd
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `)
        .bind(
          usage.user_id,
          usage.endpoint,
          usage.method,
          usage.response_time_ms,
          usage.status_code,
          usage.user_agent,
          usage.ip_address,
          usage.ai_model,
          usage.tokens_used,
          usage.cost_usd
        )
        .run();
    } catch (error) {
      console.error('Failed to track API usage:', error);
    }
  }

  // Track AI usage specifically
  private async trackAIUsage(c: Context, user: User, model: string, tokens: number, cost: number) {
    try {
      await c.env.DB
        .prepare(`
          UPDATE api_usage 
          SET ai_model = ?, tokens_used = ?, cost_usd = ?
          WHERE user_id = ? AND endpoint = ? AND created_at > datetime('now', '-1 minute')
          ORDER BY created_at DESC
          LIMIT 1
        `)
        .bind(model, tokens, cost, user.id, c.req.path)
        .run();
    } catch (error) {
      console.error('Failed to track AI usage:', error);
    }
  }

  // Get the configured app
  getApp() {
    return this.app;
  }
}

// Export configured API Gateway
export const createAPIGateway = () => new APIGateway();