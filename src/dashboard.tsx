// Dashboard interface components for Novwriter AI
import type { User, DashboardStats, ChartData } from './types';

// Dashboard Layout Component
export function DashboardLayout({ user, children }: { user: User; children: any }) {
  return (
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Dashboard - Novwriter AI</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet" />
        <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
        <style>{`
          .sidebar-menu-item:hover { background-color: rgba(75, 85, 99, 0.1); }
          .active-menu-item { background-color: rgba(59, 130, 246, 0.1); color: #3b82f6; }
          .chart-container { position: relative; height: 200px; }
        `}</style>
      </head>
      <body class="bg-gray-50 font-sans">
        <div class="flex h-screen overflow-hidden">
          {/* Sidebar */}
          <div class="w-64 bg-white border-r border-gray-200 flex-shrink-0 overflow-y-auto">
            {/* Logo */}
            <div class="flex items-center px-6 py-4 border-b border-gray-200">
              <div class="w-8 h-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg flex items-center justify-center mr-3">
                <span class="text-white font-bold text-lg">N</span>
              </div>
              <span class="text-lg font-semibold text-gray-900">Novwriter AI</span>
            </div>

            {/* Navigation Menu */}
            <nav class="px-4 py-6 space-y-2">
              <a href="/dashboard" class="sidebar-menu-item active-menu-item flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors">
                <i class="fas fa-tachometer-alt w-5 h-5 mr-3"></i>
                Dashboard
              </a>
              
              {/* NEW: 1-Click Wizard Module */}
              <a href="/dashboard/wizard" class="sidebar-menu-item flex items-center px-4 py-3 text-sm font-medium text-gray-700 rounded-lg transition-colors hover:bg-purple-50 hover:text-purple-700">
                <i class="fas fa-magic w-5 h-5 mr-3"></i>
                <span class="flex-1">1-Click Wizard</span>
                <span class="bg-purple-100 text-purple-800 text-xs px-2 py-0.5 rounded-full font-medium">NEW</span>
              </a>
              
              <a href="/dashboard/projects" class="sidebar-menu-item flex items-center px-4 py-3 text-sm font-medium text-gray-700 rounded-lg transition-colors">
                <i class="fas fa-project-diagram w-5 h-5 mr-3"></i>
                Projects
              </a>

              <a href="/dashboard/content" class="sidebar-menu-item flex items-center px-4 py-3 text-sm font-medium text-gray-700 rounded-lg transition-colors">
                <i class="fas fa-file-alt w-5 h-5 mr-3"></i>
                Content Jobs
              </a>

              <a href="/dashboard/templates" class="sidebar-menu-item flex items-center px-4 py-3 text-sm font-medium text-gray-700 rounded-lg transition-colors">
                <i class="fas fa-layer-group w-5 h-5 mr-3"></i>
                Templates
              </a>

              <a href="/dashboard/integrations" class="sidebar-menu-item flex items-center px-4 py-3 text-sm font-medium text-gray-700 rounded-lg transition-colors">
                <i class="fas fa-plug w-5 h-5 mr-3"></i>
                Integrations
              </a>

              <a href="/dashboard/analytics" class="sidebar-menu-item flex items-center px-4 py-3 text-sm font-medium text-gray-700 rounded-lg transition-colors">
                <i class="fas fa-chart-bar w-5 h-5 mr-3"></i>
                Analytics
              </a>

              <a href="/dashboard/billing" class="sidebar-menu-item flex items-center px-4 py-3 text-sm font-medium text-gray-700 rounded-lg transition-colors">
                <i class="fas fa-credit-card w-5 h-5 mr-3"></i>
                Billing
              </a>

              <div class="border-t border-gray-200 my-4"></div>

              <a href="/dashboard/settings" class="sidebar-menu-item flex items-center px-4 py-3 text-sm font-medium text-gray-700 rounded-lg transition-colors">
                <i class="fas fa-cog w-5 h-5 mr-3"></i>
                Settings
              </a>

              <a href="/dashboard/help" class="sidebar-menu-item flex items-center px-4 py-3 text-sm font-medium text-gray-700 rounded-lg transition-colors">
                <i class="fas fa-question-circle w-5 h-5 mr-3"></i>
                Help & Support
              </a>
            </nav>
          </div>

          {/* Main Content */}
          <div class="flex-1 flex flex-col overflow-hidden">
            {/* Top Header */}
            <header class="bg-white border-b border-gray-200 px-6 py-4">
              <div class="flex items-center justify-between">
                <div>
                  <h1 class="text-2xl font-semibold text-gray-900">Dashboard</h1>
                  <p class="text-sm text-gray-500 mt-1">Monitor your content creation performance</p>
                </div>

                <div class="flex items-center space-x-4">
                  {/* Search */}
                  <div class="relative">
                    <input 
                      type="text" 
                      placeholder="Type here..."
                      class="w-64 pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                    />
                    <i class="fas fa-search absolute left-3 top-3.5 text-gray-400"></i>
                  </div>

                  {/* Notifications */}
                  <button class="p-2 text-gray-400 hover:text-gray-600 relative">
                    <i class="fas fa-bell text-lg"></i>
                    <span class="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
                  </button>

                  {/* User Menu */}
                  <div class="flex items-center space-x-3">
                    <div class="text-right">
                      <p class="text-sm font-medium text-gray-900">{user.first_name} {user.last_name}</p>
                      <p class="text-xs text-gray-500 capitalize">{user.subscription_tier} Plan</p>
                    </div>
                    <div class="w-8 h-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center">
                      <span class="text-white font-medium text-sm">{user.first_name[0]}</span>
                    </div>
                    <button class="text-gray-400 hover:text-gray-600">
                      <i class="fas fa-chevron-down"></i>
                    </button>
                  </div>
                </div>
              </div>
            </header>

            {/* Page Content */}
            <main class="flex-1 overflow-y-auto p-6">
              {children}
            </main>
          </div>
        </div>

        {/* Dashboard JavaScript */}
        <script>{`
          // Initialize charts when page loads
          document.addEventListener('DOMContentLoaded', function() {
            initializeCharts();
          });

          function initializeCharts() {
            // Website Views Chart
            const websiteViewsCtx = document.getElementById('websiteViewsChart');
            if (websiteViewsCtx) {
              new Chart(websiteViewsCtx, {
                type: 'bar',
                data: {
                  labels: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
                  datasets: [{
                    data: [100, 85, 60, 75, 120, 140, 90],
                    backgroundColor: '#10b981',
                    borderRadius: 4,
                    barThickness: 20
                  }]
                },
                options: {
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    y: { display: false, beginAtZero: true },
                    x: { display: true, grid: { display: false }, ticks: { color: '#9ca3af' } }
                  }
                }
              });
            }

            // Daily Sales Chart
            const dailySalesCtx = document.getElementById('dailySalesChart');
            if (dailySalesCtx) {
              new Chart(dailySalesCtx, {
                type: 'line',
                data: {
                  labels: ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                  datasets: [{
                    data: [350, 400, 300, 500, 420, 600, 350, 560, 450],
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    fill: true,
                    tension: 0.4,
                    pointRadius: 0
                  }]
                },
                options: {
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    y: { display: false, beginAtZero: true },
                    x: { display: true, grid: { display: false }, ticks: { color: '#9ca3af' } }
                  }
                }
              });
            }

            // Completed Tasks Chart
            const completedTasksCtx = document.getElementById('completedTasksChart');
            if (completedTasksCtx) {
              new Chart(completedTasksCtx, {
                type: 'line',
                data: {
                  labels: ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                  datasets: [{
                    data: [200, 450, 300, 220, 500, 250, 400, 230, 500],
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    fill: true,
                    tension: 0.4,
                    pointRadius: 0
                  }]
                },
                options: {
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    y: { display: false, beginAtZero: true },
                    x: { display: true, grid: { display: false }, ticks: { color: '#9ca3af' } }
                  }
                }
              });
            }
          }
        `}</script>
      </body>
    </html>
  );
}

// Dashboard Main Content
export function DashboardMain({ stats, chartData }: { stats: DashboardStats; chartData: ChartData }) {
  return (
    <div class="space-y-6">
      {/* KPI Cards Row */}
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Today's Money */}
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-500 mb-1">Today's Money</p>
              <h3 class="text-2xl font-bold text-gray-900">${stats.todaysMoney.value.toLocaleString()}</h3>
              <div class="flex items-center mt-2">
                <span class={`text-sm font-medium ${stats.todaysMoney.changeType === 'increase' ? 'text-green-600' : 'text-red-600'}`}>
                  {stats.todaysMoney.changeType === 'increase' ? '+' : ''}{stats.todaysMoney.change}% than last week
                </span>
              </div>
            </div>
            <div class="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
              <i class="fas fa-wallet text-white"></i>
            </div>
          </div>
        </div>

        {/* Today's Users */}
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-500 mb-1">Today's Users</p>
              <h3 class="text-2xl font-bold text-gray-900">{stats.todaysUsers.value.toLocaleString()}</h3>
              <div class="flex items-center mt-2">
                <span class={`text-sm font-medium ${stats.todaysUsers.changeType === 'increase' ? 'text-green-600' : 'text-red-600'}`}>
                  {stats.todaysUsers.changeType === 'increase' ? '+' : ''}{stats.todaysUsers.change}% than last month
                </span>
              </div>
            </div>
            <div class="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
              <i class="fas fa-users text-white"></i>
            </div>
          </div>
        </div>

        {/* New Clients */}
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-500 mb-1">New Clients</p>
              <h3 class="text-2xl font-bold text-gray-900">{stats.newClients.value.toLocaleString()}</h3>
              <div class="flex items-center mt-2">
                <span class={`text-sm font-medium ${stats.newClients.changeType === 'increase' ? 'text-green-600' : 'text-red-600'}`}>
                  {stats.newClients.changeType === 'increase' ? '+' : ''}{stats.newClients.change}% than yesterday
                </span>
              </div>
            </div>
            <div class="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center">
              <i class="fas fa-user-plus text-white"></i>
            </div>
          </div>
        </div>

        {/* Sales */}
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-500 mb-1">Sales</p>
              <h3 class="text-2xl font-bold text-gray-900">${stats.sales.value.toLocaleString()}</h3>
              <div class="flex items-center mt-2">
                <span class={`text-sm font-medium ${stats.sales.changeType === 'increase' ? 'text-green-600' : 'text-red-600'}`}>
                  {stats.sales.changeType === 'increase' ? '+' : ''}{stats.sales.change}% than yesterday
                </span>
              </div>
            </div>
            <div class="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
              <i class="fas fa-chart-line text-white"></i>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Website Views */}
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div class="flex items-center justify-between mb-4">
            <h4 class="text-lg font-semibold text-gray-900">Website Views</h4>
            <span class="text-sm text-gray-500">Last Campaign Performance</span>
          </div>
          <div class="chart-container mb-4">
            <canvas id="websiteViewsChart"></canvas>
          </div>
          <p class="text-sm text-gray-500">
            <i class="fas fa-clock mr-1"></i>
            campaign sent 2 days ago
          </p>
        </div>

        {/* Daily Sales */}
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div class="flex items-center justify-between mb-4">
            <h4 class="text-lg font-semibold text-gray-900">Daily Sales</h4>
            <span class="text-sm text-gray-500">(+15%) increase in today sales.</span>
          </div>
          <div class="chart-container mb-4">
            <canvas id="dailySalesChart"></canvas>
          </div>
          <p class="text-sm text-gray-500">
            <i class="fas fa-clock mr-1"></i>
            updated 4 min ago
          </p>
        </div>

        {/* Completed Tasks */}
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div class="flex items-center justify-between mb-4">
            <h4 class="text-lg font-semibold text-gray-900">Completed Tasks</h4>
            <span class="text-sm text-gray-500">Last Campaign Performance</span>
          </div>
          <div class="chart-container mb-4">
            <canvas id="completedTasksChart"></canvas>
          </div>
          <p class="text-sm text-gray-500">
            <i class="fas fa-clock mr-1"></i>
            just updated
          </p>
        </div>
      </div>

      {/* Bottom Row - Projects and Orders */}
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Projects */}
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div class="flex items-center justify-between mb-6">
            <h4 class="text-lg font-semibold text-gray-900">Projects</h4>
            <div class="flex items-center space-x-2">
              <span class="text-sm text-blue-600 font-medium">30 done this month</span>
              <button class="text-gray-400 hover:text-gray-600">
                <i class="fas fa-ellipsis-h"></i>
              </button>
            </div>
          </div>

          <div class="space-y-4">
            <div class="flex items-center space-x-4">
              <div class="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <i class="fas fa-code text-purple-600 text-sm"></i>
              </div>
              <div class="flex-1">
                <h5 class="font-medium text-gray-900">Material UI Version</h5>
                <p class="text-sm text-gray-500">COMPANIES</p>
              </div>
              <div class="text-right">
                <span class="text-sm font-medium text-gray-900">$2,500</span>
                <div class="w-16 h-1 bg-gray-200 rounded-full mt-1">
                  <div class="w-3/4 h-1 bg-blue-500 rounded-full"></div>
                </div>
              </div>
            </div>

            <div class="flex items-center space-x-4">
              <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <i class="fas fa-chart-line text-blue-600 text-sm"></i>
              </div>
              <div class="flex-1">
                <h5 class="font-medium text-gray-900">Add Progress Track</h5>
                <p class="text-sm text-gray-500">WORKING</p>
              </div>
              <div class="text-right">
                <span class="text-sm font-medium text-gray-900">$5,000</span>
                <div class="w-16 h-1 bg-gray-200 rounded-full mt-1">
                  <div class="w-1/2 h-1 bg-blue-500 rounded-full"></div>
                </div>
              </div>
            </div>

            <div class="flex items-center space-x-4">
              <div class="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                <i class="fas fa-exclamation-triangle text-red-600 text-sm"></i>
              </div>
              <div class="flex-1">
                <h5 class="font-medium text-gray-900">Fix Platform Errors</h5>
                <p class="text-sm text-gray-500">NOT STARTED</p>
              </div>
              <div class="text-right">
                <span class="text-sm font-medium text-gray-900">Not Set</span>
                <div class="w-16 h-1 bg-gray-200 rounded-full mt-1">
                  <div class="w-1/4 h-1 bg-red-500 rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Orders Overview */}
        <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div class="flex items-center justify-between mb-6">
            <h4 class="text-lg font-semibold text-gray-900">Orders Overview</h4>
            <div class="flex items-center space-x-2">
              <span class="text-sm text-green-600 font-medium">+24% this month</span>
              <i class="fas fa-arrow-up text-green-600 text-xs"></i>
            </div>
          </div>

          <div class="space-y-4">
            <div class="flex items-center space-x-4">
              <div class="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <i class="fas fa-bell text-green-600 text-sm"></i>
              </div>
              <div class="flex-1">
                <h5 class="font-medium text-gray-900">$2400, Design changes</h5>
                <p class="text-sm text-gray-500">22 DEC 7:20 PM</p>
              </div>
            </div>

            <div class="flex items-center space-x-4">
              <div class="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                <i class="fas fa-times text-red-600 text-sm"></i>
              </div>
              <div class="flex-1">
                <h5 class="font-medium text-gray-900">New order #1832412</h5>
                <p class="text-sm text-gray-500">21 DEC 11 PM</p>
              </div>
            </div>

            <div class="flex items-center space-x-4">
              <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <i class="fas fa-shopping-cart text-blue-600 text-sm"></i>
              </div>
              <div class="flex-1">
                <h5 class="font-medium text-gray-900">Server payments for April</h5>
                <p class="text-sm text-gray-500">21 DEC 9:34 PM</p>
              </div>
            </div>

            <div class="flex items-center space-x-4">
              <div class="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                <i class="fas fa-credit-card text-orange-600 text-sm"></i>
              </div>
              <div class="flex-1">
                <h5 class="font-medium text-gray-900">New card added for order #4395133</h5>
                <p class="text-sm text-gray-500">20 DEC 2:20 AM</p>
              </div>
            </div>

            <div class="flex items-center space-x-4">
              <div class="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <i class="fas fa-key text-purple-600 text-sm"></i>
              </div>
              <div class="flex-1">
                <h5 class="font-medium text-gray-900">Unlock packages for development</h5>
                <p class="text-sm text-gray-500">18 DEC 4:54 AM</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}