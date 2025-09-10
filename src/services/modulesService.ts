import { supabase, Module } from '../lib/supabase';

export class ModulesService {
  /**
   * Get all active modules
   */
  static async getAllModules(): Promise<Module[]> {
    console.log('ModulesService: Fetching all active modules');
    
    const { data, error } = await supabase
      .from('modules')
      .select('*')
      .eq('is_active', true)
      .order('order_position', { ascending: true });

    if (error) {
      console.error('ModulesService: Error fetching modules:', error);
      throw error;
    }

    console.log(`ModulesService: Found ${data?.length || 0} modules`);
    return data || [];
  }

  /**
   * Get modules by category
   */
  static async getModulesByCategory(category: string): Promise<Module[]> {
    console.log(`ModulesService: Fetching modules for category: ${category}`);
    
    const { data, error } = await supabase
      .from('modules')
      .select('*')
      .eq('category', category)
      .eq('is_active', true)
      .order('order_position', { ascending: true });

    if (error) {
      console.error('ModulesService: Error fetching modules by category:', error);
      throw error;
    }

    console.log(`ModulesService: Found ${data?.length || 0} modules in category ${category}`);
    return data || [];
  }

  /**
   * Get a specific module by ID
   */
  static async getModuleById(id: string): Promise<Module | null> {
    console.log(`ModulesService: Fetching module with ID: ${id}`);
    
    const { data, error } = await supabase
      .from('modules')
      .select('*')
      .eq('id', id)
      .eq('is_active', true)
      .single();

    if (error) {
      if ((error as any).code === 'PGRST116') {
        console.log(`ModulesService: Module not found: ${id}`);
        return null; // Not found
      }
      console.error('ModulesService: Error fetching module:', error);
      throw error;
    }

    console.log(`ModulesService: Found module: ${data?.title}`);
    return data;
  }

  /**
   * Get a module by title (for backward compatibility)
   */
  static async getModuleByTitle(title: string): Promise<Module | null> {
    console.log(`ModulesService: Fetching module with title: "${title}"`);
    
    const { data, error } = await supabase
      .from('modules')
      .select('*')
      .eq('title', title)
      .eq('is_active', true)
      .single();

    if (error) {
      if ((error as any).code === 'PGRST116') {
        console.log(`ModulesService: Module not found with title: ${title}`);
        return null; // Not found
      }
      console.error('ModulesService: Error fetching module by title:', error);
      throw error;
    }

    console.log(`ModulesService: Found module by title: ${data?.title} (ID: ${data?.id})`);
    return data;
  }

  /**
   * Create a new module (admin only)
   */
  static async createModule(
    module: Omit<Module, 'id' | 'created_at' | 'updated_at'>
  ): Promise<Module> {
    console.log(`ModulesService: Creating new module: ${module.title}`);
    
    const { data, error } = await supabase
      .from('modules')
      .insert({
        ...module,
        is_active: true
      })
      .select()
      .single();

    if (error) {
      console.error('ModulesService: Error creating module:', error);
      throw error;
    }

    console.log(`ModulesService: Created module: ${data.title} (ID: ${data.id})`);
    return data;
  }

  /**
   * Update a module (admin only)
   */
  static async updateModule(
    id: string, 
    updates: Partial<Omit<Module, 'id' | 'created_at'>>
  ): Promise<Module> {
    console.log(`ModulesService: Updating module: ${id}`);
    
    const { data, error } = await supabase
      .from('modules')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('ModulesService: Error updating module:', error);
      throw error;
    }

    console.log(`ModulesService: Updated module: ${data.title}`);
    return data;
  }

  /**
   * Delete a module (soft delete by setting is_active to false)
   */
  static async deleteModule(id: string): Promise<void> {
    console.log(`ModulesService: Soft deleting module: ${id}`);
    
    const { error } = await supabase
      .from('modules')
      .update({ 
        is_active: false,
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (error) {
      console.error('ModulesService: Error deleting module:', error);
      throw error;
    }

    console.log(`ModulesService: Successfully soft deleted module: ${id}`);
  }
}