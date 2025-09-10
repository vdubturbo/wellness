import { supabase, PromptTemplate } from '../lib/supabase';

export class PromptService {
  /**
   * Get all prompt templates
   */
  static async getAllPrompts(): Promise<PromptTemplate[]> {
    const { data, error } = await supabase
      .from('prompt_templates')
      .select('*')
      .eq('is_active', true)
      .order('category', { ascending: true })
      .order('name', { ascending: true });

    if (error) {
      console.error('Error fetching prompts:', error);
      throw error;
    }

    return data || [];
  }

  /**
   * Get prompts by category
   */
  static async getPromptsByCategory(category: string): Promise<PromptTemplate[]> {
    const { data, error } = await supabase
      .from('prompt_templates')
      .select('*')
      .eq('category', category)
      .eq('is_active', true)
      .order('name', { ascending: true });

    if (error) {
      console.error('Error fetching prompts by category:', error);
      throw error;
    }

    return data || [];
  }

  /**
   * Get a specific prompt by ID
   */
  static async getPromptById(id: string): Promise<PromptTemplate | null> {
    const { data, error } = await supabase
      .from('prompt_templates')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if ((error as any).code === 'PGRST116') {
        return null; // Not found
      }
      console.error('Error fetching prompt:', error);
      throw error;
    }

    return data;
  }

  /**
   * Create a new prompt template
   */
  static async createPrompt(
    prompt: Omit<PromptTemplate, 'id' | 'created_at' | 'updated_at'>
  ): Promise<PromptTemplate> {
    const { data, error } = await supabase
      .from('prompt_templates')
      .insert({
        ...prompt,
        is_active: true,
        version: 1
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating prompt:', error);
      throw error;
    }

    return data;
  }

  /**
   * Update a prompt template
   */
  static async updatePrompt(
    id: string, 
    updates: Partial<Omit<PromptTemplate, 'id' | 'created_at' | 'created_by'>>
  ): Promise<PromptTemplate> {
    const { data, error } = await supabase
      .from('prompt_templates')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating prompt:', error);
      throw error;
    }

    return data;
  }

  /**
   * Delete a prompt template (soft delete by setting is_active to false)
   */
  static async deletePrompt(id: string): Promise<void> {
    const { error } = await supabase
      .from('prompt_templates')
      .update({ 
        is_active: false,
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (error) {
      console.error('Error deleting prompt:', error);
      throw error;
    }
  }

  /**
   * Get prompt for a specific module by module ID
   */
  static async getPromptForModule(moduleId: string): Promise<PromptTemplate | null> {
    console.log(`PromptService: Searching for prompt with module_id: ${moduleId}`);
    
    const { data, error } = await supabase
      .from('prompt_templates')
      .select('*')
      .eq('module_id', moduleId)
      .eq('is_active', true)
      .order('version', { ascending: false })
      .limit(1)
      .single();

    if (error) {
      if ((error as any).code === 'PGRST116') {
        console.log(`PromptService: No prompt found for module_id: ${moduleId}`);
        return null; // Not found
      }
      console.error('PromptService: Error fetching prompt for module:', error);
      throw error;
    }

    console.log(`PromptService: Found prompt for module: ${data?.name} (version ${data?.version})`);
    return data;
  }

  /**
   * Get prompt for a specific module/feature (DEPRECATED - use getPromptForModule instead)
   * Kept for backward compatibility
   */
  static async getPromptForFeature(featureName: string): Promise<PromptTemplate | null> {
    console.log(`PromptService: [DEPRECATED] Searching for prompt with pattern: "%${featureName}%" - consider using getPromptForModule instead`);
    
    const { data, error } = await supabase
      .from('prompt_templates')
      .select('*')
      .ilike('name', `%${featureName}%`)
      .eq('is_active', true)
      .order('version', { ascending: false })
      .limit(1)
      .single();

    if (error) {
      if ((error as any).code === 'PGRST116') {
        console.log('PromptService: No prompt found for feature (PGRST116)');
        return null; // Not found
      }
      console.error('PromptService: Error fetching prompt for feature:', error);
      throw error;
    }

    console.log(`PromptService: Found prompt: ${data?.name || 'null'}`);
    return data;
  }

  /**
   * Search prompts by name or description
   */
  static async searchPrompts(searchTerm: string): Promise<PromptTemplate[]> {
    const { data, error } = await supabase
      .from('prompt_templates')
      .select('*')
      .or(`name.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`)
      .eq('is_active', true)
      .order('name', { ascending: true });

    if (error) {
      console.error('Error searching prompts:', error);
      throw error;
    }

    return data || [];
  }

  /**
   * Create default prompts for the system (general-purpose prompts only)
   * Note: Module-specific prompts should be created via migration scripts to ensure proper module_id linking
   */
  static async createDefaultPrompts(createdBy: string): Promise<void> {
    const defaultPrompts = [
      {
        name: 'Module Progress Analysis',
        description: 'Provides insights based on user progress through coaching modules',
        category: 'modules' as const,
        prompt_text: `You are a coaching expert analyzing a user's progress through a specific module.

Based on their progress percentage, engagement, and any responses they've provided:

1. Acknowledge their current progress
2. Identify patterns in their engagement
3. Suggest next steps to maximize learning
4. Provide encouragement for continued growth
5. Offer specific tips relevant to this module

Be supportive, specific, and action-oriented in your analysis.`,
        created_by: createdBy
      },
      {
        name: 'General Coaching Analysis',
        description: 'General-purpose prompt for analyzing user inputs and providing coaching insights',
        category: 'general' as const,
        prompt_text: `You are a professional life coach providing personalized insights based on user input.

Analyze the provided information and offer:
1. Clear observations about their current situation
2. Strengths to build upon
3. Growth opportunities
4. Practical next steps
5. Supportive encouragement

Maintain a warm, professional tone that empowers and motivates the user toward positive change.`,
        created_by: createdBy
      }
    ];

    for (const prompt of defaultPrompts) {
      try {
        // Check if prompt already exists to avoid duplicates
        const existingPrompts = await this.searchPrompts(prompt.name);
        const exists = existingPrompts.some(p => p.name === prompt.name && p.is_active);
        
        if (!exists) {
          await this.createPrompt(prompt);
          console.log(`PromptService: Created default prompt: ${prompt.name}`);
        } else {
          console.log(`PromptService: Default prompt already exists: ${prompt.name}`);
        }
      } catch (error) {
        console.error(`PromptService: Failed to create default prompt: ${prompt.name}`, error);
      }
    }
  }
}