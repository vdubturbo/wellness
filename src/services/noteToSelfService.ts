import { supabase } from '../lib/supabase';

export interface NoteToSelfItem {
  id?: string;
  note_date: string; // ISO date string (YYYY-MM-DD)
  note_text: string;
}

export class NoteToSelfService {
  /**
   * Load user's notes to self
   */
  static async getUserNotes(userId: string): Promise<NoteToSelfItem[]> {
    const { data, error } = await supabase
      .from('user_note_to_self')
      .select('id, note_date, note_text')
      .eq('user_id', userId)
      .order('note_date', { ascending: false }); // Most recent first

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.error('Error loading notes to self:', error);
      throw error;
    }

    // Return existing data or one empty note for today
    if (!data || data.length === 0) {
      return [{
        note_date: new Date().toISOString().split('T')[0], // Today's date in YYYY-MM-DD
        note_text: ''
      }];
    }

    return data;
  }

  /**
   * Save user's notes to self
   */
  static async saveNotes(
    userId: string,
    notes: NoteToSelfItem[]
  ): Promise<void> {
    // First, delete all existing notes for this user
    const { error: deleteError } = await supabase
      .from('user_note_to_self')
      .delete()
      .eq('user_id', userId);

    if (deleteError) {
      console.error('Error deleting existing notes:', deleteError);
      throw deleteError;
    }

    // Filter out empty notes and prepare for insert
    const insertData = notes
      .filter(note => note.note_text.trim())
      .map(note => ({
        user_id: userId,
        note_date: note.note_date,
        note_text: note.note_text,
        updated_at: new Date().toISOString()
      }));

    if (insertData.length === 0) {
      // No notes to insert, we already deleted them
      return;
    }

    const { error } = await supabase
      .from('user_note_to_self')
      .insert(insertData);

    if (error) {
      console.error('Error saving notes:', error);
      throw error;
    }
  }
}
