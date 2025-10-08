import { supabase } from '../lib/supabase';

export interface WorryItem {
  group_number: number;
  item_number: number;
  response_text: string;
}

export class WorryListService {
  /**
   * Load user's worry list
   */
  static async getUserWorryList(userId: string): Promise<WorryItem[]> {
    const { data, error } = await supabase
      .from('user_worry_list')
      .select('group_number, item_number, response_text')
      .eq('user_id', userId)
      .order('group_number')
      .order('item_number');

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.error('Error loading worry list:', error);
      throw error;
    }

    // Return existing data or empty defaults (5 groups × 3 items)
    if (!data || data.length === 0) {
      const defaultWorries: WorryItem[] = [];
      for (let group = 1; group <= 5; group++) {
        for (let item = 1; item <= 3; item++) {
          defaultWorries.push({
            group_number: group,
            item_number: item,
            response_text: ''
          });
        }
      }
      return defaultWorries;
    }

    return data;
  }

  /**
   * Save user's worry list
   */
  static async saveWorryList(
    userId: string,
    worries: WorryItem[]
  ): Promise<void> {
    // Filter out empty worries and prepare for upsert
    const upsertData = worries
      .filter(worry => worry.response_text.trim())
      .map(worry => ({
        user_id: userId,
        group_number: worry.group_number,
        item_number: worry.item_number,
        response_text: worry.response_text,
        updated_at: new Date().toISOString()
      }));

    if (upsertData.length === 0) {
      // If all worries are empty, delete all records
      const { error } = await supabase
        .from('user_worry_list')
        .delete()
        .eq('user_id', userId);

      if (error) {
        console.error('Error deleting worry list:', error);
        throw error;
      }
      return;
    }

    const { error } = await supabase
      .from('user_worry_list')
      .upsert(upsertData, {
        onConflict: 'user_id,group_number,item_number'
      });

    if (error) {
      console.error('Error saving worry list:', error);
      throw error;
    }
  }
}
