-- Enhanced monitoring and observability schema
-- Add additional fields to support comprehensive tracking

-- Enhance API usage tracking with more detailed information
ALTER TABLE api_usage ADD COLUMN user_agent TEXT;
ALTER TABLE api_usage ADD COLUMN ip_address TEXT;

-- Create table for system health monitoring
CREATE TABLE IF NOT EXISTS system_health (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  service_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'healthy',
  response_time_ms INTEGER,
  error_message TEXT,
  metadata JSON,
  checked_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create table for error logs and monitoring
CREATE TABLE IF NOT EXISTS error_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  error_type TEXT NOT NULL,
  error_message TEXT NOT NULL,
  stack_trace TEXT,
  endpoint TEXT,
  method TEXT,
  request_data JSON,
  user_agent TEXT,
  ip_address TEXT,
  severity TEXT DEFAULT 'error',
  resolved BOOLEAN DEFAULT false,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Create table for feature flags and A/B testing
CREATE TABLE IF NOT EXISTS feature_flags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  flag_name TEXT UNIQUE NOT NULL,
  description TEXT,
  is_enabled BOOLEAN DEFAULT false,
  target_percentage DECIMAL(5,2) DEFAULT 100.00,
  target_users JSON,
  metadata JSON,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create table for queue management (for async processing)
CREATE TABLE IF NOT EXISTS job_queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  queue_name TEXT NOT NULL,
  job_type TEXT NOT NULL,
  job_data JSON NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  priority INTEGER DEFAULT 0,
  attempts INTEGER DEFAULT 0,
  max_attempts INTEGER DEFAULT 3,
  error_message TEXT,
  scheduled_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  started_at DATETIME,
  completed_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for new tables
CREATE INDEX IF NOT EXISTS idx_system_health_service ON system_health(service_name);
CREATE INDEX IF NOT EXISTS idx_system_health_status ON system_health(status);
CREATE INDEX IF NOT EXISTS idx_error_logs_user_id ON error_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_error_logs_type ON error_logs(error_type);
CREATE INDEX IF NOT EXISTS idx_error_logs_created_at ON error_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_feature_flags_enabled ON feature_flags(is_enabled);
CREATE INDEX IF NOT EXISTS idx_job_queue_status ON job_queue(status);
CREATE INDEX IF NOT EXISTS idx_job_queue_queue_name ON job_queue(queue_name);
CREATE INDEX IF NOT EXISTS idx_job_queue_scheduled_at ON job_queue(scheduled_at);

-- Insert default feature flags
INSERT OR IGNORE INTO feature_flags (flag_name, description, is_enabled) VALUES 
  ('ai_batch_processing', 'Enable batch processing for AI content generation', true),
  ('advanced_analytics', 'Enable advanced analytics dashboard', true),
  ('cms_auto_publishing', 'Enable automatic publishing to CMS platforms', false),
  ('realtime_collaboration', 'Enable real-time collaboration features', false),
  ('enhanced_templates', 'Enable enhanced template marketplace', true);

-- Insert initial system health checks
INSERT OR IGNORE INTO system_config (config_key, config_value, description) VALUES 
  ('monitoring_enabled', 'true', 'Enable system monitoring and health checks'),
  ('log_retention_days', '30', 'Number of days to retain logs'),
  ('queue_processing_enabled', 'true', 'Enable background queue processing'),
  ('health_check_interval', '300', 'Health check interval in seconds'),
  ('max_concurrent_jobs', '10', 'Maximum concurrent background jobs');