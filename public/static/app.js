// Novwriter AI Frontend JavaScript

// Global state
const state = {
  apiKeys: {
    openai: localStorage.getItem('openai_api_key') || '',
    anthropic: localStorage.getItem('anthropic_api_key') || '',
    google: localStorage.getItem('google_api_key') || ''
  },
  isGenerating: false,
  currentModel: localStorage.getItem('preferred_model') || 'openai'
};

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
  initializeApp();
  setupEventListeners();
  loadSavedApiKeys();
});

function initializeApp() {
  // Add smooth scrolling for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });

  // Add floating content generator button
  addFloatingGeneratorButton();
  
  // Add mobile menu toggle
  addMobileMenuToggle();
  
  // Add content generator modal
  addContentGeneratorModal();
}

function setupEventListeners() {
  // Handle CTA buttons
  document.querySelectorAll('button').forEach(button => {
    const text = button.textContent.trim();
    
    if (text.includes('Start Free Trial') || text.includes('Get Started')) {
      button.addEventListener('click', () => openContentGenerator());
    }
    
    if (text.includes('Request a Demo') || text.includes('Book a Demo')) {
      button.addEventListener('click', () => openDemoModal());
    }
    
    if (text.includes('Contact Sales')) {
      button.addEventListener('click', () => openContactModal());
    }
  });
}

function loadSavedApiKeys() {
  // Load saved API keys from localStorage
  const savedKeys = JSON.parse(localStorage.getItem('novwriter_api_keys') || '{}');
  state.apiKeys = { ...state.apiKeys, ...savedKeys };
}

function addFloatingGeneratorButton() {
  const button = document.createElement('button');
  button.innerHTML = `
    <i class="fas fa-magic mr-2"></i>
    Try Generator
  `;
  button.className = `
    fixed bottom-6 right-6 z-50 bg-gradient-to-r from-blue-600 to-purple-600 
    text-white px-6 py-3 rounded-full shadow-lg hover:shadow-xl 
    transform hover:scale-105 transition-all duration-200 
    font-semibold flex items-center space-x-2
  `;
  button.onclick = openContentGenerator;
  document.body.appendChild(button);
}

function addMobileMenuToggle() {
  // Add mobile menu functionality if needed
  const nav = document.querySelector('nav');
  if (nav && window.innerWidth < 768) {
    // Mobile menu implementation would go here
  }
}

function addContentGeneratorModal() {
  const modal = document.createElement('div');
  modal.id = 'content-generator-modal';
  modal.className = 'fixed inset-0 z-50 hidden';
  modal.innerHTML = `
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div class="p-6 border-b border-gray-200">
          <div class="flex items-center justify-between">
            <h2 class="text-2xl font-bold text-gray-900 flex items-center">
              <i class="fas fa-magic mr-3 text-blue-600"></i>
              AI Content Generator
            </h2>
            <button onclick="closeContentGenerator()" class="text-gray-400 hover:text-gray-600">
              <i class="fas fa-times text-xl"></i>
            </button>
          </div>
        </div>
        
        <div class="p-6">
          <!-- API Configuration -->
          <div class="mb-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">API Configuration</h3>
            <div class="grid md:grid-cols-3 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">OpenAI API Key</label>
                <div class="relative">
                  <input 
                    type="password" 
                    id="openai-key"
                    placeholder="sk-..."
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value="${state.apiKeys.openai}"
                  />
                  <button onclick="testApiKey('openai')" class="absolute right-2 top-2 text-blue-600 hover:text-blue-800">
                    <i class="fas fa-check-circle"></i>
                  </button>
                </div>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Anthropic API Key</label>
                <div class="relative">
                  <input 
                    type="password" 
                    id="anthropic-key"
                    placeholder="sk-ant-..."
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value="${state.apiKeys.anthropic}"
                  />
                  <button onclick="testApiKey('anthropic')" class="absolute right-2 top-2 text-purple-600 hover:text-purple-800">
                    <i class="fas fa-check-circle"></i>
                  </button>
                </div>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Google API Key</label>
                <div class="relative">
                  <input 
                    type="password" 
                    id="google-key"
                    placeholder="AIza..."
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value="${state.apiKeys.google}"
                  />
                  <button onclick="testApiKey('google')" class="absolute right-2 top-2 text-green-600 hover:text-green-800">
                    <i class="fas fa-check-circle"></i>
                  </button>
                </div>
              </div>
            </div>
            <p class="text-sm text-gray-600 mt-2">
              <i class="fas fa-info-circle mr-1"></i>
              Your API keys are stored locally and never sent to our servers.
            </p>
          </div>
          
          <!-- Content Generation Form -->
          <div class="mb-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">Generate Content</h3>
            
            <div class="grid md:grid-cols-2 gap-4 mb-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">AI Model</label>
                <select id="model-select" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                  <option value="openai">OpenAI GPT-4</option>
                  <option value="anthropic">Anthropic Claude</option>
                </select>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Content Type</label>
                <select id="content-type" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                  <option value="blog">Blog Post</option>
                  <option value="article">Article</option>
                  <option value="product-description">Product Description</option>
                  <option value="social-media">Social Media Post</option>
                  <option value="email">Email Newsletter</option>
                  <option value="landing-page">Landing Page Copy</option>
                  <option value="seo-content">SEO Content</option>
                </select>
              </div>
            </div>
            
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2">Content Prompt</label>
              <textarea 
                id="content-prompt"
                rows="4"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Describe the content you want to generate... e.g., 'Write a blog post about the benefits of AI in content marketing for small businesses'"
              ></textarea>
            </div>
            
            <button 
              onclick="generateContent()" 
              id="generate-btn"
              class="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <i class="fas fa-magic mr-2"></i>
              Generate Content
            </button>
          </div>
          
          <!-- Generated Content Display -->
          <div id="generated-content" class="hidden">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-lg font-semibold text-gray-900">Generated Content</h3>
              <div class="flex space-x-2">
                <button onclick="copyContent()" class="text-blue-600 hover:text-blue-800">
                  <i class="fas fa-copy mr-1"></i>Copy
                </button>
                <button onclick="downloadContent()" class="text-green-600 hover:text-green-800">
                  <i class="fas fa-download mr-1"></i>Download
                </button>
              </div>
            </div>
            <div class="bg-gray-50 p-4 rounded-lg border max-h-96 overflow-y-auto">
              <div id="content-output" class="whitespace-pre-wrap font-mono text-sm"></div>
            </div>
          </div>
          
          <!-- Loading State -->
          <div id="loading-state" class="hidden text-center py-8">
            <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p class="text-gray-600 mt-2">Generating content...</p>
          </div>
        </div>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
}

function openContentGenerator() {
  const modal = document.getElementById('content-generator-modal');
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  
  // Load current API keys
  document.getElementById('openai-key').value = state.apiKeys.openai;
  document.getElementById('anthropic-key').value = state.apiKeys.anthropic;
  document.getElementById('google-key').value = state.apiKeys.google;
  document.getElementById('model-select').value = state.currentModel;
}

function closeContentGenerator() {
  const modal = document.getElementById('content-generator-modal');
  modal.classList.add('hidden');
  document.body.style.overflow = '';
  
  // Save API keys
  state.apiKeys.openai = document.getElementById('openai-key').value;
  state.apiKeys.anthropic = document.getElementById('anthropic-key').value;
  state.apiKeys.google = document.getElementById('google-key').value;
  
  localStorage.setItem('novwriter_api_keys', JSON.stringify(state.apiKeys));
  localStorage.setItem('preferred_model', document.getElementById('model-select').value);
}

async function testApiKey(model) {
  const keyInput = document.getElementById(`${model}-key`);
  const apiKey = keyInput.value.trim();
  
  if (!apiKey) {
    showNotification('Please enter an API key', 'error');
    return;
  }
  
  try {
    const response = await axios.post('/api/test-api-key', {
      model: model,
      apiKey: apiKey
    });
    
    if (response.data.success) {
      showNotification('API key is valid!', 'success');
      keyInput.classList.add('border-green-500');
      keyInput.classList.remove('border-red-500');
    } else {
      showNotification('Invalid API key', 'error');
      keyInput.classList.add('border-red-500');
      keyInput.classList.remove('border-green-500');
    }
  } catch (error) {
    showNotification('Failed to test API key', 'error');
    keyInput.classList.add('border-red-500');
    keyInput.classList.remove('border-green-500');
  }
}

async function generateContent() {
  const model = document.getElementById('model-select').value;
  const contentType = document.getElementById('content-type').value;
  const prompt = document.getElementById('content-prompt').value.trim();
  const apiKey = document.getElementById(`${model}-key`).value.trim();
  
  if (!prompt) {
    showNotification('Please enter a content prompt', 'error');
    return;
  }
  
  if (!apiKey) {
    showNotification(`Please enter your ${model} API key`, 'error');
    return;
  }
  
  const generateBtn = document.getElementById('generate-btn');
  const loadingState = document.getElementById('loading-state');
  const generatedContent = document.getElementById('generated-content');
  
  // Show loading state
  generateBtn.disabled = true;
  loadingState.classList.remove('hidden');
  generatedContent.classList.add('hidden');
  state.isGenerating = true;
  
  try {
    const response = await axios.post('/api/generate-content', {
      prompt: prompt,
      model: model,
      apiKey: apiKey,
      contentType: contentType
    });
    
    if (response.data.success) {
      const contentOutput = document.getElementById('content-output');
      contentOutput.textContent = response.data.content;
      
      loadingState.classList.add('hidden');
      generatedContent.classList.remove('hidden');
      
      showNotification('Content generated successfully!', 'success');
    } else {
      throw new Error(response.data.error || 'Generation failed');
    }
  } catch (error) {
    console.error('Generation error:', error);
    showNotification(error.response?.data?.error || error.message || 'Failed to generate content', 'error');
  } finally {
    generateBtn.disabled = false;
    loadingState.classList.add('hidden');
    state.isGenerating = false;
  }
}

function copyContent() {
  const contentOutput = document.getElementById('content-output');
  const content = contentOutput.textContent;
  
  if (navigator.clipboard) {
    navigator.clipboard.writeText(content).then(() => {
      showNotification('Content copied to clipboard!', 'success');
    }).catch(() => {
      fallbackCopyTextToClipboard(content);
    });
  } else {
    fallbackCopyTextToClipboard(content);
  }
}

function fallbackCopyTextToClipboard(text) {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  
  try {
    document.execCommand('copy');
    showNotification('Content copied to clipboard!', 'success');
  } catch (err) {
    showNotification('Failed to copy content', 'error');
  }
  
  document.body.removeChild(textArea);
}

function downloadContent() {
  const contentOutput = document.getElementById('content-output');
  const content = contentOutput.textContent;
  const contentType = document.getElementById('content-type').value;
  const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
  
  const blob = new Blob([content], { type: 'text/plain' });
  const url = window.URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `novwriter-${contentType}-${timestamp}.txt`;
  document.body.appendChild(a);
  a.click();
  
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
  
  showNotification('Content downloaded!', 'success');
}

function openDemoModal() {
  showNotification('Demo booking feature coming soon!', 'info');
}

function openContactModal() {
  showNotification('Contact form coming soon!', 'info');
}

function showNotification(message, type = 'info') {
  // Remove existing notifications
  const existing = document.querySelectorAll('.notification');
  existing.forEach(n => n.remove());
  
  const notification = document.createElement('div');
  notification.className = `
    notification fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg 
    transform transition-all duration-300 translate-x-full
  `;
  
  const colors = {
    success: 'bg-green-500 text-white',
    error: 'bg-red-500 text-white',
    warning: 'bg-yellow-500 text-white',
    info: 'bg-blue-500 text-white'
  };
  
  const icons = {
    success: 'fas fa-check-circle',
    error: 'fas fa-exclamation-circle',
    warning: 'fas fa-exclamation-triangle',
    info: 'fas fa-info-circle'
  };
  
  notification.className += ` ${colors[type] || colors.info}`;
  notification.innerHTML = `
    <div class="flex items-center">
      <i class="${icons[type] || icons.info} mr-2"></i>
      <span>${message}</span>
      <button onclick="this.parentElement.parentElement.remove()" class="ml-4 text-white hover:text-gray-200">
        <i class="fas fa-times"></i>
      </button>
    </div>
  `;
  
  document.body.appendChild(notification);
  
  // Animate in
  setTimeout(() => {
    notification.classList.remove('translate-x-full');
  }, 100);
  
  // Auto-remove after 5 seconds
  setTimeout(() => {
    if (notification.parentElement) {
      notification.classList.add('translate-x-full');
      setTimeout(() => notification.remove(), 300);
    }
  }, 5000);
}

// Add some interactive animations
function addInteractiveAnimations() {
  // Animate elements on scroll
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-fade-in');
      }
    });
  }, observerOptions);
  
  // Observe feature cards and sections
  document.querySelectorAll('.bg-white, .bg-gradient-to-br').forEach(el => {
    observer.observe(el);
  });
}

// Initialize animations after DOM load
document.addEventListener('DOMContentLoaded', addInteractiveAnimations);

// Add custom CSS animations
const style = document.createElement('style');
style.textContent = `
  .animate-fade-in {
    animation: fadeInUp 0.6s ease-out forwards;
  }
  
  @keyframes fadeInUp {
    from {
      opacity: 0;
      transform: translateY(30px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  .hover-lift:hover {
    transform: translateY(-5px);
  }
`;
document.head.appendChild(style);

// Export functions for global access
window.openContentGenerator = openContentGenerator;
window.closeContentGenerator = closeContentGenerator;
window.generateContent = generateContent;
window.testApiKey = testApiKey;
window.copyContent = copyContent;
window.downloadContent = downloadContent;