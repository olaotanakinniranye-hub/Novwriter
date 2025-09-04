// Core application types for Novwriter AI

export type Bindings = {
  DB: D1Database;
  KV?: KVNamespace;
  R2?: R2Bucket;
  AI?: any; // Cloudflare AI binding
  
  // Text Generation API Keys
  OPENAI_API_KEY?: string;
  ANTHROPIC_API_KEY?: string;
  GOOGLE_API_KEY?: string;
  GROQ_API_KEY?: string;
  OPENROUTER_API_KEY?: string;
  
  // Image Generation API Keys
  PEXELS_API_KEY?: string;
  STABILITY_API_KEY?: string;
  RUNWARE_API_KEY?: string;
  FAL_KEY?: string;
  REPLICATE_API_TOKEN?: string;
  IDEOGRAM_API_KEY?: string;
  
  // Publishing API Keys
  WORDPRESS_API_URL?: string;
  WORDPRESS_API_KEY?: string;
  
  // System Configuration
  JWT_SECRET?: string;
  ENVIRONMENT?: 'development' | 'staging' | 'production';
  SENTRY_DSN?: string;
  WEBHOOK_SECRET?: string;
}

export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: 'admin' | 'user';
  subscription_tier: 'free' | 'starter' | 'pro' | 'enterprise';
  created_at: string;
  last_login?: string;
  is_active: boolean;
  email_verified: boolean;
  avatar_url?: string;
  company_name?: string;
  job_title?: string;
}

export interface Project {
  id: number;
  user_id: number;
  name: string;
  description?: string;
  type: 'content_generation' | 'social_media' | 'documentation' | 'ecommerce';
  status: 'active' | 'paused' | 'completed';
  settings: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface ContentJob {
  id: number;
  project_id: number;
  user_id: number;
  title: string;
  prompt: string;
  ai_model: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  priority: number;
  content_type: string;
  target_word_count?: number;
  generated_content?: string;
  metadata?: Record<string, any>;
  error_message?: string;
  processing_time?: number;
  cost_tokens?: number;
  created_at: string;
  completed_at?: string;
}

export interface ContentTemplate {
  id: number;
  user_id?: number;
  name: string;
  description?: string;
  template_type: string;
  prompt_template: string;
  is_public: boolean;
  category?: string;
  tags?: string[];
  usage_count: number;
  created_at: string;
  updated_at: string;
}

export interface CMSConnection {
  id: number;
  user_id: number;
  platform: 'wordpress' | 'hubspot' | 'shopify' | 'webflow' | 'ghost';
  connection_name: string;
  api_endpoint: string;
  status: 'active' | 'inactive' | 'error';
  last_sync?: string;
  created_at: string;
  updated_at: string;
}

export interface APIUsage {
  id: number;
  user_id: number;
  endpoint: string;
  method: string;
  tokens_used?: number;
  cost_usd?: number;
  response_time_ms?: number;
  status_code: number;
  ai_model?: string;
  user_agent?: string;
  ip_address?: string;
  created_at: string;
}

export interface AnalyticsEvent {
  id: number;
  user_id?: number;
  event_type: string;
  event_name: string;
  properties?: Record<string, any>;
  session_id?: string;
  page_url?: string;
  created_at: string;
}

// Dashboard Analytics Types
export interface DashboardStats {
  todaysMoney: {
    value: number;
    change: number;
    changeType: 'increase' | 'decrease';
  };
  todaysUsers: {
    value: number;
    change: number;
    changeType: 'increase' | 'decrease';
  };
  newClients: {
    value: number;
    change: number;
    changeType: 'increase' | 'decrease';
  };
  sales: {
    value: number;
    change: number;
    changeType: 'increase' | 'decrease';
  };
}

export interface ChartData {
  websiteViews: {
    labels: string[];
    data: number[];
  };
  dailySales: {
    labels: string[];
    data: number[];
  };
  completedTasks: {
    labels: string[];
    data: number[];
  };
}

// Authentication Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  company_name?: string;
  job_title?: string;
}

export interface JWTPayload {
  userId: number;
  email: string;
  role: string;
  exp: number;
  iat: number;
}

// API Response Types
export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// AI Model Types
export interface AIModel {
  id: string;
  name: string;
  provider: 'openai' | 'anthropic' | 'google' | 'cloudflare' | 'groq' | 'openrouter';
  category: 'text_generation' | 'image_generation' | 'publishing' | 'other';
  cost_per_token?: number;
  cost_per_request?: number;
  max_tokens?: number;
  supports_streaming: boolean;
  description: string;
  capabilities: string[];
}

export interface GenerationRequest {
  prompt: string;
  model: string;
  max_tokens?: number;
  temperature?: number;
  template_id?: number;
  project_id?: number;
}

// CMS Integration Types
export interface CMSIntegration {
  platform: string;
  name: string;
  description: string;
  icon: string;
  auth_type: 'api_key' | 'oauth' | 'webhook';
  setup_url: string;
  documentation_url: string;
}

// Monitoring and Observability Types
export interface SystemHealth {
  overall_status: 'healthy' | 'degraded' | 'unhealthy';
  services: ServiceHealth[];
  last_updated: string;
}

export interface ServiceHealth {
  service_name: string;
  status: 'healthy' | 'degraded' | 'unhealthy';
  response_time_ms?: number;
  error_message?: string;
  metadata?: Record<string, any>;
}

export interface ErrorLog {
  id: number;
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
  resolved: boolean;
  created_at: string;
}

export interface SystemMetrics {
  active_users: number;
  api_calls_per_minute: number;
  average_response_time: number;
  error_rate: number;
  ai_tokens_consumed: number;
  queue_length: number;
}

// Queue Management Types
export interface JobQueue {
  id: number;
  queue_name: string;
  job_type: string;
  job_data: Record<string, any>;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  priority: number;
  attempts: number;
  max_attempts: number;
  error_message?: string;
  scheduled_at: string;
  started_at?: string;
  completed_at?: string;
  created_at: string;
}

// Feature Flag Types
export interface FeatureFlag {
  id: number;
  flag_name: string;
  description?: string;
  is_enabled: boolean;
  target_percentage: number;
  target_users?: number[];
  metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

// Enhanced API Integration Types
export interface TextGenerationRequest {
  prompt: string;
  model: string;
  provider: 'openai' | 'anthropic' | 'groq' | 'openrouter';
  max_tokens?: number;
  temperature?: number;
  system_prompt?: string;
  stream?: boolean;
}

export interface ImageGenerationRequest {
  prompt: string;
  model: string;
  provider: 'openai' | 'stability' | 'runware' | 'fal' | 'replicate' | 'ideogram';
  width?: number;
  height?: number;
  style?: string;
  quality?: 'standard' | 'hd';
  count?: number;
}

export interface ImageSearchRequest {
  query: string;
  provider: 'pexels';
  per_page?: number;
  orientation?: 'landscape' | 'portrait' | 'square';
  size?: 'large' | 'medium' | 'small';
}

export interface PublishingRequest {
  title: string;
  content: string;
  platform: 'wordpress';
  status?: 'draft' | 'published' | 'scheduled';
  categories?: string[];
  tags?: string[];
  featured_image?: string;
  schedule_date?: string;
}

// API Response Types
export interface TextGenerationResponse {
  content: string;
  model: string;
  provider: string;
  tokens_used: number;
  cost: number;
  processing_time: number;
  metadata?: Record<string, any>;
}

export interface ImageGenerationResponse {
  images: Array<{
    url: string;
    width: number;
    height: number;
  }>;
  model: string;
  provider: string;
  cost: number;
  processing_time: number;
  metadata?: Record<string, any>;
}

export interface ImageSearchResponse {
  images: Array<{
    id: string;
    url: string;
    photographer: string;
    width: number;
    height: number;
    alt_text: string;
  }>;
  total: number;
  per_page: number;
  page: number;
}

export interface PublishingResponse {
  success: boolean;
  post_id?: string;
  url?: string;
  status: string;
  message?: string;
  metadata?: Record<string, any>;
}