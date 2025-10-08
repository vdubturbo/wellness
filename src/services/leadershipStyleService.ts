import { supabase } from '../lib/supabase';

export interface LeadershipStyleData {
  response_text: string;
}

export class LeadershipStyleService {
  /**
   * Load user's leadership style response
   */
  static async getUserLeadershipStyle(userId: string): Promise<LeadershipStyleData> {
    const { data, error } = await supabase
      .from('user_leadership_style')
      .select('response_text')
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.error('Error loading leadership style:', error);
      throw error;
    }

    // Return existing data or empty defaults
    return data || {
      response_text: ''
    };
  }

  /**
   * Save user's leadership style response
   */
  static async saveLeadershipStyle(
    userId: string,
    data: LeadershipStyleData
  ): Promise<void> {
    const { error } = await supabase
      .from('user_leadership_style')
      .upsert(
        {
          user_id: userId,
          ...data,
          updated_at: new Date().toISOString()
        },
        {
          onConflict: 'user_id'
        }
      );

    if (error) {
      console.error('Error saving leadership style:', error);
      throw error;
    }
  }
}
