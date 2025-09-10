import { supabase, DimensionItem, UserDimensionPreference, DEFAULT_DIMENSIONS } from '../lib/supabase';

export class DimensionsService {
  /**
   * Get all dimensions from the database
   */
  static async getAllDimensions(): Promise<DimensionItem[]> {
    const { data, error } = await supabase
      .from('dimensions')
      .select('*')
      .order('default_order', { ascending: true });

    if (error) {
      console.error('Error fetching dimensions:', error);
      throw error;
    }

    return data.map((d: any) => ({
      id: d.id,
      title: d.title,
      description: d.description,
      order_position: d.default_order
    }));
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

      // Create a map of dimension preferences including text fields
      const preferencesMap = new Map<string, {
        order_position: number;
        text_field_1?: string;
        text_field_2?: string;
      }>(
        preferences.map((p: any) => [p.dimension_id, {
          order_position: p.order_position,
          text_field_1: p.text_field_1,
          text_field_2: p.text_field_2
        }])
      );

      // Sort dimensions according to user preferences and include text fields
      return dimensions
        .map(dimension => {
          const userPref = preferencesMap.get(dimension.id);
          return {
            ...dimension,
            order_position: (userPref?.order_position ?? dimension.order_position) as number,
            text_field_1: userPref?.text_field_1,
            text_field_2: userPref?.text_field_2
          };
        })
        .sort((a, b) => {
          const aPos = typeof a.order_position === 'number' ? a.order_position : 0;
          const bPos = typeof b.order_position === 'number' ? b.order_position : 0;
          return aPos - bPos;
        });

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
        throw deleteError;
      }

      // Then insert new preferences
      const preferences: Omit<UserDimensionPreference, 'id' | 'created_at' | 'updated_at'>[] = 
        orderedDimensions.map((dimension, index) => ({
          user_id: userId,
          dimension_id: dimension.id,
          order_position: index + 1,
          text_field_1: dimension.text_field_1,
          text_field_2: dimension.text_field_2
        }));

      const { error: insertError } = await supabase
        .from('user_dimension_preferences')
        .insert(preferences);

      if (insertError) {
        console.error('Error inserting new preferences:', insertError);
        throw insertError;
      }

    } catch (error) {
      console.error('Error saving user dimension order:', error);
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