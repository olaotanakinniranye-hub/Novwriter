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

      {/* Why Novwriter AI Section */}
      <div className="py-20 px-6 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Why Novwriter AI?
            </h2>
            <p className="text-xl text-gray-600">Unlimited Possibilities, Zero Bottlenecks.</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-brain text-blue-600 text-xl"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Multi-Model AI Engine</h3>
              <p className="text-gray-600">Access APIs from OpenAI, Anthropic, Google, and more, routed intelligently for best results.</p>
            </div>
            
            <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-rocket text-purple-600 text-xl"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Scalable Content Production</h3>
              <p className="text-gray-600">Generate one blog or 1,000 landing pages in a single workflow.</p>
            </div>
            
            <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-check-circle text-green-600 text-xl"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Fact-Checking & Citations</h3>
              <p className="text-gray-600">No more hallucinations—Novwriter AI gives you trusted sources and freshness checks.</p>
            </div>
            
            <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-search text-orange-600 text-xl"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Global SEO Power</h3>
              <p className="text-gray-600">Local SEO matrices, programmatic SEO, and keyword-driven blueprints.</p>
            </div>
            
            <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-shield-alt text-indigo-600 text-xl"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Enterprise Ready</h3>
              <p className="text-gray-600">SSO, audit trails, role-based workflows, and compliance controls.</p>
            </div>
            
            <div className="bg-white p-8 rounded-xl shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
                <i className="fas fa-cogs text-red-600 text-xl"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">API Integration</h3>
              <p className="text-gray-600">Use your own API keys for complete control and unlimited usage.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Core Features Section */}
      <div id="features" className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Core Features
            </h2>
            <p className="text-xl text-gray-600">Everything you need to create outstanding content</p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-12">
            {/* AI Content Generation */}
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 p-8 rounded-2xl">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mr-4">
                  <i className="fas fa-edit text-white text-xl"></i>
                </div>
                <h3 className="text-2xl font-bold text-gray-900">AI Content Generation</h3>
              </div>
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-center"><i className="fas fa-check text-blue-600 mr-3"></i>1-Click Blog Writer</li>
                <li className="flex items-center"><i className="fas fa-check text-blue-600 mr-3"></i>SEO Blog Writer with SERP Analysis</li>
                <li className="flex items-center"><i className="fas fa-check text-blue-600 mr-3"></i>Bulk Blog Writer (up to 1,000 posts)</li>
                <li className="flex items-center"><i className="fas fa-check text-blue-600 mr-3"></i>Local SEO Matrix (services × locations)</li>
                <li className="flex items-center"><i className="fas fa-check text-blue-600 mr-3"></i>Product Roundups & Comparisons</li>
                <li className="flex items-center"><i className="fas fa-check text-blue-600 mr-3"></i>Rewrite & Refresh existing content</li>
              </ul>
            </div>
            
            {/* SEO & Research */}
            <div className="bg-gradient-to-br from-green-50 to-blue-50 p-8 rounded-2xl">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center mr-4">
                  <i className="fas fa-search text-white text-xl"></i>
                </div>
                <h3 className="text-2xl font-bold text-gray-900">SEO & Research Intelligence</h3>
              </div>
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-center"><i className="fas fa-check text-green-600 mr-3"></i>SERP Analyzer & Competitor Insights</li>
                <li className="flex items-center"><i className="fas fa-check text-green-600 mr-3"></i>Entity Coverage & Keyword Mapping</li>
                <li className="flex items-center"><i className="fas fa-check text-green-600 mr-3"></i>Schema Markup Generator</li>
                <li className="flex items-center"><i className="fas fa-check text-green-600 mr-3"></i>Topical Authority Planner</li>
              </ul>
            </div>
            
            {/* Fact-Checking */}
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-8 rounded-2xl">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center mr-4">
                  <i className="fas fa-shield-alt text-white text-xl"></i>
                </div>
                <h3 className="text-2xl font-bold text-gray-900">Fact-Checking & Governance</h3>
              </div>
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-center"><i className="fas fa-check text-purple-600 mr-3"></i>Inline citations with trusted sources</li>
                <li className="flex items-center"><i className="fas fa-check text-purple-600 mr-3"></i>Plagiarism checks</li>
                <li className="flex items-center"><i className="fas fa-check text-purple-600 mr-3"></i>Freshness alerts for stats & references</li>
                <li className="flex items-center"><i className="fas fa-check text-purple-600 mr-3"></i>Brand voice controls & style guardrails</li>
              </ul>
            </div>
            
            {/* Publishing */}
            <div className="bg-gradient-to-br from-orange-50 to-red-50 p-8 rounded-2xl">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-orange-600 rounded-lg flex items-center justify-center mr-4">
                  <i className="fas fa-upload text-white text-xl"></i>
                </div>
                <h3 className="text-2xl font-bold text-gray-900">Publishing & Workflow</h3>
              </div>
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-center"><i className="fas fa-check text-orange-600 mr-3"></i>Connect to WordPress, Webflow, Shopify, Ghost & more</li>
                <li className="flex items-center"><i className="fas fa-check text-orange-600 mr-3"></i>Editorial calendar with scheduling & queues</li>
                <li className="flex items-center"><i className="fas fa-check text-orange-600 mr-3"></i>Collaborative editor with comments & tracked changes</li>
                <li className="flex items-center"><i className="fas fa-check text-orange-600 mr-3"></i>Multi-workspace setup for agencies & enterprises</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* How It Works Section */}
      <div className="py-20 px-6 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600">Simple workflow, powerful results</p>
          </div>
          
          <div className="grid md:grid-cols-5 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold text-xl">1</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Enter Brief</h3>
              <p className="text-gray-600 text-sm">Enter your brief or keywords → AI outlines optimized for SERP</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold text-xl">2</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Generate</h3>
              <p className="text-gray-600 text-sm">Generate drafts in minutes → Brand voice & citation controls applied</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold text-xl">3</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Collaborate</h3>
              <p className="text-gray-600 text-sm">Collaborate & approve → Editors, reviewers, and clients in one platform</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold text-xl">4</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Publish</h3>
              <p className="text-gray-600 text-sm">Publish anywhere → WordPress, Shopify, HubSpot, Google Docs, or custom CMS</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold text-xl">5</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Track</h3>
              <p className="text-gray-600 text-sm">Track results → Indexation, rankings, and performance dashboards</p>
            </div>
          </div>
          
          <div className="text-center mt-12">
            <button className="bg-blue-600 text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-all transform hover:scale-105 shadow-lg">
              Get Started in Minutes →
            </button>
          </div>
        </div>
      </div>

      {/* Who Is It For Section */}
      <div className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Who Is It For?
            </h2>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center p-6">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-users text-blue-600 text-2xl"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Agencies</h3>
              <p className="text-gray-600">Manage multiple clients, scale Local SEO, and ensure brand consistency.</p>
            </div>
            
            <div className="text-center p-6">
              <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-building text-purple-600 text-2xl"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Enterprises</h3>
              <p className="text-gray-600">Workflow approvals, governance, and compliance for content at scale.</p>
            </div>
            
            <div className="text-center p-6">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-user-edit text-green-600 text-2xl"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">Marketers & Bloggers</h3>
              <p className="text-gray-600">Quickly generate blog posts, product reviews, and repurposed content.</p>
            </div>
            
            <div className="text-center p-6">
              <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-shopping-cart text-orange-600 text-2xl"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">E-commerce Stores</h3>
              <p className="text-gray-600">Product roundups, descriptions, and comparison pages that convert.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Testimonials Section */}
      <div className="py-20 px-6 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              What Our Users Say
            </h2>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white p-8 rounded-2xl shadow-sm">
              <div className="flex items-center mb-4">
                {[...Array(5)].map((_, i) => (
                  <i key={i} className="fas fa-star text-yellow-400"></i>
                ))}
              </div>
              <p className="text-gray-700 text-lg mb-6 italic">
                "Novwriter AI helped us create over 500 local SEO pages in days, not months—fully optimized and ready to rank."
              </p>
              <div className="flex items-center">
                <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center mr-4">
                  <span className="text-white font-bold">A</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Agency Owner</p>
                  <p className="text-gray-600 text-sm">Digital Marketing Agency</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-8 rounded-2xl shadow-sm">
              <div className="flex items-center mb-4">
                {[...Array(5)].map((_, i) => (
                  <i key={i} className="fas fa-star text-yellow-400"></i>
                ))}
              </div>
              <p className="text-gray-700 text-lg mb-6 italic">
                "Finally an AI writer that cites its sources and respects brand guidelines."
              </p>
              <div className="flex items-center">
                <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center mr-4">
                  <span className="text-white font-bold">E</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">Enterprise Content Manager</p>
                  <p className="text-gray-600 text-sm">Fortune 500 Company</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing Section */}
      <div id="pricing" className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Transparent Pricing
            </h2>
            <p className="text-xl text-gray-600">Choose the plan that fits your needs</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Starter */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border hover:border-blue-500 transition-all">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Starter</h3>
              <p className="text-gray-600 mb-6">Solo creators</p>
              <div className="mb-6">
                <span className="text-4xl font-bold text-gray-900">$29</span>
                <span className="text-gray-600">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center text-gray-700">
                  <i className="fas fa-check text-green-600 mr-3"></i>1 seat
                </li>
                <li className="flex items-center text-gray-700">
                  <i className="fas fa-check text-green-600 mr-3"></i>Core features
                </li>
                <li className="flex items-center text-gray-700">
                  <i className="fas fa-check text-green-600 mr-3"></i>Basic support
                </li>
              </ul>
              <button className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors">
                Start Free Trial
              </button>
            </div>
            
            {/* Growth */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border-2 border-blue-500 relative">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <span className="bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-semibold">Most Popular</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Growth</h3>
              <p className="text-gray-600 mb-6">Agencies</p>
              <div className="mb-6">
                <span className="text-4xl font-bold text-gray-900">$99</span>
                <span className="text-gray-600">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center text-gray-700">
                  <i className="fas fa-check text-green-600 mr-3"></i>Multiple seats
                </li>
                <li className="flex items-center text-gray-700">
                  <i className="fas fa-check text-green-600 mr-3"></i>Bulk writing
                </li>
                <li className="flex items-center text-gray-700">
                  <i className="fas fa-check text-green-600 mr-3"></i>Plagiarism credits
                </li>
                <li className="flex items-center text-gray-700">
                  <i className="fas fa-check text-green-600 mr-3"></i>Priority support
                </li>
              </ul>
              <button className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors">
                Start Free Trial
              </button>
            </div>
            
            {/* Business */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border hover:border-blue-500 transition-all">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Business</h3>
              <p className="text-gray-600 mb-6">Enterprises</p>
              <div className="mb-6">
                <span className="text-4xl font-bold text-gray-900">$299</span>
                <span className="text-gray-600">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center text-gray-700">
                  <i className="fas fa-check text-green-600 mr-3"></i>SSO integration
                </li>
                <li className="flex items-center text-gray-700">
                  <i className="fas fa-check text-green-600 mr-3"></i>Approval workflows
                </li>
                <li className="flex items-center text-gray-700">
                  <i className="fas fa-check text-green-600 mr-3"></i>Advanced analytics
                </li>
                <li className="flex items-center text-gray-700">
                  <i className="fas fa-check text-green-600 mr-3"></i>Dedicated support
                </li>
              </ul>
              <button className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors">
                Contact Sales
              </button>
            </div>
            
            {/* Custom */}
            <div className="bg-gradient-to-br from-purple-50 to-blue-50 p-8 rounded-2xl border hover:border-purple-500 transition-all">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Custom</h3>
              <p className="text-gray-600 mb-6">White-label</p>
              <div className="mb-6">
                <span className="text-4xl font-bold text-gray-900">Custom</span>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center text-gray-700">
                  <i className="fas fa-check text-purple-600 mr-3"></i>White-label solution
                </li>
                <li className="flex items-center text-gray-700">
                  <i className="fas fa-check text-purple-600 mr-3"></i>Dedicated deployment
                </li>
                <li className="flex items-center text-gray-700">
                  <i className="fas fa-check text-purple-600 mr-3"></i>Custom integrations
                </li>
                <li className="flex items-center text-gray-700">
                  <i className="fas fa-check text-purple-600 mr-3"></i>24/7 support
                </li>
              </ul>
              <button className="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 transition-colors">
                Contact Sales
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Final CTA */}
      <div className="py-20 px-6 bg-gradient-to-br from-blue-600 to-purple-600 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Your Content Pipeline, Reinvented.
          </h2>
          <p className="text-xl mb-8 opacity-90">
            From blogs to entire content strategies—Novwriter AI empowers you to write, optimize, and publish with precision.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="bg-white text-blue-600 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-100 transition-all transform hover:scale-105">
              Start Free Trial
            </button>
            <button className="border-2 border-white text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-white hover:text-blue-600 transition-all">
              Book a Demo
            </button>
          </div>
        </div>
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
