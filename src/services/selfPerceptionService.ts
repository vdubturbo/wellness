import { supabase } from '../lib/supabase';

export interface SelfPerceptionData {
  question_1: string;
  question_2: string;
  question_3: string;
}

export class SelfPerceptionService {
  /**
   * Load user's self-perception responses
   */
  static async getUserSelfPerception(userId: string): Promise<SelfPerceptionData> {
    const { data, error } = await supabase
      .from('user_self_perception')
      .select('question_1, question_2, question_3')
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.error('Error loading self-perception:', error);
      throw error;
    }

    // Return existing data or empty defaults
    return data || {
      question_1: '',
      question_2: '',
      question_3: ''
    };
  }

  /**
   * Save user's self-perception responses
   */
  static async saveSelfPerception(
    userId: string,
    data: SelfPerceptionData
  ): Promise<void> {
    const { error } = await supabase
      .from('user_self_perception')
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
      console.error('Error saving self-perception:', error);
      throw error;
    }
  }
}
