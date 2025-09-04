// Monitoring and Observability Service for Novwriter AI
import type { Bindings } from '../types';

// Service health status
interface ServiceHealth {
  service_name: string;
  status: 'healthy' | 'degraded' | 'unhealthy';
  response_time_ms?: number;
  error_message?: string;
  metadata?: Record<string, any>;
}

// Error log entry
interface ErrorLog {
  user_id?: number;
  error_type: string;
  error_message: string;
  stack_trace?: string;
  endpoint?: string;
  method?: string;
  request_data?: Record<string, any>;
  user_agent?: string;
  ip_address?: string;
  severity: 'info' | 'warning' | 'error' | 'critical';
}

// System metrics
interface SystemMetrics {
  active_users: number;
  api_calls_per_minute: number;
  average_response_time: number;
  error_rate: number;
  ai_tokens_consumed: number;
  queue_length: number;
}

export class MonitoringService {
  private db: D1Database;
  private kv?: KVNamespace;

  constructor(bindings: Bindings) {
    this.db = bindings.DB;
    this.kv = bindings.KV;
  }

  // Log errors with structured data
  async logError(error: ErrorLog): Promise<void> {
    try {
      await this.db
        .prepare(`
          INSERT INTO error_logs (
            user_id, error_type, error_message, stack_trace, endpoint, 
            method, request_data, user_agent, ip_address, severity
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `)
        .bind(
          error.user_id || null,
          error.error_type,
          error.error_message,
          error.stack_trace || null,
          error.endpoint || null,
          error.method || null,
          JSON.stringify(error.request_data || {}),
          error.user_agent || null,
          error.ip_address || null,
          error.severity
        )
        .run();

      // Also log to console for immediate visibility
      console.error(`[${error.severity.toUpperCase()}] ${error.error_type}:`, error.error_message);
    } catch (logError) {
      // Don't let logging errors break the application
      console.error('Failed to log error:', logError);
    }
  }

  // Record service health check
  async recordHealthCheck(health: ServiceHealth): Promise<void> {
    try {
      await this.db
        .prepare(`
          INSERT INTO system_health (
            service_name, status, response_time_ms, error_message, metadata
          )
          VALUES (?, ?, ?, ?, ?)
        `)
        .bind(
          health.service_name,
          health.status,
          health.response_time_ms || null,
          health.error_message || null,
          JSON.stringify(health.metadata || {})
        )
        .run();

      // Cache latest status in KV for fast access
      if (this.kv) {
        const cacheKey = `health:${health.service_name}`;
        await this.kv.put(cacheKey, JSON.stringify(health), { expirationTtl: 300 });
      }
    } catch (error) {
      console.error('Failed to record health check:', error);
    }
  }

  // Get system health overview
  async getSystemHealth(): Promise<{
    overall_status: 'healthy' | 'degraded' | 'unhealthy';
    services: ServiceHealth[];
    last_updated: string;
  }> {
    try {
      // Get latest health check for each service
      const result = await this.db
        .prepare(`
          SELECT service_name, status, response_time_ms, error_message, 
                 metadata, MAX(checked_at) as last_check
          FROM system_health 
          WHERE checked_at > datetime('now', '-10 minutes')
          GROUP BY service_name
          ORDER BY service_name
        `)
        .all();

      const services = result.results.map(row => ({
        service_name: row.service_name,
        status: row.status,
        response_time_ms: row.response_time_ms,
        error_message: row.error_message,
        metadata: JSON.parse(row.metadata || '{}')
      })) as ServiceHealth[];

      // Determine overall status
      let overall_status: 'healthy' | 'degraded' | 'unhealthy' = 'healthy';
      
      const unhealthyServices = services.filter(s => s.status === 'unhealthy').length;
      const degradedServices = services.filter(s => s.status === 'degraded').length;
      
      if (unhealthyServices > 0) {
        overall_status = 'unhealthy';
      } else if (degradedServices > 0) {
        overall_status = 'degraded';
      }

      return {
        overall_status,
        services,
        last_updated: new Date().toISOString()
      };
    } catch (error) {
      await this.logError({
        error_type: 'monitoring_error',
        error_message: 'Failed to get system health',
        severity: 'error'
      });

      return {
        overall_status: 'unhealthy',
        services: [],
        last_updated: new Date().toISOString()
      };
    }
  }

  // Get system metrics
  async getSystemMetrics(timeframe: '1h' | '24h' | '7d' = '1h'): Promise<SystemMetrics> {
    try {
      const timeCondition = {
        '1h': "datetime('now', '-1 hour')",
        '24h': "datetime('now', '-1 day')", 
        '7d': "datetime('now', '-7 days')"
      }[timeframe];

      // Active users (unique users with API calls in timeframe)
      const activeUsersResult = await this.db
        .prepare(`
          SELECT COUNT(DISTINCT user_id) as active_users
          FROM api_usage 
          WHERE created_at > ${timeCondition}
        `)
        .first();

      // API calls per minute (average in timeframe)
      const apiCallsResult = await this.db
        .prepare(`
          SELECT COUNT(*) as total_calls,
                 (julianday('now') - julianday(MIN(created_at))) * 1440 as minutes
          FROM api_usage 
          WHERE created_at > ${timeCondition}
        `)
        .first();

      // Average response time
      const responseTimeResult = await this.db
        .prepare(`
          SELECT AVG(response_time_ms) as avg_response_time
          FROM api_usage 
          WHERE created_at > ${timeCondition}
            AND response_time_ms IS NOT NULL
        `)
        .first();

      // Error rate (5xx status codes)
      const errorRateResult = await this.db
        .prepare(`
          SELECT 
            COUNT(*) as total_requests,
            COUNT(CASE WHEN status_code >= 500 THEN 1 END) as error_requests
          FROM api_usage 
          WHERE created_at > ${timeCondition}
        `)
        .first();

      // AI tokens consumed
      const tokensResult = await this.db
        .prepare(`
          SELECT SUM(tokens_used) as total_tokens
          FROM api_usage 
          WHERE created_at > ${timeCondition}
            AND ai_model IS NOT NULL
            AND tokens_used IS NOT NULL
        `)
        .first();

      // Queue length
      const queueResult = await this.db
        .prepare(`
          SELECT COUNT(*) as queue_length
          FROM job_queue 
          WHERE status IN ('pending', 'processing')
        `)
        .first();

      const minutes = Math.max(apiCallsResult.minutes || 1, 1);
      const totalRequests = errorRateResult.total_requests || 0;

      return {
        active_users: activeUsersResult.active_users || 0,
        api_calls_per_minute: Math.round((apiCallsResult.total_calls || 0) / minutes),
        average_response_time: Math.round(responseTimeResult.avg_response_time || 0),
        error_rate: totalRequests > 0 ? 
          Math.round(((errorRateResult.error_requests || 0) / totalRequests) * 100) : 0,
        ai_tokens_consumed: tokensResult.total_tokens || 0,
        queue_length: queueResult.queue_length || 0
      };
    } catch (error) {
      await this.logError({
        error_type: 'metrics_error',
        error_message: 'Failed to get system metrics',
        severity: 'error'
      });

      return {
        active_users: 0,
        api_calls_per_minute: 0,
        average_response_time: 0,
        error_rate: 0,
        ai_tokens_consumed: 0,
        queue_length: 0
      };
    }
  }

  // Perform health checks on critical services
  async performHealthChecks(): Promise<ServiceHealth[]> {
    const healthChecks = await Promise.allSettled([
      this.checkDatabaseHealth(),
      this.checkAIServicesHealth(),
      this.checkQueueHealth(),
      this.checkStorageHealth()
    ]);

    const results: ServiceHealth[] = [];

    healthChecks.forEach((check, index) => {
      const serviceName = ['database', 'ai_services', 'queue', 'storage'][index];
      
      if (check.status === 'fulfilled') {
        results.push(check.value);
      } else {
        results.push({
          service_name: serviceName,
          status: 'unhealthy',
          error_message: check.reason?.message || 'Health check failed'
        });
      }
    });

    // Record all health checks
    for (const health of results) {
      await this.recordHealthCheck(health);
    }

    return results;
  }

  // Check database connectivity
  private async checkDatabaseHealth(): Promise<ServiceHealth> {
    const start = Date.now();
    
    try {
      await this.db.prepare('SELECT 1').first();
      
      return {
        service_name: 'database',
        status: 'healthy',
        response_time_ms: Date.now() - start
      };
    } catch (error) {
      return {
        service_name: 'database',
        status: 'unhealthy',
        response_time_ms: Date.now() - start,
        error_message: error.message
      };
    }
  }

  // Check AI services availability
  private async checkAIServicesHealth(): Promise<ServiceHealth> {
    const start = Date.now();
    
    try {
      // This would check AI service endpoints in a real implementation
      // For now, we'll simulate a basic check
      await new Promise(resolve => setTimeout(resolve, 10));
      
      return {
        service_name: 'ai_services',
        status: 'healthy',
        response_time_ms: Date.now() - start,
        metadata: { models_available: ['gpt-4-turbo', 'claude-3-sonnet', 'gemini-pro'] }
      };
    } catch (error) {
      return {
        service_name: 'ai_services',
        status: 'unhealthy',
        response_time_ms: Date.now() - start,
        error_message: error.message
      };
    }
  }

  // Check queue system health
  private async checkQueueHealth(): Promise<ServiceHealth> {
    const start = Date.now();
    
    try {
      const result = await this.db
        .prepare(`
          SELECT 
            COUNT(*) as total_jobs,
            COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_jobs,
            COUNT(CASE WHEN status = 'processing' THEN 1 END) as processing_jobs,
            COUNT(CASE WHEN status = 'failed' THEN 1 END) as failed_jobs
          FROM job_queue
          WHERE created_at > datetime('now', '-1 hour')
        `)
        .first();

      const pendingJobs = result.pending_jobs || 0;
      const failedJobs = result.failed_jobs || 0;
      const totalJobs = result.total_jobs || 0;

      let status: 'healthy' | 'degraded' | 'unhealthy' = 'healthy';
      
      if (failedJobs > totalJobs * 0.1) { // >10% failure rate
        status = 'unhealthy';
      } else if (pendingJobs > 50) { // Large backlog
        status = 'degraded';
      }

      return {
        service_name: 'queue',
        status,
        response_time_ms: Date.now() - start,
        metadata: {
          total_jobs: totalJobs,
          pending_jobs: pendingJobs,
          processing_jobs: result.processing_jobs || 0,
          failed_jobs: failedJobs
        }
      };
    } catch (error) {
      return {
        service_name: 'queue',
        status: 'unhealthy',
        response_time_ms: Date.now() - start,
        error_message: error.message
      };
    }
  }

  // Check storage (KV) health
  private async checkStorageHealth(): Promise<ServiceHealth> {
    const start = Date.now();
    
    try {
      if (!this.kv) {
        return {
          service_name: 'storage',
          status: 'degraded',
          response_time_ms: Date.now() - start,
          error_message: 'KV storage not configured'
        };
      }

      // Test KV read/write
      const testKey = `health_check_${Date.now()}`;
      await this.kv.put(testKey, 'test', { expirationTtl: 60 });
      const value = await this.kv.get(testKey);
      
      if (value !== 'test') {
        throw new Error('KV read/write test failed');
      }

      return {
        service_name: 'storage',
        status: 'healthy',
        response_time_ms: Date.now() - start
      };
    } catch (error) {
      return {
        service_name: 'storage',
        status: 'unhealthy',
        response_time_ms: Date.now() - start,
        error_message: error.message
      };
    }
  }

  // Get recent error logs
  async getRecentErrors(limit: number = 50, severity?: string): Promise<Array<{
    id: number;
    error_type: string;
    error_message: string;
    endpoint?: string;
    severity: string;
    created_at: string;
    user_id?: number;
  }>> {
    try {
      let query = `
        SELECT id, error_type, error_message, endpoint, severity, created_at, user_id
        FROM error_logs 
        WHERE 1=1
      `;
      
      const bindings: any[] = [];
      
      if (severity) {
        query += ' AND severity = ?';
        bindings.push(severity);
      }
      
      query += ' ORDER BY created_at DESC LIMIT ?';
      bindings.push(limit);

      const result = await this.db.prepare(query).bind(...bindings).all();
      
      return result.results as Array<{
        id: number;
        error_type: string;
        error_message: string;
        endpoint?: string;
        severity: string;
        created_at: string;
        user_id?: number;
      }>;
    } catch (error) {
      await this.logError({
        error_type: 'monitoring_error',
        error_message: 'Failed to get recent errors',
        severity: 'error'
      });
      
      return [];
    }
  }

  // Cleanup old logs and health records
  async cleanupOldData(retentionDays: number = 30): Promise<void> {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - retentionDays);
      
      // Clean up old error logs
      await this.db
        .prepare('DELETE FROM error_logs WHERE created_at < ?')
        .bind(cutoffDate.toISOString())
        .run();

      // Clean up old health records
      await this.db
        .prepare('DELETE FROM system_health WHERE checked_at < ?')
        .bind(cutoffDate.toISOString())
        .run();

      // Clean up old API usage logs
      await this.db
        .prepare('DELETE FROM api_usage WHERE created_at < ?')
        .bind(cutoffDate.toISOString())
        .run();

      console.log(`Cleaned up logs older than ${retentionDays} days`);
    } catch (error) {
      await this.logError({
        error_type: 'cleanup_error',
        error_message: 'Failed to cleanup old data',
        severity: 'warning'
      });
    }
  }
}