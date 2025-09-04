// 1-Click Wizard Module - Frontend JavaScript
// Handles form interactions, API calls, streaming, and UI updates

class OneClickWizard {
  constructor() {
    this.currentContent = '';
    this.variants = [];
    this.selectedVariant = 0;
    this.isGenerating = false;
    this.streamingContent = false;
    
    this.initializeEventListeners();
    this.initializePresetData();
  }

  initializeEventListeners() {
    // Form submission
    const form = document.getElementById('wizardForm');
    if (form) {
      form.addEventListener('submit', (e) => this.handleFormSubmit(e));
    }

    // Advanced options toggle
    const toggleBtn = document.getElementById('toggleAdvanced');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => this.toggleAdvancedOptions());
    }

    // Content type change
    const contentTypeSelect = document.getElementById('wizardContentType');
    if (contentTypeSelect) {
      contentTypeSelect.addEventListener('change', (e) => this.handleContentTypeChange(e.target.value));
    }

    // Topic input change for auto-detection
    const topicInput = document.getElementById('wizardTopic');
    if (topicInput) {
      topicInput.addEventListener('input', (e) => this.handleTopicChange(e.target.value));
    }

    // Generate variants checkbox
    const variantsCheckbox = document.getElementById('wizardGenerateVariants');
    if (variantsCheckbox) {
      variantsCheckbox.addEventListener('change', (e) => this.toggleVariantOptions(e.target.checked));
    }

    // Copy content button
    const copyBtn = document.getElementById('copyContentBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => this.copyContent());
    }

    // Save content button
    const saveBtn = document.getElementById('saveContentBtn');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => this.saveContent());
    }

    // Retry button
    const retryBtn = document.getElementById('retryBtn');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => this.retryGeneration());
    }

    // Variant selection
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('variant-tab')) {
        const variantIndex = parseInt(e.target.dataset.variant);
        this.selectVariant(variantIndex);
      }
    });
  }

  async initializePresetData() {
    try {
      // Load content type presets from API
      const response = await fetch('/api/protected/wizard/presets', {
        headers: {
          'Authorization': `Bearer ${this.getAuthToken()}`
        }
      });

      if (response.ok) {
        this.presets = await response.json();
        this.updateBestPractices();
      }
    } catch (error) {
      console.error('Failed to load presets:', error);
      // Continue with default behavior
    }
  }

  getAuthToken() {
    // Get token from localStorage or cookie
    return localStorage.getItem('auth_token') || this.getCookie('auth_token');
  }

  getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
  }

  async handleFormSubmit(event) {
    event.preventDefault();
    
    if (this.isGenerating) return;

    const formData = new FormData(event.target);
    const request = this.buildWizardRequest(formData);

    if (!request.topic.trim()) {
      this.showError('Please enter a topic');
      return;
    }

    await this.generateContent(request);
  }

  buildWizardRequest(formData) {
    const keywords = formData.get('keywords') ? 
      formData.get('keywords').split(',').map(k => k.trim()).filter(k => k) : [];

    return {
      topic: formData.get('topic'),
      content_type: formData.get('content_type') || undefined,
      target_audience: formData.get('target_audience') || undefined,
      tone: formData.get('tone') || undefined,
      length: formData.get('length') || undefined,
      keywords: keywords.length > 0 ? keywords : undefined,
      generate_variants: formData.get('generate_variants') === 'on',
      variant_count: parseInt(formData.get('variant_count')) || 3,
      streaming: true,
      user_preferences: {
        brand_voice_guidelines: formData.get('brand_voice') || undefined
      }
    };
  }

  async generateContent(request) {
    this.isGenerating = true;
    this.showLoadingState();

    try {
      const response = await fetch('/api/protected/wizard/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.getAuthToken()}`
        },
        body: JSON.stringify(request)
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      this.displayResult(result);

    } catch (error) {
      console.error('Generation failed:', error);
      this.showError(error.message || 'Failed to generate content. Please try again.');
    } finally {
      this.isGenerating = false;
      this.hideLoadingState();
    }
  }

  displayResult(result) {
    // Hide empty state
    document.getElementById('emptyPreview').classList.add('hidden');
    document.getElementById('errorState').classList.add('hidden');
    
    // Show content
    document.getElementById('streamingContent').classList.remove('hidden');
    
    // Display main content
    this.currentContent = result.content;
    this.displayContent(result.content);
    
    // Update metadata
    this.updateContentMetadata(result.metadata);
    
    // Handle variants if available
    if (result.variants && result.variants.length > 0) {
      this.variants = result.variants;
      this.displayVariants();
    }
    
    // Show suggestions if available
    if (result.suggestions) {
      this.displaySuggestions(result.suggestions);
    }
    
    // Show action buttons
    document.getElementById('copyContentBtn').classList.remove('hidden');
    document.getElementById('saveContentBtn').classList.remove('hidden');
  }

  displayContent(content) {
    const contentDisplay = document.getElementById('contentDisplay');
    
    // Simple markdown-like rendering
    let htmlContent = content
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/gim, '<em>$1</em>')
      .replace(/\n\n/g, '</p><p>')
      .replace(/\n/g, '<br>');
    
    // Wrap in paragraphs if not already formatted
    if (!htmlContent.includes('<h') && !htmlContent.includes('<p>')) {
      htmlContent = '<p>' + htmlContent + '</p>';
    }
    
    contentDisplay.innerHTML = htmlContent;
  }

  updateContentMetadata(metadata) {
    document.getElementById('wordCount').textContent = metadata.word_count || 0;
    document.getElementById('readingTime').textContent = metadata.estimated_reading_time || '0 min';
    document.getElementById('seoScore').textContent = metadata.seo_score ? `${metadata.seo_score}/100` : 'N/A';
    document.getElementById('modelUsed').textContent = metadata.model_used || 'N/A';
    
    document.getElementById('contentMetadata').classList.remove('hidden');
  }

  displayVariants() {
    if (this.variants.length === 0) return;

    // Show variants container
    document.getElementById('variantsContainer').classList.remove('hidden');
    document.getElementById('variantCount').textContent = this.variants.length;

    // Create variant tabs
    const tabsContainer = document.getElementById('variantTabs');
    tabsContainer.innerHTML = '';

    // Main content tab
    const mainTab = document.createElement('button');
    mainTab.className = 'variant-tab py-2 px-4 text-sm font-medium border-b-2 border-purple-600 text-purple-600';
    mainTab.dataset.variant = '-1';
    mainTab.textContent = 'Original';
    tabsContainer.appendChild(mainTab);

    // Variant tabs
    this.variants.forEach((variant, index) => {
      const tab = document.createElement('button');
      tab.className = 'variant-tab py-2 px-4 text-sm font-medium border-b-2 border-transparent text-gray-500 hover:text-gray-700';
      tab.dataset.variant = index.toString();
      tab.textContent = `Variant ${index + 1}`;
      tabsContainer.appendChild(tab);
    });

    // Display original content by default
    this.selectVariant(-1);
  }

  selectVariant(variantIndex) {
    // Update tab styles
    document.querySelectorAll('.variant-tab').forEach(tab => {
      const isSelected = parseInt(tab.dataset.variant) === variantIndex;
      tab.className = isSelected ? 
        'variant-tab py-2 px-4 text-sm font-medium border-b-2 border-purple-600 text-purple-600' :
        'variant-tab py-2 px-4 text-sm font-medium border-b-2 border-transparent text-gray-500 hover:text-gray-700';
    });

    // Display selected content
    const variantContent = document.getElementById('variantContent');
    const content = variantIndex === -1 ? this.currentContent : this.variants[variantIndex];
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'prose prose-lg max-w-none';
    contentDiv.innerHTML = this.formatContent(content);
    
    variantContent.innerHTML = '';
    variantContent.appendChild(contentDiv);

    this.selectedVariant = variantIndex;
  }

  formatContent(content) {
    // Simple markdown-like rendering (same as displayContent)
    let htmlContent = content
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/gim, '<em>$1</em>')
      .replace(/\n\n/g, '</p><p>')
      .replace(/\n/g, '<br>');
    
    if (!htmlContent.includes('<h') && !htmlContent.includes('<p>')) {
      htmlContent = '<p>' + htmlContent + '</p>';
    }
    
    return htmlContent;
  }

  displaySuggestions(suggestions) {
    const container = document.getElementById('suggestionsContainer');
    container.classList.remove('hidden');

    // SEO suggestions
    if (suggestions.seo_keywords && suggestions.seo_keywords.length > 0) {
      const seoContainer = document.getElementById('seoSuggestions');
      const seoList = document.getElementById('seoSuggestionsList');
      seoList.innerHTML = '';
      
      suggestions.seo_keywords.forEach(keyword => {
        const item = document.createElement('div');
        item.className = 'flex items-center space-x-2';
        item.innerHTML = `
          <i class="fas fa-search text-blue-500 text-sm"></i>
          <span class="text-sm text-gray-700">Use keyword: <strong>${keyword}</strong></span>
        `;
        seoList.appendChild(item);
      });
      
      seoContainer.classList.remove('hidden');
    }

    // Content improvements
    if (suggestions.improvements && suggestions.improvements.length > 0) {
      const improvementsContainer = document.getElementById('contentImprovements');
      const improvementsList = document.getElementById('improvementsList');
      improvementsList.innerHTML = '';
      
      suggestions.improvements.forEach(improvement => {
        const item = document.createElement('div');
        item.className = 'flex items-start space-x-2';
        item.innerHTML = `
          <i class="fas fa-lightbulb text-yellow-500 text-sm mt-0.5"></i>
          <span class="text-sm text-gray-700">${improvement}</span>
        `;
        improvementsList.appendChild(item);
      });
      
      improvementsContainer.classList.remove('hidden');
    }

    // CTA suggestions
    if (suggestions.cta_suggestions && suggestions.cta_suggestions.length > 0) {
      const ctaContainer = document.getElementById('ctaSuggestions');
      const ctaList = document.getElementById('ctaList');
      ctaList.innerHTML = '';
      
      suggestions.cta_suggestions.forEach(cta => {
        const item = document.createElement('div');
        item.className = 'flex items-start space-x-2';
        item.innerHTML = `
          <i class="fas fa-arrow-right text-green-500 text-sm mt-0.5"></i>
          <span class="text-sm text-gray-700">"${cta}"</span>
        `;
        ctaList.appendChild(item);
      });
      
      ctaContainer.classList.remove('hidden');
    }
  }

  handleContentTypeChange(contentType) {
    if (!contentType) return;
    
    // Update best practices for selected content type
    this.updateBestPracticesForType(contentType);
    
    // Show preset preview if available
    if (this.presets && this.presets[contentType]) {
      this.showPresetPreview(this.presets[contentType]);
    }
  }

  handleTopicChange(topic) {
    // Simple auto-detection logic (could be enhanced with AI)
    if (!topic) return;
    
    const topicLower = topic.toLowerCase();
    let detectedType = '';
    
    if (topicLower.includes('how to') || topicLower.includes('step by step')) {
      detectedType = 'how_to_guide';
    } else if (topicLower.includes('best') || topicLower.includes('top') || /\d+\s+(ways|tips|methods)/.test(topicLower)) {
      detectedType = 'listicle';
    } else if (topicLower.includes('review') || topicLower.includes('vs')) {
      detectedType = 'product_review';
    } else if (topicLower.includes('product') || topicLower.includes('buy')) {
      detectedType = 'product_description';
    }
    
    if (detectedType) {
      const contentTypeSelect = document.getElementById('wizardContentType');
      if (contentTypeSelect.value === '') {
        // Only auto-select if user hasn't manually selected
        this.showAutoDetectedType(detectedType);
      }
    }
  }

  showAutoDetectedType(detectedType) {
    const presetPreview = document.getElementById('presetPreview');
    const presetDetails = document.getElementById('presetDetails');
    
    const typeNames = {
      'how_to_guide': 'How-to Guide',
      'listicle': 'Listicle',
      'product_review': 'Product Review',
      'product_description': 'Product Description',
      'blog_post': 'Blog Post'
    };
    
    presetDetails.innerHTML = `
      <p><strong>Detected Type:</strong> ${typeNames[detectedType] || detectedType}</p>
      <p class="text-xs">The AI will automatically use optimized settings for this content type.</p>
    `;
    
    presetPreview.classList.remove('hidden');
  }

  showPresetPreview(preset) {
    const presetPreview = document.getElementById('presetPreview');
    const presetDetails = document.getElementById('presetDetails');
    
    presetDetails.innerHTML = `
      <p><strong>Preset:</strong> ${preset.content_type}</p>
      <p><strong>Default Tone:</strong> ${preset.default_tone}</p>
      <p><strong>Target Length:</strong> ${preset.default_length}</p>
      <p><strong>SEO Optimized:</strong> ${preset.seo_optimized ? 'Yes' : 'No'}</p>
    `;
    
    presetPreview.classList.remove('hidden');
  }

  updateBestPracticesForType(contentType) {
    // Update best practices based on content type
    const tipContainer = document.getElementById('contentTypeTips');
    const tipContentTypeSpan = document.getElementById('tipContentType');
    const specificTips = document.getElementById('specificTips');
    
    const contentTypeTips = {
      'blog_post': [
        'Use compelling headlines with power words',
        'Include 3-5 H2 subheadings for structure',
        'Add actionable tips and examples',
        'End with clear call-to-action'
      ],
      'social_media_post': [
        'Keep it under 280 characters for Twitter',
        'Use 3-5 relevant hashtags',
        'Include emojis for engagement',
        'Ask questions to encourage comments'
      ],
      'product_description': [
        'Focus on benefits over features',
        'Use sensory language and power words',
        'Include social proof elements',
        'Create urgency in call-to-action'
      ],
      'listicle': [
        'Use odd numbers in headlines (5, 7, 9)',
        'Make each item substantial but scannable',
        'Include examples or case studies',
        'End with engagement question'
      ]
    };
    
    if (contentTypeTips[contentType]) {
      tipContentTypeSpan.textContent = contentType.replace(/_/g, ' ');
      specificTips.innerHTML = '';
      
      contentTypeTips[contentType].forEach(tip => {
        const item = document.createElement('div');
        item.className = 'flex items-start space-x-2';
        item.innerHTML = `
          <i class="fas fa-star text-yellow-500 text-xs mt-1"></i>
          <span class="text-xs text-gray-600">${tip}</span>
        `;
        specificTips.appendChild(item);
      });
      
      tipContainer.classList.remove('hidden');
    } else {
      tipContainer.classList.add('hidden');
    }
  }

  toggleAdvancedOptions() {
    const options = document.getElementById('advancedOptions');
    const chevron = document.getElementById('advancedChevron');
    
    if (options.classList.contains('hidden')) {
      options.classList.remove('hidden');
      chevron.style.transform = 'rotate(90deg)';
    } else {
      options.classList.add('hidden');
      chevron.style.transform = 'rotate(0deg)';
    }
  }

  toggleVariantOptions(enabled) {
    const container = document.getElementById('variantCountContainer');
    if (enabled) {
      container.classList.remove('hidden');
    } else {
      container.classList.add('hidden');
    }
  }

  showLoadingState() {
    document.getElementById('generateBtn').disabled = true;
    document.getElementById('loadingIndicator').classList.remove('hidden');
    
    // Hide previous results
    document.getElementById('emptyPreview').classList.add('hidden');
    document.getElementById('streamingContent').classList.add('hidden');
    document.getElementById('errorState').classList.add('hidden');
    document.getElementById('variantsContainer').classList.add('hidden');
    document.getElementById('suggestionsContainer').classList.add('hidden');
  }

  hideLoadingState() {
    document.getElementById('generateBtn').disabled = false;
    document.getElementById('loadingIndicator').classList.add('hidden');
  }

  showError(message) {
    document.getElementById('emptyPreview').classList.add('hidden');
    document.getElementById('streamingContent').classList.add('hidden');
    document.getElementById('errorState').classList.remove('hidden');
    document.getElementById('errorMessage').textContent = message;
  }

  async copyContent() {
    const content = this.selectedVariant === -1 ? 
      this.currentContent : 
      this.variants[this.selectedVariant];
    
    try {
      await navigator.clipboard.writeText(content);
      
      // Show success feedback
      const btn = document.getElementById('copyContentBtn');
      const originalText = btn.innerHTML;
      btn.innerHTML = '<i class="fas fa-check mr-1"></i> Copied!';
      btn.className = btn.className.replace('text-gray-600 hover:text-gray-900', 'text-green-600');
      
      setTimeout(() => {
        btn.innerHTML = originalText;
        btn.className = btn.className.replace('text-green-600', 'text-gray-600 hover:text-gray-900');
      }, 2000);
      
    } catch (error) {
      console.error('Failed to copy:', error);
      alert('Failed to copy content. Please try manually selecting and copying.');
    }
  }

  async saveContent() {
    const content = this.selectedVariant === -1 ? 
      this.currentContent : 
      this.variants[this.selectedVariant];
    
    try {
      const response = await fetch('/api/protected/wizard/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.getAuthToken()}`
        },
        body: JSON.stringify({
          content: content,
          metadata: {
            content_type: this.lastRequest?.content_type,
            topic: this.lastRequest?.topic,
            variant_index: this.selectedVariant
          }
        })
      });

      if (response.ok) {
        // Show success feedback
        const btn = document.getElementById('saveContentBtn');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-check mr-1"></i> Saved!';
        btn.className = btn.className.replace('bg-purple-600 hover:bg-purple-700', 'bg-green-600');
        
        setTimeout(() => {
          btn.innerHTML = originalText;
          btn.className = btn.className.replace('bg-green-600', 'bg-purple-600 hover:bg-purple-700');
        }, 2000);
      } else {
        throw new Error('Failed to save content');
      }
      
    } catch (error) {
      console.error('Failed to save:', error);
      alert('Failed to save content. Please try again.');
    }
  }

  retryGeneration() {
    if (this.lastRequest) {
      this.generateContent(this.lastRequest);
    }
  }

  updateBestPractices() {
    // Update the general best practices list
    const bestPracticesList = document.getElementById('bestPracticesList');
    // This is already populated with default practices in the HTML
    // Could be enhanced to show dynamic practices based on user's content history
  }
}

// Initialize the wizard when the page loads
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('wizardForm')) {
    window.wizardInstance = new OneClickWizard();
  }
});