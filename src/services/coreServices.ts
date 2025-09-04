// Core Services Layer for Novwriter AI
import type { Bindings, User, Project, ContentJob, ContentTemplate, CMSConnection } from '../types';

// Project Management Service
export class ProjectService {
  private db: D1Database;

  constructor(db: D1Database) {
    this.db = db;
  }

  // Get user projects
  async getUserProjects(userId: number): Promise<Project[]> {
    const result = await this.db
      .prepare('SELECT * FROM projects WHERE user_id = ? ORDER BY updated_at DESC')
      .bind(userId)
      .all();

    return result.results as Project[];
  }

  // Create new project
  async createProject(userId: number, projectData: {
    name: string;
    description?: string;
    type: string;
    settings?: Record<string, any>;
  }): Promise<Project | null> {
    try {
      const result = await this.db
        .prepare(`
          INSERT INTO projects (user_id, name, description, type, settings)
          VALUES (?, ?, ?, ?, ?)
          RETURNING *
        `)
        .bind(
          userId,
          projectData.name,
          projectData.description || null,
          projectData.type,
          JSON.stringify(projectData.settings || {})
        )
        .first();

      return result as Project;
    } catch (error) {
      console.error('Failed to create project:', error);
      return null;
    }
  }

  // Update project
  async updateProject(projectId: number, userId: number, updates: Partial<Project>): Promise<boolean> {
    try {
      const setClause = [];
      const values = [];
      
      if (updates.name) {
        setClause.push('name = ?');
        values.push(updates.name);
      }
      if (updates.description !== undefined) {
        setClause.push('description = ?');
        values.push(updates.description);
      }
      if (updates.status) {
        setClause.push('status = ?');
        values.push(updates.status);
      }
      if (updates.settings) {
        setClause.push('settings = ?');
        values.push(JSON.stringify(updates.settings));
      }
      
      if (setClause.length === 0) return false;
      
      setClause.push('updated_at = CURRENT_TIMESTAMP');
      values.push(projectId, userId);

      await this.db
        .prepare(`UPDATE projects SET ${setClause.join(', ')} WHERE id = ? AND user_id = ?`)
        .bind(...values)
        .run();

      return true;
    } catch (error) {
      console.error('Failed to update project:', error);
      return false;
    }
  }

  // Delete project
  async deleteProject(projectId: number, userId: number): Promise<boolean> {
    try {
      await this.db
        .prepare('DELETE FROM projects WHERE id = ? AND user_id = ?')
        .bind(projectId, userId)
        .run();

      return true;
    } catch (error) {
      console.error('Failed to delete project:', error);
      return false;
    }
  }

  // Get project statistics
  async getProjectStats(projectId: number, userId: number): Promise<{
    total_jobs: number;
    completed_jobs: number;
    pending_jobs: number;
    total_tokens: number;
    total_cost: number;
  }> {
    const stats = await this.db
      .prepare(`
        SELECT 
          COUNT(*) as total_jobs,
          SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_jobs,
          SUM(CASE WHEN status IN ('pending', 'processing') THEN 1 ELSE 0 END) as pending_jobs,
          SUM(COALESCE(cost_tokens, 0)) as total_tokens
        FROM content_jobs 
        WHERE project_id = ? AND user_id = ?
      `)
      .bind(projectId, userId)
      .first();

    const totalCost = (stats?.total_tokens || 0) * 0.00001; // Average cost estimation

    return {
      total_jobs: stats?.total_jobs || 0,
      completed_jobs: stats?.completed_jobs || 0,
      pending_jobs: stats?.pending_jobs || 0,
      total_tokens: stats?.total_tokens || 0,
      total_cost: totalCost
    };
  }
}

// Content Job Management Service
export class ContentJobService {
  private db: D1Database;

  constructor(db: D1Database) {
    this.db = db;
  }

  // Create content generation job
  async createJob(jobData: {
    project_id: number;
    user_id: number;
    title: string;
    prompt: string;
    ai_model: string;
    content_type: string;
    target_word_count?: number;
    priority?: number;
  }): Promise<ContentJob | null> {
    try {
      const result = await this.db
        .prepare(`
          INSERT INTO content_jobs (
            project_id, user_id, title, prompt, ai_model, 
            content_type, target_word_count, priority, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')
          RETURNING *
        `)
        .bind(
          jobData.project_id,
          jobData.user_id,
          jobData.title,
          jobData.prompt,
          jobData.ai_model,
          jobData.content_type,
          jobData.target_word_count || null,
          jobData.priority || 0
        )
        .first();

      return result as ContentJob;
    } catch (error) {
      console.error('Failed to create content job:', error);
      return null;
    }
  }

  // Get user content jobs
  async getUserJobs(userId: number, limit: number = 50, offset: number = 0): Promise<ContentJob[]> {
    const result = await this.db
      .prepare(`
        SELECT cj.*, p.name as project_name 
        FROM content_jobs cj
        LEFT JOIN projects p ON cj.project_id = p.id
        WHERE cj.user_id = ? 
        ORDER BY cj.created_at DESC 
        LIMIT ? OFFSET ?
      `)
      .bind(userId, limit, offset)
      .all();

    return result.results as ContentJob[];
  }

  // Get jobs by status
  async getJobsByStatus(status: string, limit: number = 100): Promise<ContentJob[]> {
    const result = await this.db
      .prepare('SELECT * FROM content_jobs WHERE status = ? ORDER BY priority DESC, created_at ASC LIMIT ?')
      .bind(status, limit)
      .all();

    return result.results as ContentJob[];
  }

  // Update job status
  async updateJobStatus(jobId: number, status: string, updates: {
    generated_content?: string;
    error_message?: string;
    processing_time?: number;
    cost_tokens?: number;
  } = {}): Promise<boolean> {
    try {
      const setClause = ['status = ?'];
      const values = [status];

      if (updates.generated_content) {
        setClause.push('generated_content = ?');
        values.push(updates.generated_content);
      }
      if (updates.error_message) {
        setClause.push('error_message = ?');
        values.push(updates.error_message);
      }
      if (updates.processing_time) {
        setClause.push('processing_time = ?');
        values.push(updates.processing_time);
      }
      if (updates.cost_tokens) {
        setClause.push('cost_tokens = ?');
        values.push(updates.cost_tokens);
      }

      if (status === 'completed') {
        setClause.push('completed_at = CURRENT_TIMESTAMP');
      }

      values.push(jobId);

      await this.db
        .prepare(`UPDATE content_jobs SET ${setClause.join(', ')} WHERE id = ?`)
        .bind(...values)
        .run();

      return true;
    } catch (error) {
      console.error('Failed to update job status:', error);
      return false;
    }
  }

  // Get job queue statistics
  async getQueueStats(): Promise<{
    pending: number;
    processing: number;
    completed_today: number;
    failed_today: number;
  }> {
    const today = new Date().toISOString().split('T')[0];

    const stats = await this.db
      .prepare(`
        SELECT 
          SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
          SUM(CASE WHEN status = 'processing' THEN 1 ELSE 0 END) as processing,
          SUM(CASE WHEN status = 'completed' AND DATE(completed_at) = ? THEN 1 ELSE 0 END) as completed_today,
          SUM(CASE WHEN status = 'failed' AND DATE(created_at) = ? THEN 1 ELSE 0 END) as failed_today
        FROM content_jobs
      `)
      .bind(today, today)
      .first();

    return {
      pending: stats?.pending || 0,
      processing: stats?.processing || 0,
      completed_today: stats?.completed_today || 0,
      failed_today: stats?.failed_today || 0
    };
  }
}

// Template Management Service
export class TemplateService {
  private db: D1Database;

  constructor(db: D1Database) {
    this.db = db;
  }

  // Get public templates
  async getPublicTemplates(category?: string, limit: number = 20): Promise<ContentTemplate[]> {
    let query = 'SELECT * FROM content_templates WHERE is_public = true';
    const params = [];

    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }

    query += ' ORDER BY usage_count DESC, created_at DESC LIMIT ?';
    params.push(limit);

    const result = await this.db
      .prepare(query)
      .bind(...params)
      .all();

    return result.results as ContentTemplate[];
  }

  // Get user templates
  async getUserTemplates(userId: number): Promise<ContentTemplate[]> {
    const result = await this.db
      .prepare('SELECT * FROM content_templates WHERE user_id = ? ORDER BY created_at DESC')
      .bind(userId)
      .all();

    return result.results as ContentTemplate[];
  }

  // Create template
  async createTemplate(templateData: {
    user_id?: number;
    name: string;
    description?: string;
    template_type: string;
    prompt_template: string;
    is_public?: boolean;
    category?: string;
    tags?: string[];
  }): Promise<ContentTemplate | null> {
    try {
      const result = await this.db
        .prepare(`
          INSERT INTO content_templates (
            user_id, name, description, template_type, prompt_template,
            is_public, category, tags
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          RETURNING *
        `)
        .bind(
          templateData.user_id || null,
          templateData.name,
          templateData.description || null,
          templateData.template_type,
          templateData.prompt_template,
          templateData.is_public || false,
          templateData.category || null,
          JSON.stringify(templateData.tags || [])
        )
        .first();

      return result as ContentTemplate;
    } catch (error) {
      console.error('Failed to create template:', error);
      return null;
    }
  }

  // Update template usage
  async updateTemplateUsage(templateId: number): Promise<void> {
    await this.db
      .prepare('UPDATE content_templates SET usage_count = usage_count + 1 WHERE id = ?')
      .bind(templateId)
      .run();
  }

  // Search templates
  async searchTemplates(query: string, limit: number = 10): Promise<ContentTemplate[]> {
    const result = await this.db
      .prepare(`
        SELECT * FROM content_templates 
        WHERE is_public = true 
          AND (name LIKE ? OR description LIKE ? OR category LIKE ?)
        ORDER BY usage_count DESC
        LIMIT ?
      `)
      .bind(`%${query}%`, `%${query}%`, `%${query}%`, limit)
      .all();

    return result.results as ContentTemplate[];
  }
}

// CMS Integration Service
export class CMSIntegrationService {
  private db: D1Database;

  constructor(db: D1Database) {
    this.db = db;
  }

  // Get user CMS connections
  async getUserConnections(userId: number): Promise<CMSConnection[]> {
    const result = await this.db
      .prepare('SELECT id, user_id, platform, connection_name, api_endpoint, status, last_sync, created_at, updated_at FROM cms_connections WHERE user_id = ?')
      .bind(userId)
      .all();

    return result.results as CMSConnection[];
  }

  // Create CMS connection
  async createConnection(connectionData: {
    user_id: number;
    platform: string;
    connection_name: string;
    api_endpoint: string;
    api_key: string;
    additional_config?: Record<string, any>;
  }): Promise<CMSConnection | null> {
    try {
      // Encrypt API key (simple base64 encoding for demo - use proper encryption in production)
      const encryptedKey = btoa(connectionData.api_key);

      const result = await this.db
        .prepare(`
          INSERT INTO cms_connections (
            user_id, platform, connection_name, api_endpoint, 
            api_key_encrypted, additional_config, status
          ) VALUES (?, ?, ?, ?, ?, ?, 'active')
          RETURNING id, user_id, platform, connection_name, api_endpoint, status, last_sync, created_at, updated_at
        `)
        .bind(
          connectionData.user_id,
          connectionData.platform,
          connectionData.connection_name,
          connectionData.api_endpoint,
          encryptedKey,
          JSON.stringify(connectionData.additional_config || {})
        )
        .first();

      return result as CMSConnection;
    } catch (error) {
      console.error('Failed to create CMS connection:', error);
      return null;
    }
  }

  // Test CMS connection
  async testConnection(connectionId: number, userId: number): Promise<{
    success: boolean;
    message: string;
    response_time?: number;
  }> {
    try {
      // Get connection details
      const connection = await this.db
        .prepare('SELECT * FROM cms_connections WHERE id = ? AND user_id = ?')
        .bind(connectionId, userId)
        .first() as any;

      if (!connection) {
        return { success: false, message: 'Connection not found' };
      }

      // Decrypt API key
      const apiKey = atob(connection.api_key_encrypted);
      const startTime = Date.now();

      // Test connection based on platform
      let testResult: boolean;
      switch (connection.platform) {
        case 'wordpress':
          testResult = await this.testWordPressConnection(connection.api_endpoint, apiKey);
          break;
        case 'shopify':
          testResult = await this.testShopifyConnection(connection.api_endpoint, apiKey);
          break;
        case 'hubspot':
          testResult = await this.testHubSpotConnection(apiKey);
          break;
        default:
          return { success: false, message: 'Platform not supported for testing' };
      }

      const responseTime = Date.now() - startTime;

      if (testResult) {
        // Update last sync time
        await this.db
          .prepare('UPDATE cms_connections SET last_sync = CURRENT_TIMESTAMP WHERE id = ?')
          .bind(connectionId)
          .run();
      }

      return {
        success: testResult,
        message: testResult ? 'Connection successful' : 'Connection failed',
        response_time: responseTime
      };
    } catch (error) {
      console.error('Connection test failed:', error);
      return { success: false, message: 'Connection test failed' };
    }
  }

  // WordPress connection test
  private async testWordPressConnection(endpoint: string, apiKey: string): Promise<boolean> {
    try {
      const response = await fetch(`${endpoint}/users/me`, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  // Shopify connection test
  private async testShopifyConnection(endpoint: string, apiKey: string): Promise<boolean> {
    try {
      const response = await fetch(`${endpoint}/shop.json`, {
        headers: {
          'X-Shopify-Access-Token': apiKey,
          'Content-Type': 'application/json'
        }
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  // HubSpot connection test
  private async testHubSpotConnection(apiKey: string): Promise<boolean> {
    try {
      const response = await fetch(`https://api.hubapi.com/contacts/v1/lists/all/contacts/all?hapikey=${apiKey}&count=1`);
      return response.ok;
    } catch {
      return false;
    }
  }
}

// Analytics and Monitoring Service
export class AnalyticsService {
  private db: D1Database;

  constructor(db: D1Database) {
    this.db = db;
  }

  // Track API usage
  async trackAPIUsage(data: {
    user_id: number;
    endpoint: string;
    method: string;
    tokens_used?: number;
    cost_usd?: number;
    response_time_ms?: number;
    status_code: number;
    ai_model?: string;
  }): Promise<void> {
    await this.db
      .prepare(`
        INSERT INTO api_usage (
          user_id, endpoint, method, tokens_used, cost_usd,
          response_time_ms, status_code, ai_model
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .bind(
        data.user_id,
        data.endpoint,
        data.method,
        data.tokens_used || 0,
        data.cost_usd || 0,
        data.response_time_ms || null,
        data.status_code,
        data.ai_model || null
      )
      .run();
  }

  // Track analytics events
  async trackEvent(data: {
    user_id?: number;
    event_type: string;
    event_name: string;
    properties?: Record<string, any>;
    session_id?: string;
    page_url?: string;
  }): Promise<void> {
    await this.db
      .prepare(`
        INSERT INTO analytics_events (
          user_id, event_type, event_name, properties, session_id, page_url
        ) VALUES (?, ?, ?, ?, ?, ?)
      `)
      .bind(
        data.user_id || null,
        data.event_type,
        data.event_name,
        JSON.stringify(data.properties || {}),
        data.session_id || null,
        data.page_url || null
      )
      .run();
  }

  // Get user dashboard statistics
  async getDashboardStats(userId: number): Promise<any> {
    // Get today's stats
    const today = new Date().toISOString().split('T')[0];
    
    const stats = await this.db
      .prepare(`
        SELECT 
          COUNT(DISTINCT CASE WHEN DATE(created_at) = ? THEN session_id END) as todays_sessions,
          COUNT(CASE WHEN event_type = 'content_generation' AND DATE(created_at) = ? THEN 1 END) as todays_generations,
          SUM(CASE WHEN DATE(created_at) = ? THEN tokens_used ELSE 0 END) as todays_tokens,
          SUM(CASE WHEN DATE(created_at) = ? THEN cost_usd ELSE 0 END) as todays_cost
        FROM analytics_events ae
        LEFT JOIN api_usage au ON ae.user_id = au.user_id AND DATE(ae.created_at) = DATE(au.created_at)
        WHERE ae.user_id = ?
      `)
      .bind(today, today, today, today, userId)
      .first();

    return {
      todaysMoney: {
        value: Math.round((stats?.todays_cost || 0) * 1000) / 10, // Convert to revenue estimate
        change: 15.6,
        changeType: 'increase'
      },
      todaysUsers: {
        value: stats?.todays_sessions || 1,
        change: 3.2,
        changeType: 'increase'
      },
      newClients: {
        value: stats?.todays_generations || 0,
        change: -2.1,
        changeType: 'decrease'
      },
      sales: {
        value: Math.round((stats?.todays_tokens || 0) * 0.00001 * 2000), // Token value estimation
        change: 8.5,
        changeType: 'increase'
      }
    };
  }
}