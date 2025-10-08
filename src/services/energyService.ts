import { supabase } from '../lib/supabase';

export interface EnergyItem {
  tab_name: 'givers' | 'takers' | 'balance';
  item_number: number;
  text_field_1: string;
  text_field_2: string;
}

export class EnergyService {
  /**
   * Load user's energy data
   */
  static async getUserEnergyData(userId: string): Promise<EnergyItem[]> {
    const { data, error } = await supabase
      .from('user_energy_data')
      .select('tab_name, item_number, text_field_1, text_field_2')
      .eq('user_id', userId)
      .order('tab_name')
      .order('item_number');

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.error('Error loading energy data:', error);
      throw error;
    }

    // Return existing data or empty defaults
    if (!data || data.length === 0) {
      const defaultData: EnergyItem[] = [];

      // Givers tab: 10 items, single text field
      for (let i = 1; i <= 10; i++) {
        defaultData.push({
          tab_name: 'givers',
          item_number: i,
          text_field_1: '',
          text_field_2: ''
        });
      }

      // Takers tab: 10 items, single text field
      for (let i = 1; i <= 10; i++) {
        defaultData.push({
          tab_name: 'takers',
          item_number: i,
          text_field_1: '',
          text_field_2: ''
        });
      }

      // Balance tab: User can add up to 10 pairs
      // Start with 1 empty pair
      defaultData.push({
        tab_name: 'balance',
        item_number: 1,
        text_field_1: '',
        text_field_2: ''
      });

      return defaultData;
    }

    return data;
  }

  /**
   * Save user's energy data
   */
  static async saveEnergyData(
    userId: string,
    items: EnergyItem[]
  ): Promise<void> {
    // Filter out empty items and prepare for upsert
    const upsertData = items
      .filter(item => item.text_field_1.trim() || item.text_field_2.trim())
      .map(item => ({
        user_id: userId,
        tab_name: item.tab_name,
        item_number: item.item_number,
        text_field_1: item.text_field_1,
        text_field_2: item.text_field_2,
        updated_at: new Date().toISOString()
      }));

    if (upsertData.length === 0) {
      // If all items are empty, delete all records
      const { error } = await supabase
        .from('user_energy_data')
        .delete()
        .eq('user_id', userId);

      if (error) {
        console.error('Error deleting energy data:', error);
        throw error;
      }
      return;
    }

    const { error } = await supabase
      .from('user_energy_data')
      .upsert(upsertData, {
        onConflict: 'user_id,tab_name,item_number'
      });

    if (error) {
      console.error('Error saving energy data:', error);
      throw error;
    }
  }
}
