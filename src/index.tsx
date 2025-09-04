import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'
import { renderer } from './renderer'

type Bindings = {
  OPENAI_API_KEY?: string;
  ANTHROPIC_API_KEY?: string;
  GOOGLE_API_KEY?: string;
}

const app = new Hono<{ Bindings: Bindings }>()

// Enable CORS for API routes
app.use('/api/*', cors())

// Serve static files
app.use('/static/*', serveStatic({ root: './public' }))

// Use renderer for HTML pages
app.use(renderer)

// Features page
app.get('/features', (c) => {
  return c.render(
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-32">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-5xl lg:text-6xl xl:text-7xl font-bold text-gray-900 leading-tight tracking-tight mb-8">
              Features that transform your content workflow
            </h1>
            <p className="text-xl lg:text-2xl text-gray-600 leading-relaxed mb-12">
              From AI-powered writing to enterprise-grade workflows, Novwriter gives you everything you need to create, optimize, and scale content like never before.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all transform hover:scale-105 shadow-lg hover:shadow-xl">
                Start Free Trial
              </button>
              <button className="border-2 border-gray-200 text-gray-700 px-8 py-4 rounded-xl text-lg font-semibold hover:border-purple-300 hover:text-purple-600 transition-all hover:bg-purple-50">
                Book a Demo
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* AI Writer Module */}
      <div className="py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-purple-100 to-blue-100 rounded-full">
                <i className="fas fa-edit text-purple-600 mr-2"></i>
                <span className="text-purple-700 font-semibold">AI Writer</span>
              </div>
              <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 leading-tight tracking-tight">
                The most advanced AI writing engine
              </h2>
              <p className="text-xl text-gray-600 leading-relaxed">
                Powered by multiple AI models including GPT-4, Claude, and Gemini. Create everything from blog posts to entire content campaigns with unprecedented quality and speed.
              </p>
              <div className="space-y-4">
                <div className="flex items-center">
                  <i className="fas fa-check-circle text-green-600 mr-3"></i>
                  <span className="text-gray-700">Multi-model AI routing for optimal results</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check-circle text-green-600 mr-3"></i>
                  <span className="text-gray-700">1-click blog writer with SERP analysis</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check-circle text-green-600 mr-3"></i>
                  <span className="text-gray-700">Bulk content generation (up to 1,000 pieces)</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check-circle text-green-600 mr-3"></i>
                  <span className="text-gray-700">Brand voice and tone consistency</span>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-purple-100 to-blue-100 rounded-3xl p-8 shadow-2xl">
                <div className="bg-white rounded-2xl p-8 shadow-xl">
                  <div className="space-y-6">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl flex items-center justify-center">
                        <i className="fas fa-robot text-white"></i>
                      </div>
                      <div className="flex-1">
                        <div className="h-4 bg-gradient-to-r from-purple-200 to-blue-200 rounded mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="h-3 bg-gray-200 rounded"></div>
                      <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                      <div className="h-3 bg-gray-200 rounded w-4/5"></div>
                      <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                    </div>
                    <div className="flex space-x-2">
                      <div className="flex-1 h-10 bg-gradient-to-r from-green-100 to-green-200 rounded-lg border border-green-300"></div>
                      <div className="w-20 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* SEO Research Module */}
      <div className="py-20 px-6 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="relative order-2 lg:order-1">
              <div className="bg-gradient-to-br from-green-100 to-teal-100 rounded-3xl p-8 shadow-2xl">
                <div className="bg-white rounded-2xl p-8 shadow-xl">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm font-semibold text-green-700">SERP Analysis</span>
                      <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                        <div className="text-xs text-green-700 mb-1">Keywords</div>
                        <div className="text-lg font-bold text-green-800">247</div>
                      </div>
                      <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                        <div className="text-xs text-blue-700 mb-1">Difficulty</div>
                        <div className="text-lg font-bold text-blue-800">42</div>
                      </div>
                      <div className="bg-purple-50 p-3 rounded-lg border border-purple-200">
                        <div className="text-xs text-purple-700 mb-1">Volume</div>
                        <div className="text-lg font-bold text-purple-800">8.2K</div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="h-3 bg-green-200 rounded flex-1 mr-2"></div>
                        <span className="text-xs text-green-700">Rank #3</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="h-3 bg-blue-200 rounded w-4/5 mr-2"></div>
                        <span className="text-xs text-blue-700">Rank #5</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="h-3 bg-purple-200 rounded w-2/3 mr-2"></div>
                        <span className="text-xs text-purple-700">Rank #8</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="space-y-8 order-1 lg:order-2">
              <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-green-100 to-teal-100 rounded-full">
                <i className="fas fa-search text-green-600 mr-2"></i>
                <span className="text-green-700 font-semibold">SEO Research</span>
              </div>
              <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 leading-tight tracking-tight">
                Research that ranks
              </h2>
              <p className="text-xl text-gray-600 leading-relaxed">
                Built-in SERP analysis, competitor research, and keyword intelligence. Every piece of content is optimized to rank from day one.
              </p>
              <div className="space-y-4">
                <div className="flex items-center">
                  <i className="fas fa-check-circle text-green-600 mr-3"></i>
                  <span className="text-gray-700">Real-time SERP analysis and competitor insights</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check-circle text-green-600 mr-3"></i>
                  <span className="text-gray-700">Keyword difficulty and search volume data</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check-circle text-green-600 mr-3"></i>
                  <span className="text-gray-700">Content gap analysis and optimization suggestions</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check-circle text-green-600 mr-3"></i>
                  <span className="text-gray-700">Local SEO matrix for service + location pages</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Features Comparison Table */}
      <div className="py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 tracking-tight">
              Complete feature comparison
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              See how Novwriter's features stack up across all plans
            </p>
          </div>
          
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden border">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
                    <th className="px-6 py-4 text-left font-semibold">Feature</th>
                    <th className="px-6 py-4 text-center font-semibold">Starter</th>
                    <th className="px-6 py-4 text-center font-semibold">Growth</th>
                    <th className="px-6 py-4 text-center font-semibold">Business</th>
                    <th className="px-6 py-4 text-center font-semibold">Custom</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  <tr>
                    <td className="px-6 py-4 font-medium text-gray-900">AI Writer (GPT-4, Claude, Gemini)</td>
                    <td className="px-6 py-4 text-center"><i className="fas fa-check text-green-600"></i></td>
                    <td className="px-6 py-4 text-center"><i className="fas fa-check text-green-600"></i></td>
                    <td className="px-6 py-4 text-center"><i className="fas fa-check text-green-600"></i></td>
                    <td className="px-6 py-4 text-center"><i className="fas fa-check text-green-600"></i></td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">SEO Research & SERP Analysis</td>
                    <td className="px-6 py-4 text-center"><i className="fas fa-check text-green-600"></i></td>
                    <td className="px-6 py-4 text-center"><i className="fas fa-check text-green-600"></i></td>
                    <td className="px-6 py-4 text-center"><i className="fas fa-check text-green-600"></i></td>
                    <td className="px-6 py-4 text-center"><i className="fas fa-check text-green-600"></i></td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 font-medium text-gray-900">Citations & Fact-Checking</td>
                    <td className="px-6 py-4 text-center"><span className="text-gray-400">Basic</span></td>
                    <td className="px-6 py-4 text-center"><i className="fas fa-check text-green-600"></i></td>
                    <td className="px-6 py-4 text-center"><i className="fas fa-check text-green-600"></i></td>
                    <td className="px-6 py-4 text-center"><i className="fas fa-check text-green-600"></i></td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">Bulk Content Generation</td>
                    <td className="px-6 py-4 text-center"><span className="text-gray-400">10/month</span></td>
                    <td className="px-6 py-4 text-center"><span className="text-gray-700">100/month</span></td>
                    <td className="px-6 py-4 text-center"><span className="text-gray-700">1,000/month</span></td>
                    <td className="px-6 py-4 text-center"><span className="text-gray-700">Unlimited</span></td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 font-medium text-gray-900">Platform Integrations</td>
                    <td className="px-6 py-4 text-center"><span className="text-gray-400">5 platforms</span></td>
                    <td className="px-6 py-4 text-center"><span className="text-gray-700">20 platforms</span></td>
                    <td className="px-6 py-4 text-center"><span className="text-gray-700">All platforms</span></td>
                    <td className="px-6 py-4 text-center"><span className="text-gray-700">Custom APIs</span></td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">Workflow Management</td>
                    <td className="px-6 py-4 text-center"><i className="fas fa-times text-gray-400"></i></td>
                    <td className="px-6 py-4 text-center"><span className="text-gray-400">Basic</span></td>
                    <td className="px-6 py-4 text-center"><i className="fas fa-check text-green-600"></i></td>
                    <td className="px-6 py-4 text-center"><i className="fas fa-check text-green-600"></i></td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 font-medium text-gray-900">Team Collaboration</td>
                    <td className="px-6 py-4 text-center"><span className="text-gray-400">1 user</span></td>
                    <td className="px-6 py-4 text-center"><span className="text-gray-700">5 users</span></td>
                    <td className="px-6 py-4 text-center"><span className="text-gray-700">25 users</span></td>
                    <td className="px-6 py-4 text-center"><span className="text-gray-700">Unlimited</span></td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">Enterprise Security (SSO, RBAC)</td>
                    <td className="px-6 py-4 text-center"><i className="fas fa-times text-gray-400"></i></td>
                    <td className="px-6 py-4 text-center"><i className="fas fa-times text-gray-400"></i></td>
                    <td className="px-6 py-4 text-center"><i className="fas fa-check text-green-600"></i></td>
                    <td className="px-6 py-4 text-center"><i className="fas fa-check text-green-600"></i></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <div className="text-center mt-12">
            <button className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-10 py-5 rounded-xl text-xl font-bold hover:from-purple-700 hover:to-blue-700 transition-all transform hover:scale-105 shadow-lg">
              Start Free Trial
            </button>
          </div>
        </div>
      </div>
    </div>
  )
})

// Pricing page
app.get('/pricing', (c) => {
  return c.render(
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-6 py-20 lg:py-32">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-5xl lg:text-6xl xl:text-7xl font-bold text-gray-900 leading-tight tracking-tight mb-8">
              Simple, transparent pricing
            </h1>
            <p className="text-xl lg:text-2xl text-gray-600 leading-relaxed mb-12">
              Choose the plan that scales with your content needs. All plans include our core AI features with no hidden fees.
            </p>
            
            {/* Pricing Toggle */}
            <div className="flex items-center justify-center mb-16">
              <div className="bg-white rounded-2xl p-2 shadow-lg border">
                <div className="flex space-x-2">
                  <button className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold transition-all">
                    Monthly
                  </button>
                  <button className="px-6 py-3 text-gray-600 rounded-xl font-semibold hover:text-gray-900 transition-all">
                    Annual
                    <span className="ml-2 px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">Save 20%</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Pricing Cards */}
      <div className="py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-4 gap-8">
            
            {/* Starter Plan */}
            <div className="bg-white rounded-3xl shadow-lg border border-gray-200 p-8 hover:shadow-xl transition-all">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Starter</h3>
                <p className="text-gray-600 mb-6">Perfect for solo creators and small projects</p>
                <div className="mb-8">
                  <span className="text-5xl font-bold text-gray-900">$29</span>
                  <span className="text-gray-600 ml-2">/month</span>
                </div>
                <button className="w-full bg-gray-900 text-white py-4 rounded-xl font-semibold hover:bg-gray-800 transition-all mb-8">
                  Start Free Trial
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center">
                  <i className="fas fa-check text-green-600 mr-3"></i>
                  <span className="text-gray-700">1 user account</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check text-green-600 mr-3"></i>
                  <span className="text-gray-700">10 articles per month</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check text-green-600 mr-3"></i>
                  <span className="text-gray-700">AI Writer (GPT-4, Claude)</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check text-green-600 mr-3"></i>
                  <span className="text-gray-700">Basic SEO research</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check text-green-600 mr-3"></i>
                  <span className="text-gray-700">5 platform integrations</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check text-green-600 mr-3"></i>
                  <span className="text-gray-700">Email support</span>
                </div>
              </div>
            </div>
            
            {/* Growth Plan - Most Popular */}
            <div className="bg-gradient-to-br from-purple-600 to-blue-600 rounded-3xl shadow-2xl p-8 text-white relative transform scale-105">
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <span className="bg-gradient-to-r from-yellow-400 to-orange-400 text-gray-900 px-6 py-2 rounded-full text-sm font-bold shadow-lg">
                  Most Popular
                </span>
              </div>
              
              <div className="text-center">
                <h3 className="text-2xl font-bold mb-2">Growth</h3>
                <p className="text-purple-100 mb-6">Ideal for growing agencies and marketing teams</p>
                <div className="mb-8">
                  <span className="text-5xl font-bold">$99</span>
                  <span className="text-purple-200 ml-2">/month</span>
                </div>
                <button className="w-full bg-white text-purple-600 py-4 rounded-xl font-semibold hover:bg-gray-50 transition-all mb-8">
                  Start Free Trial
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center">
                  <i className="fas fa-check text-green-300 mr-3"></i>
                  <span className="text-purple-50">5 user accounts</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check text-green-300 mr-3"></i>
                  <span className="text-purple-50">100 articles per month</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check text-green-300 mr-3"></i>
                  <span className="text-purple-50">AI Writer + Bulk generation</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check text-green-300 mr-3"></i>
                  <span className="text-purple-50">Advanced SEO + SERP analysis</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check text-green-300 mr-3"></i>
                  <span className="text-purple-50">Citations & fact-checking</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check text-green-300 mr-3"></i>
                  <span className="text-purple-50">20 platform integrations</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check text-green-300 mr-3"></i>
                  <span className="text-purple-50">Priority support</span>
                </div>
              </div>
            </div>
            
            {/* Business Plan */}
            <div className="bg-white rounded-3xl shadow-lg border border-gray-200 p-8 hover:shadow-xl transition-all">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Business</h3>
                <p className="text-gray-600 mb-6">Advanced features for enterprises and large teams</p>
                <div className="mb-8">
                  <span className="text-5xl font-bold text-gray-900">$299</span>
                  <span className="text-gray-600 ml-2">/month</span>
                </div>
                <button className="w-full bg-gray-900 text-white py-4 rounded-xl font-semibold hover:bg-gray-800 transition-all mb-8">
                  Contact Sales
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center">
                  <i className="fas fa-check text-green-600 mr-3"></i>
                  <span className="text-gray-700">25 user accounts</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check text-green-600 mr-3"></i>
                  <span className="text-gray-700">1,000 articles per month</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check text-green-600 mr-3"></i>
                  <span className="text-gray-700">Everything in Growth</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check text-green-600 mr-3"></i>
                  <span className="text-gray-700">Advanced workflows & approval</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check text-green-600 mr-3"></i>
                  <span className="text-gray-700">SSO & enterprise security</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check text-green-600 mr-3"></i>
                  <span className="text-gray-700">All platform integrations</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check text-green-600 mr-3"></i>
                  <span className="text-gray-700">Dedicated account manager</span>
                </div>
              </div>
            </div>
            
            {/* Custom Plan */}
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl shadow-lg p-8 text-white">
              <div className="text-center">
                <h3 className="text-2xl font-bold mb-2">Custom</h3>
                <p className="text-gray-300 mb-6">White-label solutions and custom deployments</p>
                <div className="mb-8">
                  <span className="text-4xl font-bold">Custom</span>
                </div>
                <button className="w-full bg-white text-gray-900 py-4 rounded-xl font-semibold hover:bg-gray-100 transition-all mb-8">
                  Contact Sales
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center">
                  <i className="fas fa-check text-green-400 mr-3"></i>
                  <span className="text-gray-200">Unlimited users & usage</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check text-green-400 mr-3"></i>
                  <span className="text-gray-200">White-label branding</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check text-green-400 mr-3"></i>
                  <span className="text-gray-200">Custom AI model training</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check text-green-400 mr-3"></i>
                  <span className="text-gray-200">Dedicated cloud deployment</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check text-green-400 mr-3"></i>
                  <span className="text-gray-200">Custom API integrations</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check text-green-400 mr-3"></i>
                  <span className="text-gray-200">24/7 priority support</span>
                </div>
                <div className="flex items-center">
                  <i className="fas fa-check text-green-400 mr-3"></i>
                  <span className="text-gray-200">SLA guarantees</span>
                </div>
              </div>
            </div>
            
          </div>
        </div>
      </div>
      
      {/* FAQ Section */}
      <div className="py-20 px-6 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 tracking-tight">
              Frequently asked questions
            </h2>
            <p className="text-xl text-gray-600">
              Everything you need to know about Novwriter AI pricing
            </p>
          </div>
          
          <div className="space-y-8">
            <div className="bg-white rounded-2xl p-8 shadow-sm">
              <h3 className="text-xl font-bold text-gray-900 mb-4">What's included in the free trial?</h3>
              <p className="text-gray-600 leading-relaxed">
                All plans come with a 14-day free trial that includes access to all features in your selected plan. No credit card required to start.
              </p>
            </div>
            
            <div className="bg-white rounded-2xl p-8 shadow-sm">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Can I change plans anytime?</h3>
              <p className="text-gray-600 leading-relaxed">
                Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately, and we'll prorate the billing accordingly.
              </p>
            </div>
            
            <div className="bg-white rounded-2xl p-8 shadow-sm">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Do you offer annual discounts?</h3>
              <p className="text-gray-600 leading-relaxed">
                Yes! Annual plans save you 20% compared to monthly billing. You'll get 2 months free when you pay annually.
              </p>
            </div>
            
            <div className="bg-white rounded-2xl p-8 shadow-sm">
              <h3 className="text-xl font-bold text-gray-900 mb-4">What happens if I exceed my content limit?</h3>
              <p className="text-gray-600 leading-relaxed">
                We'll notify you before you reach your limit. You can either upgrade your plan or purchase additional content credits for that month.
              </p>
            </div>
            
            <div className="bg-white rounded-2xl p-8 shadow-sm">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Is there a setup fee or long-term contract?</h3>
              <p className="text-gray-600 leading-relaxed">
                No setup fees and no long-term contracts. You can cancel anytime with 30 days notice. Enterprise plans may have custom terms.
              </p>
            </div>
            
            <div className="bg-white rounded-2xl p-8 shadow-sm">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Do you offer custom enterprise solutions?</h3>
              <p className="text-gray-600 leading-relaxed">
                Yes! Our Custom plan includes white-label options, dedicated deployments, custom integrations, and SLA guarantees. Contact our sales team to learn more.
              </p>
            </div>
          </div>
        </div>
      </div>
      
      {/* CTA Section */}
      <div className="py-20 px-6 bg-gradient-to-br from-purple-600 to-blue-600 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">
            Ready to transform your content workflow?
          </h2>
          <p className="text-xl mb-12 opacity-90 leading-relaxed">
            Start your free trial today. No credit card required.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <button className="bg-white text-purple-600 px-10 py-5 rounded-xl text-xl font-bold hover:bg-gray-100 transition-all transform hover:scale-105 shadow-lg">
              Start Free Trial
            </button>
            <button className="border-2 border-white text-white px-10 py-5 rounded-xl text-xl font-bold hover:bg-white hover:text-purple-600 transition-all">
              Contact Sales
            </button>
          </div>
          
          <p className="text-purple-200 mt-8 text-sm">
            Join 10,000+ content teams already using Novwriter AI
          </p>
        </div>
      </div>
    </div>
  )
})

// Homepage
app.get('/', (c) => {
  return c.render(
    <div className="min-h-screen bg-white">
      {/* Hero Section - Exact Jasper Layout */}
      <div className="relative overflow-hidden bg-white">
        <div className="max-w-7xl mx-auto px-6 py-16 lg:py-24">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left Column - Text Content */}
            <div className="space-y-8">
              {/* Trust indicator line */}
              <p className="text-purple-600 font-medium text-lg">
                World-class content teams trust Novwriter
              </p>
              
              {/* Main headline */}
              <h1 className="text-5xl lg:text-6xl xl:text-7xl font-bold text-gray-900 leading-tight tracking-tight">
                AI built for content creators
              </h1>
              
              {/* Supporting subheadline */}
              <p className="text-xl lg:text-2xl text-gray-600 leading-relaxed font-medium">
                Novwriter is the AI platform that unifies content creation, accelerates content velocity, and automates creative processes—at scale.
              </p>
              
              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <button className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all transform hover:scale-105 shadow-lg hover:shadow-xl">
                  Start creating with Novwriter today
                </button>
                <button className="border-2 border-gray-200 text-gray-700 px-8 py-4 rounded-xl text-lg font-semibold hover:border-purple-300 hover:text-purple-600 transition-all hover:bg-purple-50">
                  Watch demo
                </button>
              </div>
            </div>
            
            {/* Right Column - Hero Visual */}
            <div className="relative">
              {/* Main hero image placeholder */}
              <div className="relative bg-gradient-to-br from-purple-50 to-blue-50 rounded-3xl p-8 shadow-2xl border border-gray-100">
                <div className="bg-white rounded-2xl p-8 shadow-xl">
                  {/* Browser chrome */}
                  <div className="flex items-center space-x-2 mb-6">
                    <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                    <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                    <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                  </div>
                  
                  {/* Content mockup */}
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg"></div>
                      <div className="h-4 bg-gradient-to-r from-purple-200 to-blue-200 rounded flex-1"></div>
                    </div>
                    <div className="space-y-3">
                      <div className="h-3 bg-gray-200 rounded w-full"></div>
                      <div className="h-3 bg-gray-200 rounded w-4/5"></div>
                      <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                    </div>
                    <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-100">
                      <div className="h-3 bg-gradient-to-r from-purple-300 to-blue-300 rounded w-2/3 mb-2"></div>
                      <div className="h-2 bg-purple-200 rounded w-1/2"></div>
                    </div>
                  </div>
                </div>
                
                {/* Floating decorative elements */}
                <div className="absolute -top-4 -right-4 w-16 h-16 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-2xl opacity-80 animate-pulse transform rotate-12"></div>
                <div className="absolute -bottom-6 -left-6 w-12 h-12 bg-gradient-to-r from-green-400 to-teal-400 rounded-xl opacity-80 animate-pulse delay-1000 transform -rotate-12"></div>
                <div className="absolute top-1/4 -right-8 w-8 h-8 bg-gradient-to-r from-pink-400 to-red-400 rounded-full opacity-60 animate-pulse delay-500"></div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Three feature cards below hero - Jasper style */}
        <div className="max-w-7xl mx-auto px-6 pb-16">
          <div className="grid md:grid-cols-3 gap-8">
            {/* Canvas */}
            <div className="text-center group">
              <div className="w-20 h-20 bg-gradient-to-r from-purple-100 to-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <i className="fas fa-edit text-purple-600 text-2xl"></i>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Canvas</h3>
              <p className="text-gray-600 text-lg leading-relaxed">Plan, create, and collaborate—intuitively and at scale.</p>
            </div>
            
            {/* Studio */}
            <div className="text-center group">
              <div className="w-20 h-20 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <i className="fas fa-cogs text-blue-600 text-2xl"></i>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Studio</h3>
              <p className="text-gray-600 text-lg leading-relaxed">Build custom, intelligent workflows—fast.</p>
            </div>
            
            {/* Trust */}
            <div className="text-center group">
              <div className="w-20 h-20 bg-gradient-to-r from-indigo-100 to-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <i className="fas fa-shield-alt text-indigo-600 text-2xl"></i>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Trust</h3>
              <p className="text-gray-600 text-lg leading-relaxed">Stay safe, stay on-brand, and stay in control.</p>
            </div>
          </div>
        </div>
        
        {/* Trust indicators - Jasper style logo band */}
        <div className="border-t border-gray-100 bg-gray-50">
          <div className="max-w-7xl mx-auto px-6 py-12">
            <div className="text-center mb-8">
              <p className="text-gray-500 font-medium">Trusted by content teams worldwide</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-8 items-center opacity-60">
              <div className="flex justify-center">
                <div className="bg-white px-6 py-3 rounded-lg shadow-sm border border-gray-200">
                  <span className="font-semibold text-gray-700 text-sm">OpenAI</span>
                </div>
              </div>
              <div className="flex justify-center">
                <div className="bg-white px-6 py-3 rounded-lg shadow-sm border border-gray-200">
                  <span className="font-semibold text-gray-700 text-sm">Anthropic</span>
                </div>
              </div>
              <div className="flex justify-center">
                <div className="bg-white px-6 py-3 rounded-lg shadow-sm border border-gray-200">
                  <span className="font-semibold text-gray-700 text-sm">Google</span>
                </div>
              </div>
              <div className="flex justify-center">
                <div className="bg-white px-6 py-3 rounded-lg shadow-sm border border-gray-200">
                  <span className="font-semibold text-gray-700 text-sm">Meta</span>
                </div>
              </div>
              <div className="flex justify-center">
                <div className="bg-white px-6 py-3 rounded-lg shadow-sm border border-gray-200">
                  <span className="font-semibold text-gray-700 text-sm">TechCorp</span>
                </div>
              </div>
              <div className="flex justify-center">
                <div className="bg-white px-6 py-3 rounded-lg shadow-sm border border-gray-200">
                  <span className="font-semibold text-gray-700 text-sm">StartupXYZ</span>
                </div>
              </div>
              <div className="flex justify-center">
                <div className="bg-white px-6 py-3 rounded-lg shadow-sm border border-gray-200">
                  <span className="font-semibold text-gray-700 text-sm">CreativeInc</span>
                </div>
              </div>
              <div className="flex justify-center">
                <div className="bg-white px-6 py-3 rounded-lg shadow-sm border border-gray-200">
                  <span className="font-semibold text-gray-700 text-sm">AgencyPro</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Platform Intro Section - Jasper Style */}
      <div className="py-16 px-6 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 tracking-tight">
            The agentic platform that transforms content creation
          </h2>
          <p className="text-xl text-gray-600 mb-12 leading-relaxed">
            Marketing is a team sport. Novwriter brings everyone together.
          </p>
          
          {/* Three feature summary */}
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="text-center">
              <h3 className="text-xl font-bold text-gray-900 mb-3">Canvas</h3>
              <p className="text-gray-600">Plan, create, and collaborate—intuitively and at scale.</p>
            </div>
            <div className="text-center">
              <h3 className="text-xl font-bold text-gray-900 mb-3">Studio</h3>
              <p className="text-gray-600">Build custom, intelligent workflows—fast.</p>
            </div>
            <div className="text-center">
              <h3 className="text-xl font-bold text-gray-900 mb-3">Trust</h3>
              <p className="text-gray-600">Stay safe, stay on-brand, and stay in control.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Feature Panel 1 - Canvas / Always-on content engine */}
      <div className="py-16 px-6 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Image */}
            <div className="relative">
              <div className="bg-gradient-to-br from-purple-100 to-blue-100 rounded-3xl p-8 shadow-2xl">
                <div className="bg-white rounded-2xl p-8 shadow-xl">
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl flex items-center justify-center">
                        <i className="fas fa-edit text-white text-lg"></i>
                      </div>
                      <div className="h-6 bg-gradient-to-r from-purple-200 to-blue-200 rounded flex-1"></div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="h-20 bg-purple-50 rounded-lg border-2 border-purple-200"></div>
                      <div className="h-20 bg-blue-50 rounded-lg border-2 border-blue-200"></div>
                      <div className="h-20 bg-indigo-50 rounded-lg border-2 border-indigo-200"></div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-3 bg-gray-200 rounded w-full"></div>
                      <div className="h-3 bg-gray-200 rounded w-4/5"></div>
                      <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Text Content */}
            <div className="space-y-6">
              <h3 className="text-4xl lg:text-5xl font-bold text-gray-900 leading-tight tracking-tight">
                An always-on content engine powered by AI.
              </h3>
              <p className="text-xl text-gray-600 leading-relaxed">
                From ideation to execution, Canvas gives you everything you need to create content that converts. Plan campaigns, generate copy, and collaborate seamlessly.
              </p>
              <div className="flex space-x-2 pt-2">
                <button className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all">
                  Explore Canvas
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Feature Panel 2 - Agents / Campaign velocity */}
      <div className="py-16 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Text Content */}
            <div className="space-y-6 order-2 lg:order-1">
              <h3 className="text-4xl lg:text-5xl font-bold text-gray-900 leading-tight tracking-tight">
                Supercharge campaign velocity and impact.
              </h3>
              <p className="text-xl text-gray-600 leading-relaxed">
                Deploy AI agents that understand your brand, audience, and goals. Scale content production while maintaining quality and consistency across all channels.
              </p>
              <ul className="space-y-3">
                <li className="flex items-center text-gray-700">
                  <i className="fas fa-check text-green-600 mr-3"></i>
                  <span>10x faster content creation</span>
                </li>
                <li className="flex items-center text-gray-700">
                  <i className="fas fa-check text-green-600 mr-3"></i>
                  <span>Multi-channel campaign automation</span>
                </li>
                <li className="flex items-center text-gray-700">
                  <i className="fas fa-check text-green-600 mr-3"></i>
                  <span>Intelligent content optimization</span>
                </li>
              </ul>
            </div>
            
            {/* Image */}
            <div className="relative order-1 lg:order-2">
              <div className="bg-gradient-to-br from-blue-100 to-indigo-100 rounded-3xl p-8 shadow-2xl">
                <div className="bg-white rounded-2xl p-6 shadow-xl">
                  <div className="space-y-4">
                    <div className="flex items-center space-x-2 mb-4">
                      <div className="w-6 h-6 bg-blue-500 rounded-full"></div>
                      <div className="w-6 h-6 bg-green-500 rounded-full"></div>
                      <div className="w-6 h-6 bg-orange-500 rounded-full"></div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                        <div className="w-8 h-8 bg-blue-500 rounded-lg mb-2"></div>
                        <div className="h-2 bg-blue-200 rounded mb-1"></div>
                        <div className="h-2 bg-blue-200 rounded w-3/4"></div>
                      </div>
                      <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                        <div className="w-8 h-8 bg-purple-500 rounded-lg mb-2"></div>
                        <div className="h-2 bg-purple-200 rounded mb-1"></div>
                        <div className="h-2 bg-purple-200 rounded w-2/3"></div>
                      </div>
                    </div>
                    <div className="bg-gradient-to-r from-green-50 to-blue-50 p-4 rounded-lg border border-green-200">
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                        <div className="h-2 bg-green-300 rounded flex-1"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Feature Panel 3 - Brand voice & authenticity */}
      <div className="py-16 px-6 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Image */}
            <div className="relative">
              <div className="bg-gradient-to-br from-purple-100 to-pink-100 rounded-3xl p-8 shadow-2xl">
                <div className="bg-white rounded-2xl p-6 shadow-xl">
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                        <i className="fas fa-palette text-white text-sm"></i>
                      </div>
                      <span className="font-semibold text-gray-700">Brand Voice Controls</span>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg border border-purple-200">
                        <span className="text-sm text-purple-700">Tone: Professional</span>
                        <div className="w-4 h-4 bg-purple-500 rounded-full"></div>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <span className="text-sm text-blue-700">Style: Conversational</span>
                        <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                        <span className="text-sm text-green-700">Audience: B2B</span>
                        <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Text Content */}
            <div className="space-y-6">
              <h3 className="text-4xl lg:text-5xl font-bold text-gray-900 leading-tight tracking-tight">
                Create a brand to remember.
              </h3>
              <p className="text-xl text-gray-600 leading-relaxed">
                Built-in brand controls ensure every piece of content reflects your unique voice, tone, and style guidelines. Scale authenticity without compromising quality.
              </p>
              <div className="flex space-x-2 pt-2">
                <button className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all">
                  Setup Brand Voice
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Feature Panel 4 - Accessibility & empowerment */}
      <div className="py-16 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Text Content */}
            <div className="space-y-6 order-2 lg:order-1">
              <h3 className="text-4xl lg:text-5xl font-bold text-gray-900 leading-tight tracking-tight">
                Empower every marketer with AI.
              </h3>
              <p className="text-xl text-gray-600 leading-relaxed">
                No prompt engineering required. Our intuitive interface makes it easy for anyone to create professional content, regardless of their AI experience.
              </p>
              <ul className="space-y-3">
                <li className="flex items-center text-gray-700">
                  <i className="fas fa-check text-green-600 mr-3"></i>
                  <span>No prompt engineering needed</span>
                </li>
                <li className="flex items-center text-gray-700">
                  <i className="fas fa-check text-green-600 mr-3"></i>
                  <span>Intuitive drag-and-drop interface</span>
                </li>
                <li className="flex items-center text-gray-700">
                  <i className="fas fa-check text-green-600 mr-3"></i>
                  <span>Built-in training and onboarding</span>
                </li>
              </ul>
            </div>
            
            {/* Image */}
            <div className="relative order-1 lg:order-2">
              <div className="bg-gradient-to-br from-green-100 to-teal-100 rounded-3xl p-8 shadow-2xl">
                <div className="bg-white rounded-2xl p-6 shadow-xl">
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-teal-500 rounded-lg flex items-center justify-center">
                        <i className="fas fa-magic text-white text-sm"></i>
                      </div>
                      <span className="font-semibold text-gray-700">Easy Content Creation</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs">1</span>
                        </div>
                        <div className="h-3 bg-green-200 rounded flex-1"></div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs">2</span>
                        </div>
                        <div className="h-3 bg-blue-200 rounded flex-1"></div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 bg-purple-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs">3</span>
                        </div>
                        <div className="h-3 bg-purple-200 rounded flex-1"></div>
                      </div>
                    </div>
                    <div className="mt-4 p-3 bg-gradient-to-r from-green-50 to-teal-50 rounded-lg border border-green-200">
                      <div className="h-3 bg-gradient-to-r from-green-300 to-teal-300 rounded w-4/5"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Feature Panel 5 - Services & customer success */}
      <div className="py-16 px-6 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Image */}
            <div className="relative">
              <div className="bg-gradient-to-br from-indigo-100 to-purple-100 rounded-3xl p-8 shadow-2xl">
                <div className="bg-white rounded-2xl p-6 shadow-xl">
                  <div className="space-y-4">
                    <div className="text-center mb-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center mx-auto mb-2">
                        <i className="fas fa-users text-white"></i>
                      </div>
                      <span className="font-semibold text-gray-700">Dedicated Support</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="text-center p-2 bg-indigo-50 rounded-lg border border-indigo-200">
                        <div className="w-6 h-6 bg-indigo-500 rounded-full mx-auto mb-1"></div>
                        <div className="text-xs text-indigo-700">Success</div>
                      </div>
                      <div className="text-center p-2 bg-purple-50 rounded-lg border border-purple-200">
                        <div className="w-6 h-6 bg-purple-500 rounded-full mx-auto mb-1"></div>
                        <div className="text-xs text-purple-700">AI Expert</div>
                      </div>
                      <div className="text-center p-2 bg-blue-50 rounded-lg border border-blue-200">
                        <div className="w-6 h-6 bg-blue-500 rounded-full mx-auto mb-1"></div>
                        <div className="text-xs text-blue-700">Community</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Text Content */}
            <div className="space-y-6">
              <h3 className="text-4xl lg:text-5xl font-bold text-gray-900 leading-tight tracking-tight">
                Built for scale. Backed by people.
              </h3>
              <p className="text-xl text-gray-600 leading-relaxed">
                Get enterprise-level support with dedicated success managers, AI architects, and access to our vibrant community of content creators.
              </p>
              <ul className="space-y-3">
                <li className="flex items-center text-gray-700">
                  <i className="fas fa-user-tie text-indigo-600 mr-3"></i>
                  <span>Dedicated success managers</span>
                </li>
                <li className="flex items-center text-gray-700">
                  <i className="fas fa-brain text-purple-600 mr-3"></i>
                  <span>AI architects and strategy experts</span>
                </li>
                <li className="flex items-center text-gray-700">
                  <i className="fas fa-comments text-blue-600 mr-3"></i>
                  <span>Active community and training resources</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Solutions / Use-case grid */}
      <div className="py-16 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 tracking-tight">
              Solutions for every marketer
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Marketing is a team sport. From social campaigns to blog content, Novwriter has templates for every use case.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Social Media Campaign */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 hover:shadow-lg hover:border-purple-300 transition-all group cursor-pointer">
              <div className="w-16 h-16 bg-gradient-to-r from-pink-100 to-purple-100 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <i className="fas fa-share-alt text-purple-600 text-2xl"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Social Media Campaign</h3>
              <p className="text-gray-600">Create engaging posts, stories, and campaigns across all social platforms.</p>
            </div>
            
            {/* Campaign Brief */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 hover:shadow-lg hover:border-blue-300 transition-all group cursor-pointer">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <i className="fas fa-clipboard-list text-blue-600 text-2xl"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Campaign Brief</h3>
              <p className="text-gray-600">Develop comprehensive campaign strategies and creative briefs.</p>
            </div>
            
            {/* Ad Campaign */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 hover:shadow-lg hover:border-green-300 transition-all group cursor-pointer">
              <div className="w-16 h-16 bg-gradient-to-r from-green-100 to-emerald-100 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <i className="fas fa-bullhorn text-green-600 text-2xl"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Ad Campaign</h3>
              <p className="text-gray-600">Generate high-converting ad copy for Google, Facebook, and more.</p>
            </div>
            
            {/* Blog Post */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 hover:shadow-lg hover:border-orange-300 transition-all group cursor-pointer">
              <div className="w-16 h-16 bg-gradient-to-r from-orange-100 to-red-100 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <i className="fas fa-edit text-orange-600 text-2xl"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Blog Post</h3>
              <p className="text-gray-600">Write SEO-optimized blog content that ranks and converts.</p>
            </div>
            
            {/* Press Release */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 hover:shadow-lg hover:border-purple-300 transition-all group cursor-pointer">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <i className="fas fa-newspaper text-purple-600 text-2xl"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Press Release</h3>
              <p className="text-gray-600">Craft professional press releases that get media attention.</p>
            </div>
            
            {/* Landing Page */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 hover:shadow-lg hover:border-indigo-300 transition-all group cursor-pointer">
              <div className="w-16 h-16 bg-gradient-to-r from-indigo-100 to-blue-100 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <i className="fas fa-desktop text-indigo-600 text-2xl"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Landing Page</h3>
              <p className="text-gray-600">Build high-converting landing pages with optimized copy.</p>
            </div>
          </div>
          
          <div className="text-center mt-12">
            <button className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all transform hover:scale-105 shadow-lg">
              Explore All Templates
            </button>
          </div>
        </div>
      </div>

      {/* Decorative icon/cursor row */}
      <div className="py-8 px-6 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-center items-center space-x-8 opacity-60">
            <div className="w-8 h-8 bg-purple-200 rounded-lg animate-pulse"></div>
            <div className="w-6 h-6 bg-blue-200 rounded-full animate-pulse delay-300"></div>
            <div className="w-10 h-6 bg-green-200 rounded-xl animate-pulse delay-500"></div>
            <div className="w-8 h-8 bg-orange-200 rounded-lg animate-pulse delay-700"></div>
            <div className="w-6 h-6 bg-pink-200 rounded-full animate-pulse delay-1000"></div>
          </div>
        </div>
      </div>

      {/* Proof / Results / Testimonials / Metrics */}
      <div className="py-16 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 tracking-tight">
              Proven strategies, real results
            </h2>
            <p className="text-xl text-gray-600">Join thousands of content teams who trust Novwriter</p>
          </div>
          
          {/* Partner logos */}
          <div className="mb-16">
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8 items-center opacity-60">
              <div className="flex justify-center">
                <div className="bg-gray-100 px-6 py-4 rounded-lg">
                  <span className="font-bold text-gray-600 text-lg">Microsoft</span>
                </div>
              </div>
              <div className="flex justify-center">
                <div className="bg-gray-100 px-6 py-4 rounded-lg">
                  <span className="font-bold text-gray-600 text-lg">Salesforce</span>
                </div>
              </div>
              <div className="flex justify-center">
                <div className="bg-gray-100 px-6 py-4 rounded-lg">
                  <span className="font-bold text-gray-600 text-lg">HubSpot</span>
                </div>
              </div>
              <div className="flex justify-center">
                <div className="bg-gray-100 px-6 py-4 rounded-lg">
                  <span className="font-bold text-gray-600 text-lg">Shopify</span>
                </div>
              </div>
              <div className="flex justify-center">
                <div className="bg-gray-100 px-6 py-4 rounded-lg">
                  <span className="font-bold text-gray-600 text-lg">Zendesk</span>
                </div>
              </div>
              <div className="flex justify-center">
                <div className="bg-gray-100 px-6 py-4 rounded-lg">
                  <span className="font-bold text-gray-600 text-lg">Mailchimp</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Testimonials and metrics */}
          <div className="grid lg:grid-cols-3 gap-12 items-start">
            {/* Testimonial 1 */}
            <div className="bg-gray-50 p-8 rounded-2xl">
              <blockquote className="text-lg text-gray-700 mb-6 leading-relaxed italic">
                "Novwriter helped us increase content production by 300% while maintaining our brand voice and quality standards."
              </blockquote>
              <div className="flex items-center">
                <div className="w-12 h-12 rounded-full overflow-hidden mr-4">
                  <div className="w-full h-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                    <span className="text-white font-bold text-lg">S</span>
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Sarah Chen</p>
                  <p className="text-gray-600 text-sm">Head of Content, TechStartup</p>
                </div>
              </div>
            </div>
            
            {/* Metrics */}
            <div className="space-y-8">
              <div className="text-center">
                <div className="text-4xl font-bold text-purple-600 mb-2">85%</div>
                <p className="text-gray-700 font-medium">of SEO content now automated with Novwriter</p>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-blue-600 mb-2">10,000+</div>
                <p className="text-gray-700 font-medium">product descriptions written by Novwriter in 24 hours</p>
              </div>
            </div>
            
            {/* Testimonial 2 */}
            <div className="bg-gray-50 p-8 rounded-2xl">
              <blockquote className="text-lg text-gray-700 mb-6 leading-relaxed italic">
                "The fact-checking and citation features save our editorial team hours of verification work."
              </blockquote>
              <div className="flex items-center">
                <div className="w-12 h-12 rounded-full overflow-hidden mr-4">
                  <div className="w-full h-full bg-gradient-to-r from-green-500 to-teal-500 flex items-center justify-center">
                    <span className="text-white font-bold text-lg">M</span>
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Michael Rodriguez</p>
                  <p className="text-gray-600 text-sm">Editorial Director, MediaCorp</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enterprise-grade security blurb */}
      <div className="py-12 px-6 bg-gray-50">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
            Enterprise-grade security, quality outputs
          </h3>
          <p className="text-lg text-gray-600 mb-6">
            LLM-agnostic architecture with SOC 2 compliance, data privacy controls, and enterprise-grade security built in.
          </p>
          <div className="flex justify-center items-center space-x-6">
            <div className="flex items-center">
              <i className="fas fa-shield-alt text-green-600 mr-2"></i>
              <span className="text-sm font-medium text-gray-700">SOC 2 Certified</span>
            </div>
            <div className="flex items-center">
              <i className="fas fa-lock text-blue-600 mr-2"></i>
              <span className="text-sm font-medium text-gray-700">Data Encryption</span>
            </div>
            <div className="flex items-center">
              <i className="fas fa-user-shield text-purple-600 mr-2"></i>
              <span className="text-sm font-medium text-gray-700">Privacy Controls</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Resources grid */}
      <div className="py-16 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 tracking-tight">
              Your AI success starts here
            </h2>
            <p className="text-xl text-gray-600">Everything you need to master AI content creation</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Blog */}
            <div className="group cursor-pointer">
              <div className="bg-gradient-to-br from-purple-100 to-blue-100 rounded-2xl p-8 mb-6 group-hover:scale-105 transition-transform">
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto shadow-lg">
                  <i className="fas fa-blog text-purple-600 text-2xl"></i>
                </div>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Blog</h3>
              <p className="text-gray-600">Latest insights, tips, and best practices for AI content creation.</p>
            </div>
            
            {/* Foundations */}
            <div className="group cursor-pointer">
              <div className="bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl p-8 mb-6 group-hover:scale-105 transition-transform">
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto shadow-lg">
                  <i className="fas fa-graduation-cap text-blue-600 text-2xl"></i>
                </div>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Foundations</h3>
              <p className="text-gray-600">Comprehensive courses to get you started with Novwriter AI.</p>
            </div>
            
            {/* Customer Stories */}
            <div className="group cursor-pointer">
              <div className="bg-gradient-to-br from-green-100 to-teal-100 rounded-2xl p-8 mb-6 group-hover:scale-105 transition-transform">
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto shadow-lg">
                  <i className="fas fa-users text-green-600 text-2xl"></i>
                </div>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Customer Stories</h3>
              <p className="text-gray-600">Real success stories from teams using Novwriter AI.</p>
            </div>
            
            {/* Get Support */}
            <div className="group cursor-pointer">
              <div className="bg-gradient-to-br from-orange-100 to-red-100 rounded-2xl p-8 mb-6 group-hover:scale-105 transition-transform">
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto shadow-lg">
                  <i className="fas fa-life-ring text-orange-600 text-2xl"></i>
                </div>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Get Support</h3>
              <p className="text-gray-600">24/7 support from our team of AI and content experts.</p>
            </div>
            
            {/* Connect with community */}
            <div className="group cursor-pointer">
              <div className="bg-gradient-to-br from-pink-100 to-purple-100 rounded-2xl p-8 mb-6 group-hover:scale-105 transition-transform">
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto shadow-lg">
                  <i className="fas fa-comments text-pink-600 text-2xl"></i>
                </div>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Connect with community</h3>
              <p className="text-gray-600">Join thousands of content creators in our active community.</p>
            </div>
            
            {/* Knowledge Center */}
            <div className="group cursor-pointer">
              <div className="bg-gradient-to-br from-indigo-100 to-purple-100 rounded-2xl p-8 mb-6 group-hover:scale-105 transition-transform">
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto shadow-lg">
                  <i className="fas fa-book text-indigo-600 text-2xl"></i>
                </div>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Knowledge Center</h3>
              <p className="text-gray-600">Comprehensive documentation and tutorials for all features.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Final CTA - Get started with Novwriter today */}
      <div className="py-20 px-6 bg-gradient-to-br from-purple-600 to-blue-600 text-white relative overflow-hidden">
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">
            Get started with Novwriter today
          </h2>
          <p className="text-xl mb-8 opacity-90 leading-relaxed">
            Join thousands of content teams who've transformed their workflow with AI.
          </p>
          
          {/* CTA Button */}
          <div className="mb-8">
            <button className="bg-white text-purple-600 px-10 py-5 rounded-xl text-xl font-bold hover:bg-gray-100 transition-all transform hover:scale-105 shadow-2xl">
              Start creating with Novwriter today
            </button>
          </div>
          
          {/* Supporting avatars */}
          <div className="flex justify-center items-center space-x-4 opacity-80">
            <div className="flex -space-x-2">
              <div className="w-10 h-10 bg-gradient-to-r from-pink-400 to-red-400 rounded-full border-2 border-white flex items-center justify-center">
                <span className="text-white font-semibold text-sm">A</span>
              </div>
              <div className="w-10 h-10 bg-gradient-to-r from-blue-400 to-indigo-400 rounded-full border-2 border-white flex items-center justify-center">
                <span className="text-white font-semibold text-sm">M</span>
              </div>
              <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-teal-400 rounded-full border-2 border-white flex items-center justify-center">
                <span className="text-white font-semibold text-sm">S</span>
              </div>
              <div className="w-10 h-10 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full border-2 border-white flex items-center justify-center">
                <span className="text-white font-semibold text-sm">J</span>
              </div>
            </div>
            <p className="text-sm opacity-90 ml-4">Join 10,000+ content creators</p>
          </div>
        </div>
        
        {/* Background decorative elements */}
        <div className="absolute top-10 left-10 w-20 h-20 bg-white opacity-10 rounded-full animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-16 h-16 bg-white opacity-10 rounded-full animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 right-20 w-8 h-8 bg-white opacity-10 rounded-full animate-pulse delay-500"></div>
      </div>

      {/* Footer */}
      <footer className="py-12 px-6 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">N</span>
                </div>
                <span className="text-xl font-bold">Novwriter AI</span>
              </div>
              <p className="text-gray-400">Advanced AI content generation for the modern web.</p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Status</a></li>
              </ul>
            </div>
          </div>
          
          <hr className="my-8 border-gray-800" />
          
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400">© 2024 Novwriter AI. All rights reserved.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="text-gray-400 hover:text-white transition-colors">Terms of Service</a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">Data Compliance</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
})

// API Routes for AI Content Generation
app.post('/api/generate-content', async (c) => {
  try {
    const { prompt, model, apiKey, contentType } = await c.req.json()
    
    if (!prompt || !model || !apiKey) {
      return c.json({ error: 'Missing required fields' }, 400)
    }

    let apiUrl: string
    let headers: Record<string, string>
    let body: any

    // Configure API request based on model
    switch (model) {
      case 'openai':
        apiUrl = 'https://api.openai.com/v1/chat/completions'
        headers = {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
        body = {
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: `You are an expert content writer. Generate ${contentType || 'blog'} content that is SEO-optimized, engaging, and well-structured. Include proper headings, meta descriptions, and key points.`
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          max_tokens: 2000,
          temperature: 0.7
        }
        break
        
      case 'anthropic':
        apiUrl = 'https://api.anthropic.com/v1/messages'
        headers = {
          'x-api-key': apiKey,
          'Content-Type': 'application/json',
          'anthropic-version': '2023-06-01'
        }
        body = {
          model: 'claude-3-haiku-20240307',
          max_tokens: 2000,
          messages: [
            {
              role: 'user',
              content: `As an expert content writer, generate ${contentType || 'blog'} content for: ${prompt}. Make it SEO-optimized, engaging, and well-structured with proper headings and key points.`
            }
          ]
        }
        break
        
      default:
        return c.json({ error: 'Unsupported model' }, 400)
    }

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(body)
    })

    if (!response.ok) {
      const error = await response.text()
      return c.json({ error: `API Error: ${error}` }, response.status)
    }

    const data = await response.json()
    let content: string

    // Extract content based on model response format
    if (model === 'openai') {
      content = data.choices?.[0]?.message?.content || 'No content generated'
    } else if (model === 'anthropic') {
      content = data.content?.[0]?.text || 'No content generated'
    } else {
      content = 'Unknown response format'
    }

    return c.json({ 
      success: true, 
      content,
      model,
      contentType: contentType || 'blog'
    })
    
  } catch (error) {
    console.error('Content generation error:', error)
    return c.json({ error: 'Internal server error' }, 500)
  }
})

// API route to test API keys
app.post('/api/test-api-key', async (c) => {
  try {
    const { model, apiKey } = await c.req.json()
    
    if (!model || !apiKey) {
      return c.json({ error: 'Missing model or API key' }, 400)
    }

    let apiUrl: string
    let headers: Record<string, string>
    let body: any

    switch (model) {
      case 'openai':
        apiUrl = 'https://api.openai.com/v1/models'
        headers = { 'Authorization': `Bearer ${apiKey}` }
        break
        
      case 'anthropic':
        apiUrl = 'https://api.anthropic.com/v1/messages'
        headers = {
          'x-api-key': apiKey,
          'Content-Type': 'application/json',
          'anthropic-version': '2023-06-01'
        }
        body = {
          model: 'claude-3-haiku-20240307',
          max_tokens: 10,
          messages: [{ role: 'user', content: 'Test' }]
        }
        break
        
      default:
        return c.json({ error: 'Unsupported model' }, 400)
    }

    const response = await fetch(apiUrl, {
      method: model === 'openai' ? 'GET' : 'POST',
      headers,
      ...(body && { body: JSON.stringify(body) })
    })

    if (response.ok) {
      return c.json({ success: true, message: 'API key is valid' })
    } else {
      return c.json({ success: false, message: 'API key is invalid' }, 401)
    }
    
  } catch (error) {
    return c.json({ success: false, message: 'Failed to test API key' }, 500)
  }
})

export default app
