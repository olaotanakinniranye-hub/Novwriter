import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'
import { getCookie, setCookie } from 'hono/cookie'
import { renderer } from './renderer'

// Import core services and types
import type { Bindings, User, DashboardStats, ChartData } from './types'
import { AuthService, authMiddleware, getCurrentUser } from './auth'
import { AIModelService } from './services/aiModels'
import { ProjectService, ContentJobService, TemplateService, CMSIntegrationService, AnalyticsService } from './services/coreServices'
import { DashboardLayout, DashboardMain } from './dashboard'

const app = new Hono<{ Bindings: Bindings }>()

// Enable CORS for API routes
app.use('/api/*', cors())

// Serve static files
app.use('/static/*', serveStatic({ root: './public' }))

// Use renderer for HTML pages
app.use(renderer)

// Initialize services helper
function initServices(bindings: Bindings) {
  return {
    auth: new AuthService(bindings.JWT_SECRET || 'dev_secret', bindings.DB),
    aiModel: new AIModelService(bindings),
    project: new ProjectService(bindings.DB),
    contentJob: new ContentJobService(bindings.DB),
    template: new TemplateService(bindings.DB),
    cmsIntegration: new CMSIntegrationService(bindings.DB),
    analytics: new AnalyticsService(bindings.DB)
  };
}

// ===== AUTHENTICATION ROUTES =====

// Login page
app.get('/login', async (c) => {
  return c.html(
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Login - Novwriter AI</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet" />
      </head>
      <body class="bg-gradient-to-br from-purple-50 to-blue-50 min-h-screen flex items-center justify-center p-4">
        <div class="w-full max-w-md">
          {/* Logo */}
          <div class="text-center mb-8">
            <div class="inline-flex items-center space-x-3">
              <div class="w-12 h-12 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl flex items-center justify-center">
                <span class="text-white font-bold text-xl">N</span>
              </div>
              <span class="text-2xl font-bold text-gray-900">Novwriter AI</span>
            </div>
            <p class="text-gray-600 mt-2">Sign in to your account</p>
          </div>

          {/* Login Form */}
          <div class="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            <form id="loginForm" class="space-y-6">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Email address</label>
                <input 
                  type="email" 
                  id="email" 
                  required
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Enter your email"
                />
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Password</label>
                <input 
                  type="password" 
                  id="password" 
                  required
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Enter your password"
                />
              </div>

              <div class="flex items-center justify-between">
                <label class="flex items-center">
                  <input type="checkbox" class="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded" />
                  <span class="ml-2 text-sm text-gray-600">Remember me</span>
                </label>
                <a href="/forgot-password" class="text-sm text-purple-600 hover:text-purple-500">Forgot password?</a>
              </div>

              <button 
                type="submit"
                class="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:from-purple-700 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-all duration-200"
              >
                Sign In
              </button>

              <div class="text-center">
                <span class="text-sm text-gray-600">Don't have an account? </span>
                <a href="/register" class="text-sm text-purple-600 hover:text-purple-500 font-medium">Sign up</a>
              </div>
            </form>

            {/* Demo Login Button */}
            <div class="mt-6 pt-6 border-t border-gray-200">
              <button 
                id="demoLogin"
                class="w-full bg-gray-100 text-gray-700 py-3 px-4 rounded-lg font-medium hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-all duration-200"
              >
                <i class="fas fa-rocket mr-2"></i>
                Demo Login (demo@novwriter.ai)
              </button>
            </div>
          </div>
        </div>

        <script>{`
          document.getElementById('loginForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            try {
              const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
              });
              
              const data = await response.json();
              
              if (data.success) {
                document.cookie = \`auth_token=\${data.token}; path=/; max-age=604800\`; // 7 days
                window.location.href = '/dashboard';
              } else {
                alert('Login failed: ' + (data.error || 'Unknown error'));
              }
            } catch (error) {
              alert('Login failed: Network error');
            }
          });

          document.getElementById('demoLogin').addEventListener('click', async () => {
            document.getElementById('email').value = 'demo@novwriter.ai';
            document.getElementById('password').value = 'demo123';
            document.getElementById('loginForm').dispatchEvent(new Event('submit'));
          });
        `}</script>
      </body>
    </html>
  );
});

// Register page
app.get('/register', async (c) => {
  return c.html(
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Register - Novwriter AI</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet" />
      </head>
      <body class="bg-gradient-to-br from-purple-50 to-blue-50 min-h-screen flex items-center justify-center p-4">
        <div class="w-full max-w-md">
          {/* Logo */}
          <div class="text-center mb-8">
            <div class="inline-flex items-center space-x-3">
              <div class="w-12 h-12 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl flex items-center justify-center">
                <span class="text-white font-bold text-xl">N</span>
              </div>
              <span class="text-2xl font-bold text-gray-900">Novwriter AI</span>
            </div>
            <p class="text-gray-600 mt-2">Create your account</p>
          </div>

          {/* Register Form */}
          <div class="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            <form id="registerForm" class="space-y-6">
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">First name</label>
                  <input 
                    type="text" 
                    id="first_name" 
                    required
                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="First name"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Last name</label>
                  <input 
                    type="text" 
                    id="last_name" 
                    required
                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Last name"
                  />
                </div>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Email address</label>
                <input 
                  type="email" 
                  id="email" 
                  required
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Enter your email"
                />
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Password</label>
                <input 
                  type="password" 
                  id="password" 
                  required
                  minlength="6"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Create a password"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Company (optional)</label>
                <input 
                  type="text" 
                  id="company_name"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Your company"
                />
              </div>

              <button 
                type="submit"
                class="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:from-purple-700 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-all duration-200"
              >
                Create Account
              </button>

              <div class="text-center">
                <span class="text-sm text-gray-600">Already have an account? </span>
                <a href="/login" class="text-sm text-purple-600 hover:text-purple-500 font-medium">Sign in</a>
              </div>
            </form>
          </div>
        </div>

        <script>{`
          document.getElementById('registerForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = {
              first_name: document.getElementById('first_name').value,
              last_name: document.getElementById('last_name').value,
              email: document.getElementById('email').value,
              password: document.getElementById('password').value,
              company_name: document.getElementById('company_name').value
            };
            
            try {
              const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
              });
              
              const data = await response.json();
              
              if (data.success) {
                document.cookie = \`auth_token=\${data.token}; path=/; max-age=604800\`; // 7 days
                window.location.href = '/dashboard';
              } else {
                alert('Registration failed: ' + (data.error || 'Unknown error'));
              }
            } catch (error) {
              alert('Registration failed: Network error');
            }
          });
        `}</script>
      </body>
    </html>
  );
});

// ===== API ROUTES =====

// Authentication API
app.post('/api/auth/login', async (c) => {
  const { email, password } = await c.req.json();
  const services = initServices(c.env);

  try {
    const user = await services.auth.authenticateUser(email, password);
    
    if (!user) {
      return c.json({ success: false, error: 'Invalid credentials' }, 401);
    }

    const token = await services.auth.generateToken(user);
    
    // Store session
    if (c.env.KV_SESSIONS) {
      await services.auth.storeSession(token, user.id, c.env.KV_SESSIONS);
    }

    // Track login event
    await services.analytics.trackEvent({
      user_id: user.id,
      event_type: 'authentication',
      event_name: 'login_success',
      properties: { method: 'email_password' }
    });

    return c.json({ success: true, token, user: { ...user, password_hash: undefined } });
  } catch (error) {
    console.error('Login error:', error);
    return c.json({ success: false, error: 'Login failed' }, 500);
  }
});

app.post('/api/auth/register', async (c) => {
  const userData = await c.req.json();
  const services = initServices(c.env);

  try {
    const user = await services.auth.createUser(userData);
    
    if (!user) {
      return c.json({ success: false, error: 'Registration failed' }, 400);
    }

    const token = await services.auth.generateToken(user);
    
    // Store session
    if (c.env.KV_SESSIONS) {
      await services.auth.storeSession(token, user.id, c.env.KV_SESSIONS);
    }

    // Track registration event
    await services.analytics.trackEvent({
      user_id: user.id,
      event_type: 'authentication',
      event_name: 'registration_success',
      properties: { method: 'email_password' }
    });

    return c.json({ success: true, token, user });
  } catch (error) {
    console.error('Registration error:', error);
    return c.json({ success: false, error: 'Registration failed' }, 500);
  }
});

// Logout API
app.post('/api/auth/logout', authMiddleware, async (c) => {
  const authHeader = c.req.header('Authorization');
  const token = authHeader?.replace('Bearer ', '') || getCookie(c, 'auth_token');
  
  if (token && c.env.KV_SESSIONS) {
    const services = initServices(c.env);
    await services.auth.deleteSession(token, c.env.KV_SESSIONS);
  }

  return c.json({ success: true });
});

// ===== DASHBOARD ROUTES =====

// Dashboard main
app.get('/dashboard', authMiddleware, async (c) => {
  const user = getCurrentUser(c);
  if (!user) {
    return c.redirect('/login');
  }

  const services = initServices(c.env);
  
  // Get dashboard statistics
  const stats = await services.analytics.getDashboardStats(user.id);
  
  // Mock chart data (in production, get from analytics)
  const chartData: ChartData = {
    websiteViews: {
      labels: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
      data: [100, 85, 60, 75, 120, 140, 90]
    },
    dailySales: {
      labels: ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      data: [350, 400, 300, 500, 420, 600, 350, 560, 450]
    },
    completedTasks: {
      labels: ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      data: [200, 450, 300, 220, 500, 250, 400, 230, 500]
    }
  };

  // Track dashboard view
  await services.analytics.trackEvent({
    user_id: user.id,
    event_type: 'page_view',
    event_name: 'dashboard_view',
    page_url: '/dashboard'
  });

  return c.html(
    <DashboardLayout user={user}>
      <DashboardMain stats={stats} chartData={chartData} />
    </DashboardLayout>
  );
});

// Dashboard Projects
app.get('/dashboard/projects', authMiddleware, async (c) => {
  const user = getCurrentUser(c);
  if (!user) {
    return c.redirect('/login');
  }

  const services = initServices(c.env);
  const projects = await services.project.getUserProjects(user.id);

  return c.html(
    <DashboardLayout user={user}>
      <div class="space-y-6">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-2xl font-semibold text-gray-900">Projects</h1>
            <p class="text-gray-600 mt-1">Manage your content generation projects</p>
          </div>
          <button class="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-purple-700 hover:to-blue-700">
            <i class="fas fa-plus mr-2"></i>
            New Project
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div class="bg-white p-6 rounded-xl border border-gray-200 hover:shadow-lg transition-shadow">
              <div class="flex items-center justify-between mb-4">
                <h3 class="font-semibold text-gray-900">{project.name}</h3>
                <span class={`px-2 py-1 text-xs rounded-full ${
                  project.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {project.status}
                </span>
              </div>
              <p class="text-gray-600 text-sm mb-4">{project.description || 'No description'}</p>
              <div class="flex items-center justify-between text-sm text-gray-500">
                <span>Type: {project.type}</span>
                <span>{new Date(project.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>

        {projects.length === 0 && (
          <div class="text-center py-12">
            <i class="fas fa-project-diagram text-gray-300 text-5xl mb-4"></i>
            <h3 class="text-lg font-medium text-gray-900 mb-2">No projects yet</h3>
            <p class="text-gray-600 mb-6">Create your first project to get started with content generation</p>
            <button class="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-lg hover:from-purple-700 hover:to-blue-700">
              Create Project
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
});

// AI Generation API
app.post('/api/ai/generate', authMiddleware, async (c) => {
  const user = getCurrentUser(c);
  if (!user) {
    return c.json({ error: 'Unauthorized' }, 401);
  }

  const { prompt, model, max_tokens, temperature, project_id } = await c.req.json();
  const services = initServices(c.env);

  try {
    const result = await services.aiModel.generateContent({
      prompt,
      model,
      max_tokens,
      temperature,
      project_id
    });

    // Track API usage
    await services.analytics.trackAPIUsage({
      user_id: user.id,
      endpoint: '/api/ai/generate',
      method: 'POST',
      tokens_used: result.tokens_used,
      cost_usd: result.cost,
      response_time_ms: result.processing_time,
      status_code: 200,
      ai_model: result.model
    });

    return c.json({ success: true, data: result });
  } catch (error) {
    console.error('AI generation failed:', error);
    return c.json({ error: 'Generation failed' }, 500);
  }
});

// Projects API
app.get('/api/projects', authMiddleware, async (c) => {
  const user = getCurrentUser(c);
  const services = initServices(c.env);
  const projects = await services.project.getUserProjects(user!.id);
  return c.json({ success: true, data: projects });
});

app.post('/api/projects', authMiddleware, async (c) => {
  const user = getCurrentUser(c);
  const projectData = await c.req.json();
  const services = initServices(c.env);
  
  const project = await services.project.createProject(user!.id, projectData);
  
  if (project) {
    return c.json({ success: true, data: project });
  } else {
    return c.json({ error: 'Failed to create project' }, 400);
  }
});

// Templates API
app.get('/api/templates', async (c) => {
  const services = initServices(c.env);
  const templates = await services.template.getPublicTemplates();
  return c.json({ success: true, data: templates });
});

// ===== MARKETING WEBSITE REDIRECT =====

// Redirect root to marketing site or dashboard
app.get('/', async (c) => {
  // Check if user is logged in
  const token = getCookie(c, 'auth_token');
  if (token) {
    const services = initServices(c.env);
    const payload = await services.auth.verifyToken(token);
    if (payload) {
      return c.redirect('/dashboard');
    }
  }
  
  // Show marketing landing page
  return c.html(
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Novwriter AI - AI-Powered Content Generation Platform</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet" />
      </head>
      <body class="bg-white">
        {/* Header */}
        <header class="bg-white border-b border-gray-200">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex justify-between items-center h-16">
              <div class="flex items-center space-x-3">
                <div class="w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
                  <span class="text-white font-bold text-lg">N</span>
                </div>
                <span class="text-xl font-bold text-gray-900">Novwriter AI</span>
              </div>
              <div class="flex items-center space-x-4">
                <a href="/login" class="text-gray-700 hover:text-purple-600 font-medium">Sign In</a>
                <a href="/register" class="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-purple-700 hover:to-blue-700">
                  Get Started Free
                </a>
              </div>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <main class="bg-gradient-to-br from-purple-50 to-blue-50 py-20">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 class="text-5xl font-bold text-gray-900 mb-6">
              AI-Powered Content Generation
              <br />
              <span class="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600">
                Built for Scale
              </span>
            </h1>
            <p class="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Generate high-quality content at scale with our advanced AI platform. 
              Integrate with your favorite CMS, customize templates, and monitor performance.
            </p>
            
            <div class="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <a href="/register" class="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-4 rounded-xl font-semibold hover:from-purple-700 hover:to-blue-700 transition-all">
                Start Free Trial
              </a>
              <a href="/login" class="bg-white text-gray-700 px-8 py-4 rounded-xl font-semibold border border-gray-300 hover:bg-gray-50 transition-all">
                View Demo Dashboard
              </a>
            </div>

            {/* Features Grid */}
            <div class="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
              <div class="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                <div class="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <i class="fas fa-robot text-purple-600 text-xl"></i>
                </div>
                <h3 class="text-xl font-semibold text-gray-900 mb-3">Multi-Model AI</h3>
                <p class="text-gray-600">Access OpenAI, Anthropic, Google Gemini, and Cloudflare AI models from a single interface.</p>
              </div>
              
              <div class="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                <div class="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <i class="fas fa-plug text-blue-600 text-xl"></i>
                </div>
                <h3 class="text-xl font-semibold text-gray-900 mb-3">CMS Integration</h3>
                <p class="text-gray-600">Connect with WordPress, Shopify, HubSpot, and more to publish content directly.</p>
              </div>
              
              <div class="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                <div class="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <i class="fas fa-chart-line text-green-600 text-xl"></i>
                </div>
                <h3 class="text-xl font-semibold text-gray-900 mb-3">Analytics & Monitoring</h3>
                <p class="text-gray-600">Track performance, monitor costs, and optimize your content generation workflow.</p>
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer class="bg-gray-900 text-white py-12">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div class="flex items-center justify-center space-x-3 mb-6">
              <div class="w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
                <span class="text-white font-bold text-lg">N</span>
              </div>
              <span class="text-xl font-bold">Novwriter AI</span>
            </div>
            <p class="text-gray-400">
              &copy; 2024 Novwriter AI. Built with Hono + Cloudflare Workers.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
});

export default app