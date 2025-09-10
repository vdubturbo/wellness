import { supabase, Profile } from '../lib/supabase';

export class ProfileService {
  /**
   * Get user profile by ID
   */
  static async getProfile(userId: string): Promise<Profile | null> {
    try {
      console.log('ProfileService: Querying profiles table for user:', userId);
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      console.log('ProfileService: Query result:', { data, error });

      if (error) {
        if ((error as any).code === 'PGRST116') {
          console.log('ProfileService: Profile not found (404)');
          return null; // Profile not found
        }
        console.error('ProfileService: Query error:', error);
        throw error;
      }

      console.log('ProfileService: Profile found:', data);
      return data;
    } catch (error) {
      console.error('ProfileService: Error fetching profile:', error);
      throw error;
    }
  }

  /**
   * Create a new user profile
   */
  static async createProfile(userId: string, email: string, fullName?: string): Promise<Profile> {
    try {
      console.log('ProfileService: Creating profile for user:', userId);
      
      const { data, error } = await supabase
        .from('profiles')
        .insert({
          id: userId,
          email,
          full_name: fullName,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) throw error;
      
      console.log('ProfileService: Profile created:', data);
      return data;
    } catch (error) {
      console.error('ProfileService: Error creating profile:', error);
      throw error;
    }
  }


  /**
   * Update user profile
   */
  static async updateProfile(userId: string, updates: Partial<Profile>): Promise<Profile> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  }

  /**
   * Upload avatar image to Supabase Storage
   */
  static async uploadAvatar(userId: string, file: File): Promise<string> {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${userId}-${Math.random()}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      // Upload file to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      return data.publicUrl;
    } catch (error) {
      console.error('Error uploading avatar:', error);
      throw error;
    }
  }

  /**
   * Delete old avatar from storage
   */
  static async deleteAvatar(avatarUrl: string): Promise<void> {
    try {
      // Extract file path from URL
      const urlParts = avatarUrl.split('/');
      const fileName = urlParts[urlParts.length - 1];
      const filePath = `avatars/${fileName}`;

      const { error } = await supabase.storage
        .from('avatars')
        .remove([filePath]);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting avatar:', error);
      // Don't throw error for avatar deletion failures
    }
  }

  /**
   * Update profile with new avatar
   */
  static async updateAvatar(userId: string, file: File): Promise<Profile> {
    try {
      // Get current profile to get old avatar URL
      const currentProfile = await this.getProfile(userId);
      
      // Upload new avatar
      const newAvatarUrl = await this.uploadAvatar(userId, file);
      
      // Update profile with new avatar URL
      const updatedProfile = await this.updateProfile(userId, {
        avatar_url: newAvatarUrl
      });

      // Delete old avatar if it exists
      if (currentProfile?.avatar_url) {
        await this.deleteAvatar(currentProfile.avatar_url);
      }

      return updatedProfile;
    } catch (error) {
      console.error('Error updating avatar:', error);
      throw error;
    }
  }
}