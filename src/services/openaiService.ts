import { PromptService } from './promptService';

export interface AnalysisRequest {
  moduleType: 'dimensions' | 'modules' | 'general' | 'wins' | 'self-perception' | 'leadership' | 'values' | 'influence' | 'ten-reveals' | 'goals' | 'notes' | 'worry' | 'energy' | 'career';
  moduleName: string;
  moduleId?: string; // New: Direct module ID for precise prompt matching
  userData: any;
  userId: string;
}

export interface AnalysisResult {
  id: string;
  content: string;
  created_at: string;
  module_name: string;
  user_id: string;
}

export class OpenAIService {
  private static readonly API_URL = 'https://api.openai.com/v1/chat/completions';
  private static readonly API_KEY = process.env.REACT_APP_OPENAI_API_KEY;

  /**
   * Analyze user data using OpenAI with appropriate prompt
   */
  static async analyzeUserData(request: AnalysisRequest): Promise<AnalysisResult> {
    console.log('OpenAIService: ========== ANALYSIS REQUEST START ==========');
    
    if (!this.API_KEY) {
      console.error('OpenAIService: OpenAI API key is not configured');
      throw new Error('OpenAI API key is not configured. Please set REACT_APP_OPENAI_API_KEY in your environment variables.');
    }
    
    console.log('OpenAIService: API key configured ✓');

    try {
      console.log('OpenAIService: Starting analysis for module:', {
        moduleName: request.moduleName,
        moduleId: request.moduleId,
        moduleType: request.moduleType,
        userId: request.userId,
        hasUserData: !!request.userData
      });

      // Get the appropriate prompt for this module using ID-based matching
      console.log('OpenAIService: ========== PROMPT SELECTION START ==========');
      const prompt = await this.getPromptForModule(request);
      console.log('OpenAIService: ========== PROMPT SELECTION END ==========');
      if (!prompt) {
        const errorMsg = request.moduleId 
          ? `No prompt found for module ID: ${request.moduleId} (${request.moduleName})`
          : `No prompt found for module: ${request.moduleName}`;
        console.error('OpenAIService:', errorMsg);
        throw new Error(errorMsg);
      }

      console.log('OpenAIService: ========== PROMPT RETRIEVED ==========');
      console.log('OpenAIService: Prompt Details:', {
        id: prompt.id,
        name: prompt.name,
        category: prompt.category,
        version: prompt.version,
        moduleId: prompt.module_id,
        textLength: prompt.prompt_text.length,
        isModuleLinked: !!prompt.module_id,
        expectedModuleId: request.moduleId
      });
      console.log('OpenAIService: Full Prompt Text:');
      console.log('----------------------------------------');
      console.log(prompt.prompt_text);
      console.log('----------------------------------------');

      // Format user data into a readable context
      const userDataContext = this.formatUserDataContext(request);

      // Combine prompt with user data
      const fullPrompt = `${prompt.prompt_text}\n\n--- USER DATA ---\n${userDataContext}`;

      console.log('OpenAIService: ========== FINAL PROMPT TO OPENAI ==========');
      console.log('OpenAIService: Request Summary:', {
        module: request.moduleName,
        moduleId: request.moduleId,
        promptId: prompt.id,
        promptName: prompt.name,
        fullPromptLength: fullPrompt.length,
        promptTextLength: prompt.prompt_text.length,
        userDataLength: userDataContext.length
      });

      console.log('OpenAIService: Complete Final Prompt:');
      console.log('==========================================');
      console.log('PROMPT PART 1 - Test Prompt:');
      console.log(prompt.prompt_text);
      console.log('');
      console.log('PROMPT PART 2 - User Data Section:');
      console.log(userDataContext);
      console.log('==========================================');
      
      // Also log the user data breakdown for debugging
      console.log('OpenAIService: DETAILED USER DATA BREAKDOWN:');
      if (request.userData && request.userData.dimensions) {
        console.log(`Number of dimensions: ${request.userData.dimensions.length}`);
        request.userData.dimensions.forEach((dim: any, index: number) => {
          console.log(`${index + 1}. ${dim.title}`);
          console.log(`   Description: ${dim.description}`);
          console.log(`   User Response: "${dim.text_field_2 || '[No response]'}"`);
          console.log(`   Order: ${dim.order_position}`);
          console.log('---');
        });
      } else {
        console.log('No dimensions data found in userData');
      }

      // Make OpenAI API request
      const response = await fetch(this.API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.API_KEY}`
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages: [
            {
              role: 'system',
              content: 'You are an expert life coach providing personalized insights and guidance.'
            },
            {
              role: 'user',
              content: fullPrompt
            }
          ],
          max_tokens: 1000,
          temperature: 0.7
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`OpenAI API error: ${errorData.error?.message || 'Unknown error'}`);
      }

      const data = await response.json();
      const analysis = data.choices[0]?.message?.content;

      if (!analysis) {
        throw new Error('No analysis content received from OpenAI');
      }

      // Create result object
      const result: AnalysisResult = {
        id: Date.now().toString(),
        content: analysis,
        created_at: new Date().toISOString(),
        module_name: request.moduleName,
        user_id: request.userId
      };

      // Log successful analysis
      console.log('OpenAIService: Analysis completed successfully:', {
        module: request.moduleName,
        moduleId: request.moduleId,
        promptId: prompt.id,
        promptName: prompt.name,
        responseLength: analysis.length,
        resultId: result.id
      });

      return result;

    } catch (error) {
      console.error('Error in OpenAI analysis:', error);
      throw error;
    }
  }

  /**
   * Get appropriate prompt for module using new module-based approach
   */
  private static async getPromptForModule(request: AnalysisRequest) {
    try {
      console.log('OpenAIService: Getting prompt for module:', {
        moduleName: request.moduleName,
        moduleId: request.moduleId,
        moduleType: request.moduleType
      });

      let prompt = null;

      // Method 1: Try to get prompt by module ID (most precise)
      if (request.moduleId) {
        console.log(`OpenAIService: Attempting method 1 - direct module ID lookup: ${request.moduleId}`);
        prompt = await PromptService.getPromptForModule(request.moduleId);
        
        if (prompt) {
          console.log(`OpenAIService: Method 1 SUCCESS - Found prompt via module_id: "${prompt.name}" (ID: ${prompt.id})`);
          return prompt;
        } else {
          console.log('OpenAIService: Method 1 FAILED - No prompt found for module_id');
        }
      }

      // Method 2: Try legacy feature-based matching (for backward compatibility)
      console.log(`OpenAIService: Attempting method 2 - legacy feature name matching: "${request.moduleName}"`);
      prompt = await PromptService.getPromptForFeature(request.moduleName);
      
      if (prompt) {
        console.log(`OpenAIService: Method 2 SUCCESS - Found prompt via feature name: "${prompt.name}" (ID: ${prompt.id})`);
        return prompt;
      } else {
        console.log('OpenAIService: Method 2 FAILED - No prompt found for feature name');
      }

      // Method 3: Fall back to category-based prompt selection
      console.log(`OpenAIService: Attempting method 3 - category fallback: "${request.moduleType}"`);
      const categoryPrompts = await PromptService.getPromptsByCategory(request.moduleType as any);
      console.log(`OpenAIService: Found ${categoryPrompts.length} prompts in category "${request.moduleType}"`);
      
      if (categoryPrompts.length > 0) {
        prompt = categoryPrompts[0];
        console.log(`OpenAIService: Method 3 SUCCESS - Using category fallback: "${prompt.name}" (ID: ${prompt.id})`);
        return prompt;
      } else {
        console.log('OpenAIService: Method 3 FAILED - No prompts found in category');
      }

      console.log('OpenAIService: All prompt lookup methods failed');
      return null;

    } catch (error) {
      console.error('OpenAIService: Error in getPromptForModule:', error);
      return null;
    }
  }

  /**
   * Format user data into readable context for AI analysis
   */
  private static formatUserDataContext(request: AnalysisRequest): string {
    const { moduleType, moduleName, userData } = request;

    switch (moduleType) {
      case 'dimensions':
        return this.formatDimensionsData(userData);
      case 'wins':
        return this.formatWinsData(userData);
      case 'modules':
        return this.formatModuleData(userData, moduleName);
      default:
        return JSON.stringify(userData, null, 2);
    }
  }

  /**
   * Format dimensions of life data
   */
  private static formatDimensionsData(userData: any): string {
    if (!userData || !Array.isArray(userData.dimensions)) {
      return 'No dimension data available.';
    }

    let context = 'DIMENSIONS OF LIFE ASSESSMENT:\n\n';
    context += `Priority Order (most to least important):\n`;
    
    userData.dimensions.forEach((dimension: any, index: number) => {
      context += `${index + 1}. ${dimension.title}\n`;
    });

    context += '\n--- DETAILED RESPONSES ---\n\n';

    userData.dimensions.forEach((dimension: any, index: number) => {
      context += `${index + 1}. ${dimension.title}:\n`;
      context += `Description: ${dimension.description}\n`;
      
      if (dimension.text_field_2) {
        context += `User's Response: "${dimension.text_field_2}"\n`;
      } else {
        context += `User's Response: [No response provided]\n`;
      }
      context += '\n';
    });

    return context;
  }

  /**
   * Format wins data
   */
  private static formatWinsData(userData: any): string {
    if (!userData || !Array.isArray(userData.wins)) {
      return 'No wins data available.';
    }

    let context = 'YOUR WINS ASSESSMENT:\n\n';
    context += 'User has documented the following achievements and wins:\n\n';

    userData.wins.forEach((win: any, index: number) => {
      context += `${index + 1}. ${win.text}\n`;
    });

    context += `\nTotal number of wins documented: ${userData.wins.length}\n`;

    return context;
  }

  /**
   * Format general module data
   */
  private static formatModuleData(userData: any, moduleName: string): string {
    let context = `MODULE: ${moduleName.toUpperCase()}\n\n`;
    
    if (userData.progress !== undefined) {
      context += `Progress: ${userData.progress}%\n`;
    }

    if (userData.responses && Array.isArray(userData.responses)) {
      context += '\nUser Responses:\n';
      userData.responses.forEach((response: any, index: number) => {
        context += `${index + 1}. ${response}\n`;
      });
    }

    if (userData.notes) {
      context += `\nAdditional Notes: ${userData.notes}\n`;
    }

    // Add any other relevant data
    Object.keys(userData).forEach(key => {
      if (!['progress', 'responses', 'notes'].includes(key)) {
        context += `${key}: ${JSON.stringify(userData[key])}\n`;
      }
    });

    return context;
  }


  /**
   * Check if OpenAI is properly configured
   */
  static isConfigured(): boolean {
    return !!this.API_KEY;
  }
}