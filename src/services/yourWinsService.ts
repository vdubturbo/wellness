import { supabase } from '../lib/supabase';

export interface WinItem {
  id: number;
  text: string;
}

export class YourWinsService {
  /**
   * Get user's wins from the database
   */
  static async getUserWins(userId: string): Promise<WinItem[]> {
    try {
      const { data, error } = await supabase
        .from('user_wins')
        .select('*')
        .eq('user_id', userId)
        .order('win_number', { ascending: true });

      if (error) {
        console.error('Error fetching user wins:', error);
        // If table doesn't exist, return empty array with 10 items
        if (error.message?.includes('relation "user_wins" does not exist')) {
          console.warn('User wins table not found, returning empty wins');
          return Array.from({ length: 10 }, (_, i) => ({ id: i + 1, text: '' }));
        }
        throw error;
      }

      // Create array of 10 wins, filling in from database or empty
      const winsArray: WinItem[] = Array.from({ length: 10 }, (_, i) => {
        const existingWin = data?.find((win: any) => win.win_number === i + 1);
        return {
          id: i + 1,
          text: existingWin?.win_text || ''
        };
      });

      console.log('Wins loaded from database:', winsArray);
      return winsArray;

    } catch (error) {
      console.error('Database error, falling back to empty wins:', error);
      return Array.from({ length: 10 }, (_, i) => ({ id: i + 1, text: '' }));
    }
  }

  /**
   * Save user's wins to the database
   */
  static async saveUserWins(userId: string, wins: WinItem[]): Promise<void> {
    try {
      // First, delete existing wins for this user
      const { error: deleteError } = await supabase
        .from('user_wins')
        .delete()
        .eq('user_id', userId);

      if (deleteError) {
        console.error('Error deleting existing wins:', deleteError);
        // If table doesn't exist, warn but don't fail completely
        if (deleteError.message?.includes('relation "user_wins" does not exist')) {
          console.warn('Database tables not set up yet. Please run the migration script.');
          return;
        }
        throw deleteError;
      }

      // Filter out empty wins and prepare for insertion
      const nonEmptyWins = wins.filter(win => win.text.trim() !== '');

      if (nonEmptyWins.length === 0) {
        console.log('No wins to save (all empty)');
        return;
      }

      // Then insert new wins
      const winsToInsert = nonEmptyWins.map((win) => ({
        user_id: userId,
        win_number: win.id,
        win_text: win.text.trim()
      }));

      const { error: insertError } = await supabase
        .from('user_wins')
        .insert(winsToInsert);

      if (insertError) {
        console.error('Error inserting new wins:', insertError);
        // If table doesn't exist, warn but don't fail completely
        if (insertError.message?.includes('relation "user_wins" does not exist')) {
          console.warn('Database tables not set up yet. Please run the migration script.');
          return;
        }
        throw insertError;
      }

      console.log('Successfully saved user wins');

    } catch (error) {
      console.error('Error saving user wins:', error);
      // Don't throw error if it's just a missing table - let the app continue working
      if (error instanceof Error && error.message?.includes('relation') && error.message?.includes('does not exist')) {
        console.warn('Database not fully set up. App will work with local data only.');
        return;
      }
      throw error;
    }
  }

  /**
   * Clear all wins for a user
   */
  static async clearUserWins(userId: string): Promise<void> {
    const { error } = await supabase
      .from('user_wins')
      .delete()
      .eq('user_id', userId);

    if (error) {
      console.error('Error clearing user wins:', error);
      throw error;
    }
  }
}