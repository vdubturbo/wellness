import { supabase } from '../lib/supabase';

export interface TenRevealsItem {
  question_number: number;
  response_text: string;
}

export class TenRevealsService {
  /**
   * Load user's ten reveals responses
   */
  static async getUserTenReveals(userId: string): Promise<TenRevealsItem[]> {
    const { data, error } = await supabase
      .from('user_ten_reveals')
      .select('question_number, response_text')
      .eq('user_id', userId)
      .order('question_number');

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.error('Error loading ten reveals:', error);
      throw error;
    }

    // Return existing data or empty defaults (11 questions)
    if (!data || data.length === 0) {
      return Array.from({ length: 11 }, (_, i) => ({
        question_number: i + 1,
        response_text: ''
      }));
    }

    return data;
  }

  /**
   * Save user's ten reveals responses
   */
  static async saveTenReveals(
    userId: string,
    items: TenRevealsItem[]
  ): Promise<void> {
    // Filter out empty items and prepare for upsert
    const upsertData = items
      .filter(item => item.response_text.trim())
      .map(item => ({
        user_id: userId,
        question_number: item.question_number,
        response_text: item.response_text,
        updated_at: new Date().toISOString()
      }));

    if (upsertData.length === 0) {
      // If all items are empty, delete all records
      const { error } = await supabase
        .from('user_ten_reveals')
        .delete()
        .eq('user_id', userId);

      if (error) {
        console.error('Error deleting ten reveals:', error);
        throw error;
      }
      return;
    }

    const { error } = await supabase
      .from('user_ten_reveals')
      .upsert(upsertData, {
        onConflict: 'user_id,question_number'
      });

    if (error) {
      console.error('Error saving ten reveals:', error);
      throw error;
    }
  }
}
