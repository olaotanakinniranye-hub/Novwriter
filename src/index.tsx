import { Hono } from 'hono'
import { serveStatic } from 'hono/cloudflare-workers'
import { renderer } from './renderer'

// Import core services and types
import type { Bindings, User, DashboardStats, ChartData } from './types'
import { AuthService, authMiddleware, authenticateUser } from './auth'
import { AIModelService } from './services/aiModels'
import { ProjectService, ContentJobService, TemplateService, CMSIntegrationService, AnalyticsService } from './services/coreServices'
import { MonitoringService } from './services/monitoring'
import { createAPIGateway } from './apiGateway'
import { DashboardLayout, DashboardMain } from './dashboard'
import { WizardLayout } from './components/wizard'

const app = new Hono<{ Bindings: Bindings }>()

// Initialize API Gateway
const apiGateway = createAPIGateway()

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
    analytics: new AnalyticsService(bindings.DB),
    monitoring: new MonitoringService(bindings)
  };
}

// Initialize API Gateway services middleware
app.use('/api/*', async (c, next) => {
  // Initialize API Gateway services with bindings
  apiGateway.initServices(c.env);
  await next();
});

// Note: Authentication is now handled by the API Gateway at /api/auth/login

// Mount API Gateway at /api  
app.route('/api', apiGateway.getApp())

// ===== WEB PAGES =====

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
            const submitButton = e.target.querySelector('button[type="submit"]');
            
            // Show loading state
            submitButton.disabled = true;
            submitButton.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Signing In...';
            
            // Reset loading state function
            const resetButton = () => {
              submitButton.disabled = false;
              submitButton.innerHTML = 'Sign In';
            };
            
            try {
              console.log('Attempting login...', { email });
              const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
              });
              
              console.log('Response status:', response.status);
              const data = await response.json();
              console.log('Response data:', data);
              
              if (data.success) {
                // Set cookie with proper domain handling
                document.cookie = \`auth_token=\${data.token}; path=/; max-age=604800; SameSite=Lax\`;
                console.log('Login successful, redirecting to dashboard...');
                window.location.href = '/dashboard';
              } else {
                resetButton();
                alert('Login failed: ' + (data.error || 'Unknown error'));
              }
            } catch (error) {
              resetButton();
              console.error('Login error:', error);
              alert('Login failed: ' + error.message);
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
  )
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
                  <label class="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                  <input 
                    type="text" 
                    id="first_name" 
                    required
                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="John"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                  <input 
                    type="text" 
                    id="last_name" 
                    required
                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Doe"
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
                  placeholder="john@company.com"
                />
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Password</label>
                <input 
                  type="password" 
                  id="password" 
                  required
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Create a strong password"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Company Name (Optional)</label>
                <input 
                  type="text" 
                  id="company_name"
                  class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Your Company"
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
                alert('Account created successfully! Please log in.');
                window.location.href = '/login';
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
  )
});

// Dashboard route (protected)
app.get('/dashboard', async (c) => {
  const { env } = c;
  
  // Initialize services
  apiGateway.initServices(env);
  const services = initServices(env);
  
  // Check authentication
  const user = await authenticateUser(c);
  if (!user) {
    return c.redirect('/login');
  }

  // Get dashboard data
  const stats: DashboardStats = {
    todaysMoney: { value: 53000, change: 6.5, changeType: 'increase' },
    todaysUsers: { value: 2300, change: 3, changeType: 'increase' },
    newClients: { value: 3462, change: -2, changeType: 'decrease' },
    sales: { value: 103430, change: 8, changeType: 'increase' }
  };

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

  return c.html(
    <DashboardLayout user={user}>
      <DashboardMain stats={stats} chartData={chartData} />
    </DashboardLayout>
  );
});

// 1-Click Wizard route (protected)
app.get('/dashboard/wizard', async (c) => {
  const { env } = c;
  
  // Check authentication
  const user = await authenticateUser(c);
  if (!user) {
    return c.redirect('/login');
  }

  return c.html(
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>1-Click Wizard - Novwriter AI</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet" />
        <style>
          {`
            .prose h1 { @apply text-2xl font-bold text-gray-900 mb-4; }
            .prose h2 { @apply text-xl font-semibold text-gray-800 mb-3 mt-6; }
            .prose h3 { @apply text-lg font-medium text-gray-700 mb-2 mt-4; }
            .prose p { @apply text-gray-700 mb-3 leading-relaxed; }
            .prose strong { @apply font-semibold text-gray-900; }
            .prose em { @apply italic; }
            .prose ul { @apply list-disc list-inside mb-3; }
            .prose ol { @apply list-decimal list-inside mb-3; }
            .prose li { @apply mb-1; }
          `}
        </style>
      </head>
      <body class="bg-gray-50 min-h-screen">
        {/* Navigation Header */}
        <nav class="bg-white shadow-sm border-b border-gray-200">
          <div class="max-w-7xl mx-auto px-4">
            <div class="flex items-center justify-between h-16">
              <div class="flex items-center space-x-4">
                <a href="/dashboard" class="flex items-center space-x-2">
                  <div class="w-8 h-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
                    <span class="text-white font-bold text-sm">N</span>
                  </div>
                  <span class="font-semibold text-gray-900">Novwriter AI</span>
                </a>
                <span class="text-gray-300">|</span>
                <span class="text-gray-600">1-Click Wizard</span>
              </div>
              
              <div class="flex items-center space-x-4">
                <div class="flex items-center space-x-2 text-sm text-gray-600">
                  <i class="fas fa-user-circle"></i>
                  <span>{user.first_name} {user.last_name}</span>
                </div>
                <a 
                  href="/dashboard" 
                  class="px-4 py-2 text-sm border border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 hover:text-gray-900 transition-colors"
                >
                  <i class="fas fa-arrow-left mr-2"></i>
                  Back to Dashboard
                </a>
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main>
          {WizardLayout()}
        </main>

        {/* Include Wizard JavaScript */}
        <script src="/static/wizard.js"></script>
      </body>
    </html>
  );
});

// System health endpoint for monitoring
app.get('/health', async (c) => {
  const { env } = c;
  
  try {
    const monitoring = new MonitoringService(env);
    const health = await monitoring.getSystemHealth();
    
    return c.json(health);
  } catch (error) {
    return c.json({
      overall_status: 'unhealthy',
      services: [],
      last_updated: new Date().toISOString(),
      error: error.message
    }, 503);
  }
});

// System metrics endpoint
app.get('/metrics', async (c) => {
  const { env } = c;
  
  try {
    const monitoring = new MonitoringService(env);
    const metrics = await monitoring.getSystemMetrics('1h');
    
    return c.json(metrics);
  } catch (error) {
    return c.json({
      error: 'Failed to get metrics',
      message: error.message
    }, 500);
  }
});

// Auto login and redirect to dashboard
app.get('/auto-login', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Auto Login - Novwriter AI</title>
        <script src="https://cdn.tailwindcss.com"></script>
    </head>
    <body class="bg-gradient-to-br from-purple-50 to-blue-50 min-h-screen flex items-center justify-center">
        <div class="text-center">
            <div class="inline-flex items-center space-x-3 mb-6">
                <div class="w-12 h-12 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl flex items-center justify-center">
                    <span class="text-white font-bold text-xl">N</span>
                </div>
                <span class="text-2xl font-bold text-gray-900">Novwriter AI</span>
            </div>
            <div class="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
                <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
                <h2 class="text-lg font-semibold text-gray-900 mb-2">Logging you in...</h2>
                <p class="text-sm text-gray-600">Please wait while we authenticate your session.</p>
            </div>
        </div>

        <script>
            async function autoLogin() {
                try {
                    const response = await fetch('/api/auth/login', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ 
                            email: 'demo@novwriter.ai', 
                            password: 'demo123' 
                        })
                    });
                    
                    const data = await response.json();
                    
                    if (data.success) {
                        document.cookie = \`auth_token=\${data.token}; path=/; max-age=604800; SameSite=Lax\`;
                        window.location.href = '/dashboard';
                    } else {
                        alert('Auto-login failed. Redirecting to login page...');
                        window.location.href = '/login';
                    }
                } catch (error) {
                    alert('Auto-login failed. Redirecting to login page...');
                    window.location.href = '/login';
                }
            }

            // Start auto-login when page loads
            autoLogin();
        </script>
    </body>
    </html>
  `);
});

// Test login page
app.get('/test-login', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Test Login Flow</title>
        <script src="https://cdn.tailwindcss.com"></script>
    </head>
    <body class="bg-gray-100 p-8">
        <div class="max-w-md mx-auto bg-white rounded-lg shadow-md p-6">
            <h1 class="text-2xl font-bold mb-4">Test Login Flow</h1>
            
            <div class="space-y-4">
                <button id="testLogin" class="w-full bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600">
                    Test Login API
                </button>
                
                <button id="testDashboard" class="w-full bg-green-500 text-white py-2 px-4 rounded hover:bg-green-600">
                    Test Dashboard Access
                </button>
                
                <button id="clearCookies" class="w-full bg-red-500 text-white py-2 px-4 rounded hover:bg-red-600">
                    Clear Cookies
                </button>
            </div>
            
            <div id="results" class="mt-4 p-3 bg-gray-50 rounded text-sm font-mono whitespace-pre-wrap max-h-64 overflow-y-auto"></div>
        </div>

        <script>
            const log = (message) => {
                const results = document.getElementById('results');
                results.textContent += new Date().toLocaleTimeString() + ': ' + message + '\\n';
                results.scrollTop = results.scrollHeight;
                console.log(message);
            };

            document.getElementById('testLogin').addEventListener('click', async () => {
                log('Testing login API...');
                try {
                    const response = await fetch('/api/auth/login', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ 
                            email: 'demo@novwriter.ai', 
                            password: 'demo123' 
                        })
                    });
                    
                    const data = await response.json();
                    log(\`Login response: \${JSON.stringify(data, null, 2)}\`);
                    
                    if (data.success) {
                        document.cookie = \`auth_token=\${data.token}; path=/; max-age=604800; SameSite=Lax\`;
                        log('Cookie set successfully');
                        log(\`Current cookies: \${document.cookie}\`);
                    }
                } catch (error) {
                    log(\`Login error: \${error.message}\`);
                }
            });

            document.getElementById('testDashboard').addEventListener('click', async () => {
                log('Testing dashboard access...');
                try {
                    const response = await fetch('/dashboard', {
                        credentials: 'include'
                    });
                    
                    log(\`Dashboard response status: \${response.status}\`);
                    
                    if (response.ok) {
                        log('Dashboard access successful - opening in new tab...');
                        window.open('/dashboard', '_blank');
                    } else {
                        log('Dashboard access failed - likely not authenticated');
                    }
                } catch (error) {
                    log(\`Dashboard error: \${error.message}\`);
                }
            });

            document.getElementById('clearCookies').addEventListener('click', () => {
                document.cookie = 'auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
                log('Cookies cleared');
                log(\`Current cookies: \${document.cookie}\`);
            });

            // Show current cookies on load
            log(\`Current cookies: \${document.cookie}\`);
            log('Test page loaded. Click "Test Login API" to start.');
        </script>
    </body>
    </html>
  `);
});

// Root redirect
app.get('/', (c) => {
  return c.redirect('/dashboard');
});

// 404 handler
app.notFound((c) => {
  return c.html(
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>404 - Page Not Found</title>
        <script src="https://cdn.tailwindcss.com"></script>
      </head>
      <body class="bg-gray-50 flex items-center justify-center min-h-screen">
        <div class="text-center">
          <h1 class="text-6xl font-bold text-gray-900">404</h1>
          <p class="text-xl text-gray-600 mt-4">Page not found</p>
          <a href="/dashboard" class="mt-6 inline-block px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
            Go to Dashboard
          </a>
        </div>
      </body>
    </html>
  );
});

// Error handler
app.onError((err, c) => {
  console.error('Application error:', err);
  
  return c.json({
    success: false,
    error: 'Internal server error',
    message: err.message
  }, 500);
});

export default app;