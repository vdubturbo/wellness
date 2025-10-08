import { supabase } from '../lib/supabase';

export interface CircleInfluenceItem {
  item_number: number;
  response_text: string;
}

export class CircleInfluenceService {
  /**
   * Load user's circle of influence items
   */
  static async getUserCircleInfluence(userId: string): Promise<CircleInfluenceItem[]> {
    const { data, error } = await supabase
      .from('user_circle_influence')
      .select('item_number, response_text')
      .eq('user_id', userId)
      .order('item_number');

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.error('Error loading circle of influence:', error);
      throw error;
    }

    // Return existing data or empty defaults (6 items)
    if (!data || data.length === 0) {
      return Array.from({ length: 6 }, (_, i) => ({
        item_number: i + 1,
        response_text: ''
      }));
    }

    return data;
  }

  /**
   * Save user's circle of influence items
   */
  static async saveCircleInfluence(
    userId: string,
    items: CircleInfluenceItem[]
  ): Promise<void> {
    // Filter out empty items and prepare for upsert
    const upsertData = items
      .filter(item => item.response_text.trim())
      .map(item => ({
        user_id: userId,
        item_number: item.item_number,
        response_text: item.response_text,
        updated_at: new Date().toISOString()
      }));

    if (upsertData.length === 0) {
      // If all items are empty, delete all records
      const { error } = await supabase
        .from('user_circle_influence')
        .delete()
        .eq('user_id', userId);

      if (error) {
        console.error('Error deleting circle of influence:', error);
        throw error;
      }
      return;
    }

    const { error } = await supabase
      .from('user_circle_influence')
      .upsert(upsertData, {
        onConflict: 'user_id,item_number'
      });

    if (error) {
      console.error('Error saving circle of influence:', error);
      throw error;
    }
  }
}
