-- Insert demo user for testing
INSERT OR IGNORE INTO users (email, password_hash, first_name, last_name, role, subscription_tier, email_verified, company_name, job_title) VALUES 
  ('demo@novwriter.ai', '$2a$10$demo.hash.here', 'Demo', 'User', 'admin', 'enterprise', true, 'Novwriter AI', 'Content Manager'),
  ('user@example.com', '$2a$10$user.hash.here', 'John', 'Smith', 'user', 'pro', true, 'Tech Corp', 'Marketing Manager'),
  ('creator@example.com', '$2a$10$creator.hash.here', 'Sarah', 'Johnson', 'user', 'starter', true, 'Creative Agency', 'Content Creator');

-- Insert demo projects
INSERT OR IGNORE INTO projects (user_id, name, description, type, settings) VALUES 
  (1, 'Blog Content Campaign', 'Q1 marketing blog posts for product launch', 'content_generation', '{"target_audience": "developers", "tone": "professional", "word_count_range": [800, 1200]}'),
  (1, 'Social Media Content', 'Daily social media posts across platforms', 'social_media', '{"platforms": ["twitter", "linkedin", "instagram"], "posting_schedule": "daily"}'),
  (2, 'Product Documentation', 'Technical documentation for new features', 'documentation', '{"format": "markdown", "technical_level": "intermediate"}'),
  (3, 'E-commerce Descriptions', 'Product descriptions for online store', 'ecommerce', '{"product_categories": ["electronics", "accessories"], "seo_focused": true}');

-- Insert demo content jobs
INSERT OR IGNORE INTO content_jobs (project_id, user_id, title, prompt, ai_model, status, content_type, target_word_count, generated_content, processing_time, cost_tokens, completed_at) VALUES 
  (1, 1, 'How to Build Scalable APIs', 'Write a comprehensive guide on building scalable REST APIs with best practices', 'gpt-4-turbo', 'completed', 'blog_post', 1000, 'Building scalable APIs is crucial for modern applications...', 2340, 1250, datetime('now', '-2 hours')),
  (1, 1, 'AI in Modern Development', 'Create an article about AI integration in software development workflows', 'claude-3-opus', 'completed', 'blog_post', 800, 'Artificial Intelligence is revolutionizing how we approach software development...', 1890, 980, datetime('now', '-1 hour')),
  (2, 1, 'Twitter Thread: Product Launch', 'Create a Twitter thread announcing our new AI writing assistant', 'gpt-3.5-turbo', 'completed', 'social_media', 280, '🚀 Excited to announce Novwriter AI - the future of content creation...', 450, 120, datetime('now', '-30 minutes')),
  (3, 2, 'API Documentation: Authentication', 'Write clear documentation for JWT authentication endpoints', 'gpt-4-turbo', 'processing', 'documentation', 600, null, null, null, null),
  (4, 3, 'Wireless Headphones Description', 'Write SEO-optimized product description for premium wireless headphones', 'claude-3-sonnet', 'pending', 'product_description', 200, null, null, null, null);

-- Insert demo CMS connections
INSERT OR IGNORE INTO cms_connections (user_id, platform, connection_name, api_endpoint, api_key_encrypted, additional_config, last_sync) VALUES 
  (1, 'wordpress', 'Company Blog', 'https://blog.novwriter.ai/wp-json/wp/v2', 'encrypted_wp_key_123', '{"site_id": "main_blog", "auto_publish": false}', datetime('now', '-1 hour')),
  (1, 'hubspot', 'Marketing Hub', 'https://api.hubapi.com', 'encrypted_hubspot_key_456', '{"portal_id": "123456", "sync_contacts": true}', datetime('now', '-2 hours')),
  (2, 'shopify', 'Product Store', 'https://techcorp.myshopify.com/admin/api/2023-10', 'encrypted_shopify_key_789', '{"store_name": "techcorp", "product_sync": true}', datetime('now', '-3 hours'));

-- Insert popular content templates
INSERT OR IGNORE INTO content_templates (user_id, name, description, template_type, prompt_template, is_public, category, tags, usage_count) VALUES 
  (null, 'Blog Post Outline', 'Generate comprehensive blog post outlines with SEO optimization', 'blog_outline', 'Create a detailed blog post outline for the topic: {topic}. Include: 1) Compelling headline options, 2) Introduction hook, 3) 5-7 main sections with subpoints, 4) SEO keywords to target, 5) Call-to-action ideas. Target audience: {audience}. Tone: {tone}.', true, 'blogging', '["seo", "outline", "structure"]', 1247),
  (null, 'Product Description', 'SEO-optimized product descriptions that convert', 'product_copy', 'Write a compelling product description for: {product_name}. Key features: {features}. Target customers: {target_audience}. Include: 1) Attention-grabbing headline, 2) Benefit-focused bullets, 3) Technical specifications, 4) SEO keywords, 5) Urgency/scarcity elements. Tone: {tone}. Word count: {word_count}.', true, 'ecommerce', '["product", "seo", "conversion"]', 892),
  (null, 'Social Media Thread', 'Engaging Twitter/LinkedIn thread template', 'social_thread', 'Create a {platform} thread about: {topic}. Thread should: 1) Start with a hook, 2) Include 8-12 posts, 3) Use relevant hashtags, 4) End with a call-to-action, 5) Be shareable and engaging. Audience: {audience}. Tone: {tone}.', true, 'social_media', '["thread", "engagement", "viral"]', 2156),
  (1, 'Technical Documentation', 'Clear technical documentation template', 'documentation', 'Write technical documentation for: {feature_name}. Include: 1) Overview and purpose, 2) Prerequisites, 3) Step-by-step implementation, 4) Code examples, 5) Common troubleshooting, 6) API reference if applicable. Technical level: {technical_level}. Format: {format}.', false, 'documentation', '["technical", "api", "guide"]', 34);

-- Insert recent API usage data for analytics
INSERT OR IGNORE INTO api_usage (user_id, endpoint, method, tokens_used, cost_usd, response_time_ms, status_code, ai_model, created_at) VALUES 
  (1, '/api/ai/generate', 'POST', 1250, 0.025, 2340, 200, 'gpt-4-turbo', datetime('now', '-2 hours')),
  (1, '/api/ai/generate', 'POST', 980, 0.0196, 1890, 200, 'claude-3-opus', datetime('now', '-1 hour')),
  (1, '/api/ai/generate', 'POST', 120, 0.0024, 450, 200, 'gpt-3.5-turbo', datetime('now', '-30 minutes')),
  (2, '/api/ai/generate', 'POST', 340, 0.0068, 1120, 200, 'gpt-4-turbo', datetime('now', '-45 minutes')),
  (1, '/api/projects', 'GET', 0, 0, 120, 200, null, datetime('now', '-15 minutes')),
  (1, '/api/templates', 'GET', 0, 0, 85, 200, null, datetime('now', '-10 minutes')),
  (3, '/api/ai/generate', 'POST', 156, 0.00312, 890, 200, 'claude-3-sonnet', datetime('now', '-5 minutes'));

-- Insert analytics events for dashboard
INSERT OR IGNORE INTO analytics_events (user_id, event_type, event_name, properties, session_id, created_at) VALUES 
  (1, 'page_view', 'dashboard_view', '{"page": "dashboard", "duration": 45}', 'sess_123', datetime('now', '-1 hour')),
  (1, 'content_generation', 'job_created', '{"job_id": 1, "model": "gpt-4-turbo", "tokens": 1250}', 'sess_123', datetime('now', '-2 hours')),
  (1, 'content_generation', 'job_completed', '{"job_id": 1, "success": true, "processing_time": 2340}', 'sess_123', datetime('now', '-2 hours')),
  (2, 'page_view', 'projects_view', '{"page": "projects", "duration": 23}', 'sess_456', datetime('now', '-45 minutes')),
  (1, 'template_usage', 'template_used', '{"template_id": 1, "template_name": "Blog Post Outline"}', 'sess_123', datetime('now', '-30 minutes')),
  (3, 'cms_integration', 'connection_created', '{"platform": "shopify", "connection_id": 3}', 'sess_789', datetime('now', '-3 hours')),
  (1, 'content_generation', 'job_created', '{"job_id": 2, "model": "claude-3-opus", "tokens": 980}', 'sess_123', datetime('now', '-1 hour'));