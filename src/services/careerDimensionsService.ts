import { supabase } from '../lib/supabase';

export interface CareerDimensionItem {
  dimension_number: number;
  order_position: number;
  response_text: string;
  numerical_value_1: number | null;
  numerical_value_2: number | null;
}

// Default career dimensions
const DEFAULT_DIMENSIONS = [
  { number: 1, label: 'Career Dimension 1' },
  { number: 2, label: 'Career Dimension 2' },
  { number: 3, label: 'Career Dimension 3' },
  { number: 4, label: 'Career Dimension 4' },
  { number: 5, label: 'Career Dimension 5' },
  { number: 6, label: 'Career Dimension 6' }
];

export class CareerDimensionsService {
  /**
   * Load user's career dimensions
   */
  static async getUserCareerDimensions(userId: string): Promise<CareerDimensionItem[]> {
    const { data, error } = await supabase
      .from('user_career_dimensions')
      .select('dimension_number, order_position, response_text, numerical_value_1, numerical_value_2')
      .eq('user_id', userId)
      .order('order_position');

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.error('Error loading career dimensions:', error);
      throw error;
    }

    // Return existing data or empty defaults (6 dimensions in default order)
    if (!data || data.length === 0) {
      return DEFAULT_DIMENSIONS.map(d => ({
        dimension_number: d.number,
        order_position: d.number,
        response_text: '',
        numerical_value_1: null,
        numerical_value_2: null
      }));
    }

    return data;
  }

  /**
   * Save user's career dimensions
   */
  static async saveCareerDimensions(
    userId: string,
    dimensions: CareerDimensionItem[]
  ): Promise<void> {
    const upsertData = dimensions.map(dim => ({
      user_id: userId,
      dimension_number: dim.dimension_number,
      order_position: dim.order_position,
      response_text: dim.response_text,
      numerical_value_1: dim.numerical_value_1,
      numerical_value_2: dim.numerical_value_2,
      updated_at: new Date().toISOString()
    }));

    const { error } = await supabase
      .from('user_career_dimensions')
      .upsert(upsertData, {
        onConflict: 'user_id,dimension_number'
      });

    if (error) {
      console.error('Error saving career dimensions:', error);
      throw error;
    }
  }
}
