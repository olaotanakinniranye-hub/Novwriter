// 1-Click Wizard Module UI Components
// Intelligent content generation with real-time preview and multi-variant support
import type { 
  ContentType, 
  ToneType, 
  LengthType, 
  WizardRequest, 
  WizardResponse,
  ContentPreset
} from '../services/wizardEngine';

// Wizard Input Form Component
export const WizardInputForm = () => {
  return (
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div class="flex items-center space-x-3 mb-6">
        <div class="w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
          <i class="fas fa-magic text-white"></i>
        </div>
        <div>
          <h2 class="text-xl font-bold text-gray-900">1-Click Wizard</h2>
          <p class="text-sm text-gray-600">Generate high-quality content with intelligent presets</p>
        </div>
      </div>

      <form id="wizardForm" class="space-y-6">
        {/* Topic Input */}
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">
            What would you like to create? *
          </label>
          <input
            type="text"
            id="wizardTopic"
            name="topic"
            required
            placeholder="e.g., 5 Best Coffee Grinders for Home Use"
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
          <p class="text-xs text-gray-500 mt-1">Be specific - the AI will automatically detect the best content type</p>
        </div>

        {/* Content Type Selection */}
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">
            Content Type
          </label>
          <select
            id="wizardContentType"
            name="content_type"
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="">Auto-detect from topic</option>
            <option value="blog_post">📝 Blog Post</option>
            <option value="social_media_post">📱 Social Media Post</option>
            <option value="product_description">🛍️ Product Description</option>
            <option value="email_newsletter">📧 Email Newsletter</option>
            <option value="product_review">⭐ Product Review</option>
            <option value="landing_page_copy">🎯 Landing Page Copy</option>
            <option value="ad_copy">📢 Ad Copy</option>
            <option value="how_to_guide">📋 How-to Guide</option>
            <option value="listicle">📜 Listicle</option>
            <option value="comparison_article">🔍 Comparison Article</option>
            <option value="case_study">📊 Case Study</option>
            <option value="white_paper">📄 White Paper</option>
          </select>
        </div>

        {/* Quick Settings Row */}
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Tone */}
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Tone</label>
            <select
              id="wizardTone"
              name="tone"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="">Auto (Recommended)</option>
              <option value="professional">Professional</option>
              <option value="casual">Casual</option>
              <option value="friendly">Friendly</option>
              <option value="authoritative">Authoritative</option>
              <option value="persuasive">Persuasive</option>
              <option value="informative">Informative</option>
              <option value="entertaining">Entertaining</option>
              <option value="conversational">Conversational</option>
            </select>
          </div>

          {/* Length */}
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Length</label>
            <select
              id="wizardLength"
              name="length"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="">Auto (Recommended)</option>
              <option value="short">Short (100-300 words)</option>
              <option value="medium">Medium (300-800 words)</option>
              <option value="long">Long (800-1500 words)</option>
              <option value="extended">Extended (1500+ words)</option>
            </select>
          </div>

          {/* Target Audience */}
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Target Audience</label>
            <input
              type="text"
              id="wizardAudience"
              name="target_audience"
              placeholder="e.g., Coffee enthusiasts"
              class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </div>

        {/* Advanced Options Collapse */}
        <div>
          <button
            type="button"
            id="toggleAdvanced"
            class="flex items-center text-sm font-medium text-gray-600 hover:text-gray-900"
          >
            <i class="fas fa-chevron-right mr-2 transform transition-transform" id="advancedChevron"></i>
            Advanced Options
          </button>
          
          <div id="advancedOptions" class="hidden mt-4 space-y-4 p-4 bg-gray-50 rounded-lg">
            {/* Keywords */}
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">SEO Keywords</label>
              <input
                type="text"
                id="wizardKeywords"
                name="keywords"
                placeholder="coffee grinder, espresso, brewing (separate with commas)"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <p class="text-xs text-gray-500 mt-1">Add relevant keywords for SEO optimization</p>
            </div>

            {/* Brand Voice Guidelines */}
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Brand Voice Guidelines</label>
              <textarea
                id="wizardBrandVoice"
                name="brand_voice"
                rows="2"
                placeholder="e.g., We use an approachable, expert tone that builds trust..."
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              ></textarea>
            </div>

            {/* Variant Generation */}
            <div class="flex items-center space-x-4">
              <label class="flex items-center">
                <input
                  type="checkbox"
                  id="wizardGenerateVariants"
                  name="generate_variants"
                  class="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                />
                <span class="ml-2 text-sm text-gray-700">Generate multiple variants</span>
              </label>
              
              <div id="variantCountContainer" class="hidden">
                <select
                  id="wizardVariantCount"
                  name="variant_count"
                  class="px-3 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="2">2 variants</option>
                  <option value="3" selected>3 variants</option>
                  <option value="4">4 variants</option>
                  <option value="5">5 variants</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Generate Button */}
        <div class="flex items-center space-x-3">
          <button
            type="submit"
            id="generateBtn"
            class="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:from-purple-700 hover:to-blue-700 transition-all duration-200 flex items-center justify-center space-x-2"
          >
            <i class="fas fa-magic"></i>
            <span>Generate Content</span>
          </button>
          
          <div id="loadingIndicator" class="hidden flex items-center space-x-2 text-sm text-gray-600">
            <div class="animate-spin rounded-full h-4 w-4 border-2 border-purple-600 border-t-transparent"></div>
            <span>Generating...</span>
          </div>
        </div>
      </form>

      {/* Preset Preview */}
      <div id="presetPreview" class="hidden mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <div class="flex items-start space-x-3">
          <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <i class="fas fa-lightbulb text-blue-600 text-sm"></i>
          </div>
          <div>
            <h4 class="font-medium text-blue-900 mb-2">Intelligent Preset Detected</h4>
            <div id="presetDetails" class="text-sm text-blue-700 space-y-1">
              {/* Preset details will be populated by JavaScript */}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Content Preview Component
export const ContentPreview = () => {
  return (
    <div class="bg-white rounded-xl shadow-sm border border-gray-200">
      {/* Preview Header */}
      <div class="flex items-center justify-between p-6 border-b border-gray-200">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
            <i class="fas fa-eye text-green-600 text-sm"></i>
          </div>
          <div>
            <h3 class="font-medium text-gray-900">Live Preview</h3>
            <p class="text-sm text-gray-500">Content appears here as it's generated</p>
          </div>
        </div>
        
        <div class="flex items-center space-x-2">
          <button
            id="copyContentBtn"
            class="hidden px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg hover:border-gray-400 transition-colors"
          >
            <i class="fas fa-copy mr-1"></i>
            Copy
          </button>
          
          <button
            id="saveContentBtn" 
            class="hidden px-3 py-1.5 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            <i class="fas fa-save mr-1"></i>
            Save
          </button>
        </div>
      </div>

      {/* Preview Content */}
      <div id="previewContainer" class="p-6">
        {/* Empty State */}
        <div id="emptyPreview" class="text-center py-12">
          <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i class="fas fa-magic text-gray-400 text-xl"></i>
          </div>
          <h4 class="text-lg font-medium text-gray-900 mb-2">Ready to Generate</h4>
          <p class="text-gray-500">Enter your topic above and click "Generate Content" to see the magic happen</p>
        </div>

        {/* Streaming Content */}
        <div id="streamingContent" class="hidden">
          <div class="prose prose-lg max-w-none" id="contentDisplay">
            {/* Generated content will appear here */}
          </div>
          
          {/* Content Metadata */}
          <div id="contentMetadata" class="hidden mt-6 p-4 bg-gray-50 rounded-lg">
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span class="text-gray-500">Word Count:</span>
                <span id="wordCount" class="ml-1 font-medium">0</span>
              </div>
              <div>
                <span class="text-gray-500">Reading Time:</span>
                <span id="readingTime" class="ml-1 font-medium">0 min</span>
              </div>
              <div>
                <span class="text-gray-500">SEO Score:</span>
                <span id="seoScore" class="ml-1 font-medium">N/A</span>
              </div>
              <div>
                <span class="text-gray-500">Model Used:</span>
                <span id="modelUsed" class="ml-1 font-medium">N/A</span>
              </div>
            </div>
          </div>
        </div>

        {/* Error State */}
        <div id="errorState" class="hidden text-center py-12">
          <div class="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i class="fas fa-exclamation-triangle text-red-500 text-xl"></i>
          </div>
          <h4 class="text-lg font-medium text-gray-900 mb-2">Generation Failed</h4>
          <p id="errorMessage" class="text-gray-500 mb-4">Something went wrong. Please try again.</p>
          <button
            id="retryBtn"
            class="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    </div>
  );
};

// Content Variants Component
export const ContentVariants = () => {
  return (
    <div id="variantsContainer" class="hidden bg-white rounded-xl shadow-sm border border-gray-200">
      {/* Variants Header */}
      <div class="flex items-center justify-between p-6 border-b border-gray-200">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
            <i class="fas fa-layer-group text-orange-600 text-sm"></i>
          </div>
          <div>
            <h3 class="font-medium text-gray-900">Content Variants</h3>
            <p class="text-sm text-gray-500">Alternative versions for A/B testing</p>
          </div>
        </div>
        
        <div class="text-sm text-gray-500">
          <span id="variantCount">0</span> variants generated
        </div>
      </div>

      {/* Variants Tabs */}
      <div class="border-b border-gray-200">
        <nav class="flex space-x-8 px-6" id="variantTabs">
          {/* Variant tabs will be dynamically generated */}
        </nav>
      </div>

      {/* Variant Content */}
      <div class="p-6" id="variantContent">
        {/* Selected variant content will be displayed here */}
      </div>

      {/* Variant Actions */}
      <div class="px-6 pb-6">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-2">
            <button
              id="compareVariantsBtn"
              class="px-4 py-2 text-sm border border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 hover:text-gray-900 transition-colors"
            >
              <i class="fas fa-columns mr-2"></i>
              Compare Side by Side
            </button>
            
            <button
              id="exportVariantsBtn"
              class="px-4 py-2 text-sm border border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 hover:text-gray-900 transition-colors"
            >
              <i class="fas fa-download mr-2"></i>
              Export All
            </button>
          </div>
          
          <div class="flex items-center space-x-2">
            <button
              id="selectVariantBtn"
              class="px-4 py-2 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <i class="fas fa-check mr-2"></i>
              Use This Variant
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Best Practices Panel Component
export const BestPracticesPanel = () => {
  return (
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div class="flex items-center space-x-3 mb-4">
        <div class="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
          <i class="fas fa-star text-yellow-600 text-sm"></i>
        </div>
        <h3 class="font-medium text-gray-900">Best Practices</h3>
      </div>

      <div id="bestPracticesList" class="space-y-3">
        {/* Default best practices */}
        <div class="flex items-start space-x-2">
          <i class="fas fa-check-circle text-green-500 text-sm mt-0.5"></i>
          <p class="text-sm text-gray-700">Use specific, descriptive topics for better AI understanding</p>
        </div>
        
        <div class="flex items-start space-x-2">
          <i class="fas fa-check-circle text-green-500 text-sm mt-0.5"></i>
          <p class="text-sm text-gray-700">Include target audience for more relevant content</p>
        </div>
        
        <div class="flex items-start space-x-2">
          <i class="fas fa-check-circle text-green-500 text-sm mt-0.5"></i>
          <p class="text-sm text-gray-700">Add SEO keywords to improve search visibility</p>
        </div>
        
        <div class="flex items-start space-x-2">
          <i class="fas fa-check-circle text-green-500 text-sm mt-0.5"></i>
          <p class="text-sm text-gray-700">Generate multiple variants to find the best version</p>
        </div>
      </div>

      {/* Dynamic Content Type Specific Tips */}
      <div id="contentTypeTips" class="hidden mt-4 pt-4 border-t border-gray-200">
        <h4 class="text-sm font-medium text-gray-900 mb-2">Tips for <span id="tipContentType"></span>:</h4>
        <div id="specificTips" class="space-y-2">
          {/* Content-type specific tips will be populated here */}
        </div>
      </div>

      {/* Example Formats */}
      <div id="exampleFormats" class="hidden mt-4 pt-4 border-t border-gray-200">
        <h4 class="text-sm font-medium text-gray-900 mb-2">Popular Formats:</h4>
        <div id="formatExamples" class="flex flex-wrap gap-2">
          {/* Format examples will be populated here */}
        </div>
      </div>
    </div>
  );
};

// Content Suggestions Component
export const ContentSuggestions = () => {
  return (
    <div id="suggestionsContainer" class="hidden bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div class="flex items-center space-x-3 mb-4">
        <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
          <i class="fas fa-lightbulb text-blue-600 text-sm"></i>
        </div>
        <h3 class="font-medium text-gray-900">AI Suggestions</h3>
      </div>

      {/* SEO Improvements */}
      <div id="seoSuggestions" class="hidden mb-6">
        <h4 class="text-sm font-medium text-gray-700 mb-2">SEO Improvements:</h4>
        <div id="seoSuggestionsList" class="space-y-2">
          {/* SEO suggestions will be populated here */}
        </div>
      </div>

      {/* Content Improvements */}
      <div id="contentImprovements" class="hidden mb-6">
        <h4 class="text-sm font-medium text-gray-700 mb-2">Content Improvements:</h4>
        <div id="improvementsList" class="space-y-2">
          {/* Content improvement suggestions will be populated here */}
        </div>
      </div>

      {/* CTA Suggestions */}
      <div id="ctaSuggestions" class="hidden">
        <h4 class="text-sm font-medium text-gray-700 mb-2">Call-to-Action Ideas:</h4>
        <div id="ctaList" class="space-y-2">
          {/* CTA suggestions will be populated here */}
        </div>
      </div>
    </div>
  );
};

// Main Wizard Layout Component
export const WizardLayout = () => {
  return (
    <div class="max-w-7xl mx-auto px-4 py-6">
      {/* Page Header */}
      <div class="mb-8">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-3xl font-bold text-gray-900">1-Click Wizard</h1>
            <p class="text-gray-600 mt-1">Generate high-quality content with intelligent AI presets</p>
          </div>
          
          <div class="flex items-center space-x-3">
            <button
              id="wizardHelpBtn"
              class="px-4 py-2 text-sm border border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 hover:text-gray-900 transition-colors"
            >
              <i class="fas fa-question-circle mr-2"></i>
              Help
            </button>
            
            <button
              id="wizardHistoryBtn"
              class="px-4 py-2 text-sm border border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 hover:text-gray-900 transition-colors"
            >
              <i class="fas fa-history mr-2"></i>
              History
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Input Form */}
        <div class="lg:col-span-1 space-y-6">
          {WizardInputForm()}
          {BestPracticesPanel()}
        </div>

        {/* Right Column - Preview and Results */}
        <div class="lg:col-span-2 space-y-6">
          {ContentPreview()}
          {ContentVariants()}
          {ContentSuggestions()}
        </div>
      </div>
    </div>
  );
};