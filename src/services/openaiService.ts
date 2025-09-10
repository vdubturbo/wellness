import { PromptService } from './promptService';

export interface AnalysisRequest {
  moduleType: 'dimensions' | 'modules' | 'general';
  moduleName: string;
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
    if (!this.API_KEY) {
      throw new Error('OpenAI API key is not configured. Please set REACT_APP_OPENAI_API_KEY in your environment variables.');
    }

    try {
      // Get the appropriate prompt for this module
      const prompt = await this.getPromptForModule(request.moduleType, request.moduleName);
      if (!prompt) {
        throw new Error(`No prompt found for module: ${request.moduleName}`);
      }

      // Format user data into a readable context
      const userDataContext = this.formatUserDataContext(request);

      // Combine prompt with user data
      const fullPrompt = `${prompt.prompt_text}\n\n--- USER DATA ---\n${userDataContext}`;

      console.log('Sending request to OpenAI:', {
        module: request.moduleName,
        promptLength: fullPrompt.length
      });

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
      console.log('OpenAI analysis completed:', {
        module: request.moduleName,
        responseLength: analysis.length
      });

      return result;

    } catch (error) {
      console.error('Error in OpenAI analysis:', error);
      throw error;
    }
  }

  /**
   * Get appropriate prompt for module type and name
   */
  private static async getPromptForModule(moduleType: string, moduleName: string) {
    try {
      // Try to get a specific prompt for this module
      let prompt = await PromptService.getPromptForFeature(moduleName);
      
      if (!prompt) {
        // Fall back to category-based prompt
        const prompts = await PromptService.getPromptsByCategory(moduleType as any);
        prompt = prompts[0] || null;
      }

      return prompt;
    } catch (error) {
      console.error('Error fetching prompt:', error);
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
   * Create a mock analysis for testing when OpenAI is not configured
   */
  static async createMockAnalysis(request: AnalysisRequest): Promise<AnalysisResult> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    const mockContent = `## Analysis for ${request.moduleName}

Based on your responses and current progress, here are my insights:

### Key Observations
- You've shown thoughtful engagement with this assessment
- Your priorities reflect a balanced approach to life dimensions
- There are clear opportunities for growth and development

### Strengths to Build Upon
- Self-awareness in identifying what matters most to you
- Willingness to reflect on different life areas
- Clear understanding of your current situation

### Areas for Growth
- Consider focusing more attention on lower-priority dimensions
- Look for connections between different life areas
- Set specific, actionable goals for improvement

### Recommended Next Steps
1. Create specific action plans for your top 2-3 priority areas
2. Schedule regular check-ins to assess progress
3. Consider how improvements in one area might benefit others

### Encouragement
Your commitment to self-reflection and growth is commendable. Remember that lasting change happens gradually, and every small step forward is meaningful progress.

*This analysis is generated based on your current responses and can evolve as you continue your journey.*`;

    return {
      id: Date.now().toString(),
      content: mockContent,
      created_at: new Date().toISOString(),
      module_name: request.moduleName,
      user_id: request.userId
    };
  }

  /**
   * Check if OpenAI is properly configured
   */
  static isConfigured(): boolean {
    return !!this.API_KEY;
  }
}