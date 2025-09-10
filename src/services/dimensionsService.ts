import { supabase, DimensionItem, UserDimensionPreference, DEFAULT_DIMENSIONS } from '../lib/supabase';

export class DimensionsService {
  /**
   * Get all dimensions from the database
   */
  static async getAllDimensions(): Promise<DimensionItem[]> {
    try {
      const { data, error } = await supabase
        .from('dimensions')
        .select('*')
        .order('default_order', { ascending: true });

      if (error) {
        console.error('Error fetching dimensions:', error);
        // If table doesn't exist, return default dimensions
        if (error.message?.includes('relation "dimensions" does not exist')) {
          console.warn('Dimensions table not found, using default dimensions');
          return DEFAULT_DIMENSIONS.map((d, index) => ({
            ...d,
            order_position: index + 1
          }));
        }
        throw error;
      }

      const mappedData = data.map((d: any) => ({
        id: d.id,
        title: d.title,
        description: d.description,
        order_position: d.default_order
      }));
      
      // Remove duplicates based on ID first
      let uniqueData = mappedData.filter((dimension: any, index: number, self: any[]) => {
        const firstIndex = self.findIndex((d: any) => d.id === dimension.id);
        if (firstIndex !== index) {
          console.warn(`Duplicate dimension found by ID: ${dimension.id} (${dimension.title})`);
          return false;
        }
        return true;
      });
      
      // Also remove duplicates by title (in case there are different IDs with same titles)
      const seenTitles = new Set<string>();
      uniqueData = uniqueData.filter((dimension: any) => {
        if (seenTitles.has(dimension.title)) {
          console.warn(`Duplicate dimension found by title: ${dimension.title} (ID: ${dimension.id})`);
          return false;
        }
        seenTitles.add(dimension.title);
        return true;
      });
      
      console.log('Dimensions loaded from database:', mappedData);
      console.log('Number of dimensions before deduplication:', mappedData.length);
      console.log('Number of dimensions after deduplication:', uniqueData.length);
      console.log('Dimension IDs:', uniqueData.map((d: any) => d.id));
      
      if (mappedData.length !== uniqueData.length) {
        console.warn('Found duplicate dimensions in database! Removed duplicates.');
      }
      
      // Ensure we have exactly 6 dimensions (fallback to default if not)
      if (uniqueData.length !== 6) {
        console.warn(`Expected 6 dimensions but got ${uniqueData.length}. Using default dimensions.`);
        return DEFAULT_DIMENSIONS.map((d, index) => ({
          ...d,
          order_position: index + 1
        }));
      }
      
      return uniqueData;
    } catch (error) {
      console.error('Database error, falling back to default dimensions:', error);
      return DEFAULT_DIMENSIONS.map((d, index) => ({
        ...d,
        order_position: index + 1
      }));
    }
  }

  /**
   * Get user's custom dimension ordering, or default ordering if none exists
   */
  static async getUserDimensions(userId: string): Promise<DimensionItem[]> {
    try {
      // First get all dimensions
      const dimensions = await this.getAllDimensions();
      
      // Then get user's preferences
      const { data: preferences, error } = await supabase
        .from('user_dimension_preferences')
        .select('*')
        .eq('user_id', userId)
        .order('order_position', { ascending: true });

      if (error) {
        console.error('Error fetching user preferences:', error);
        throw error;
      }

      // If user has no preferences, return default ordering
      if (!preferences || preferences.length === 0) {
        return dimensions;
      }

      // Remove duplicate preferences (keep the latest one based on updated_at)
      const uniquePreferences = preferences.filter((pref: any, index: number, self: any[]) => 
        index === self.findIndex(p => p.dimension_id === pref.dimension_id)
      );
      
      if (preferences.length !== uniquePreferences.length) {
        console.warn('Found duplicate user preferences! Removed duplicates.');
      }
      
      // Create a map of dimension preferences including text fields
      const preferencesMap = new Map<string, {
        order_position: number;
        text_field_2?: string;
      }>(
        uniquePreferences.map((p: any) => [p.dimension_id, {
          order_position: p.order_position,
          text_field_2: p.text_field_2
        }])
      );

      // Sort dimensions according to user preferences and include text fields
      const result = dimensions
        .map(dimension => {
          const userPref = preferencesMap.get(dimension.id);
          return {
            ...dimension,
            order_position: (userPref?.order_position ?? dimension.order_position) as number,
            text_field_2: userPref?.text_field_2
          };
        })
        .sort((a, b) => {
          const aPos = typeof a.order_position === 'number' ? a.order_position : 0;
          const bPos = typeof b.order_position === 'number' ? b.order_position : 0;
          return aPos - bPos;
        });
      
      console.log('Final dimensions for user:', result);
      console.log('Number of final dimensions:', result.length);
      console.log('Final dimension IDs:', result.map(d => d.id));
      
      return result;

    } catch (error) {
      console.error('Error getting user dimensions:', error);
      throw error;
    }
  }

  /**
   * Save user's dimension ordering preferences
   */
  static async saveUserDimensionOrder(userId: string, orderedDimensions: DimensionItem[]): Promise<void> {
    try {
      // First, delete existing preferences
      const { error: deleteError } = await supabase
        .from('user_dimension_preferences')
        .delete()
        .eq('user_id', userId);

      if (deleteError) {
        console.error('Error deleting existing preferences:', deleteError);
        // If table doesn't exist, warn but don't fail completely
        if (deleteError.message?.includes('relation "user_dimension_preferences" does not exist')) {
          console.warn('Database tables not set up yet. Please run the migration script.');
          return;
        }
        throw deleteError;
      }

      // Then insert new preferences (only include text_field_2 for now)
      const preferences = orderedDimensions.map((dimension, index) => ({
        user_id: userId,
        dimension_id: dimension.id,
        order_position: index + 1,
        text_field_2: dimension.text_field_2 || null
      }));

      const { error: insertError } = await supabase
        .from('user_dimension_preferences')
        .insert(preferences);

      if (insertError) {
        console.error('Error inserting new preferences:', insertError);
        // If table doesn't exist, warn but don't fail completely
        if (insertError.message?.includes('relation "user_dimension_preferences" does not exist')) {
          console.warn('Database tables not set up yet. Please run the migration script.');
          return;
        }
        // If column doesn't exist, try without text_field_2
        if (insertError.message?.includes('text_field_2') && insertError.message?.includes('not found')) {
          console.warn('text_field_2 column not found. Saving without text content. Please run the migration script.');
          // Retry without text_field_2
          const preferencesWithoutText = orderedDimensions.map((dimension, index) => ({
            user_id: userId,
            dimension_id: dimension.id,
            order_position: index + 1
          }));
          
          const { error: retryError } = await supabase
            .from('user_dimension_preferences')
            .insert(preferencesWithoutText);
            
          if (retryError) {
            console.error('Error inserting preferences without text:', retryError);
            throw retryError;
          }
          console.log('Successfully saved user dimension preferences (without text content)');
          return;
        }
        throw insertError;
      }

      console.log('Successfully saved user dimension preferences');

    } catch (error) {
      console.error('Error saving user dimension order:', error);
      // Don't throw error if it's just a missing table - let the app continue working
      if (error instanceof Error && error.message?.includes('relation') && error.message?.includes('does not exist')) {
        console.warn('Database not fully set up. App will work with local data only.');
        return;
      }
      throw error;
    }
  }

  /**
   * Reset user's dimensions to default ordering
   */
  static async resetUserDimensions(userId: string): Promise<void> {
    const { error } = await supabase
      .from('user_dimension_preferences')
      .delete()
      .eq('user_id', userId);

    if (error) {
      console.error('Error resetting user dimensions:', error);
      throw error;
    }
  }

  /**
   * Get a single dimension by ID
   */
  static async getDimensionById(dimensionId: string): Promise<DimensionItem | null> {
    const { data, error } = await supabase
      .from('dimensions')
      .select('*')
      .eq('id', dimensionId)
      .single();

    if (error) {
      if ((error as any).code === 'PGRST116') {
        return null; // Not found
      }
      console.error('Error fetching dimension:', error);
      throw error;
    }

    return {
      id: data.id,
      title: data.title,
      description: data.description,
      order_position: data.default_order
    };
  }
}