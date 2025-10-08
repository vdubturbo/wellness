import { supabase } from '../lib/supabase';

export interface ValueItem {
  value_number: number;
  response_text: string;
}

export class ValuesStandardsService {
  /**
   * Load user's values and standards
   */
  static async getUserValuesStandards(userId: string): Promise<ValueItem[]> {
    const { data, error } = await supabase
      .from('user_values_standards')
      .select('value_number, response_text')
      .eq('user_id', userId)
      .order('value_number');

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.error('Error loading values standards:', error);
      throw error;
    }

    // Return existing data or empty defaults (5 values)
    if (!data || data.length === 0) {
      return Array.from({ length: 5 }, (_, i) => ({
        value_number: i + 1,
        response_text: ''
      }));
    }

    return data;
  }

  /**
   * Save user's values and standards
   */
  static async saveValuesStandards(
    userId: string,
    values: ValueItem[]
  ): Promise<void> {
    // Filter out empty values and prepare for upsert
    const upsertData = values
      .filter(v => v.response_text.trim())
      .map(value => ({
        user_id: userId,
        value_number: value.value_number,
        response_text: value.response_text,
        updated_at: new Date().toISOString()
      }));

    if (upsertData.length === 0) {
      // If all values are empty, delete all records
      const { error } = await supabase
        .from('user_values_standards')
        .delete()
        .eq('user_id', userId);

      if (error) {
        console.error('Error deleting values standards:', error);
        throw error;
      }
      return;
    }

    const { error } = await supabase
      .from('user_values_standards')
      .upsert(upsertData, {
        onConflict: 'user_id,value_number'
      });

    if (error) {
      console.error('Error saving values standards:', error);
      throw error;
    }
  }
}
