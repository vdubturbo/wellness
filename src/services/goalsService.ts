import { supabase } from '../lib/supabase';

export interface GoalItem {
  id?: string;
  goal_text: string;
  order_position: number;
  is_completed: boolean;
}

export class GoalsService {
  /**
   * Load user's goals
   */
  static async getUserGoals(userId: string): Promise<GoalItem[]> {
    const { data, error } = await supabase
      .from('user_goals')
      .select('id, goal_text, order_position, is_completed')
      .eq('user_id', userId)
      .order('order_position');

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.error('Error loading goals:', error);
      throw error;
    }

    // Return existing data or one empty goal to start
    if (!data || data.length === 0) {
      return [{
        goal_text: '',
        order_position: 0,
        is_completed: false
      }];
    }

    return data;
  }

  /**
   * Save user's goals
   */
  static async saveGoals(
    userId: string,
    goals: GoalItem[]
  ): Promise<void> {
    // First, delete all existing goals for this user
    const { error: deleteError } = await supabase
      .from('user_goals')
      .delete()
      .eq('user_id', userId);

    if (deleteError) {
      console.error('Error deleting existing goals:', deleteError);
      throw deleteError;
    }

    // Filter out empty goals and prepare for insert
    const insertData = goals
      .filter(goal => goal.goal_text.trim())
      .map((goal, index) => ({
        user_id: userId,
        goal_text: goal.goal_text,
        order_position: index,
        is_completed: goal.is_completed || false,
        updated_at: new Date().toISOString()
      }));

    if (insertData.length === 0) {
      // No goals to insert, we already deleted them
      return;
    }

    const { error } = await supabase
      .from('user_goals')
      .insert(insertData);

    if (error) {
      console.error('Error saving goals:', error);
      throw error;
    }
  }
}
