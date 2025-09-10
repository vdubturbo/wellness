import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase, Profile } from '../lib/supabase';
import { ProfileService } from '../services/profileService';

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string, fullName?: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  signInWithGoogle: () => Promise<{ error: any }>;
  testConnection: () => Promise<{ success: boolean; error?: any }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  
  console.log('AuthContext render - loading:', loading, 'user:', !!user);

  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      try {
        console.log('Getting initial session...');
        const { data: { session }, error } = await supabase.auth.getSession();
        console.log('Initial session result:', { session, error });

        if (error) {
          console.error('Error getting session:', error);
          setUser(null);
          setProfile(null);
        } else if (session?.user) {
          console.log('Found existing user:', session.user.email);
          setUser(session.user);
          // Create profile from user metadata instead of fetching
          const profile: Profile = {
            id: session.user.id,
            email: session.user.email || '',
            full_name: session.user.user_metadata?.full_name || session.user.user_metadata?.name || '',
            avatar_url: session.user.user_metadata?.avatar_url,
            created_at: session.user.created_at,
            updated_at: new Date().toISOString()
          };
          setProfile(profile);
        } else {
          console.log('No existing session found');
          setUser(null);
          setProfile(null);
        }
      } catch (error) {
        console.error('Error in getInitialSession:', error);
        setUser(null);
        setProfile(null);
      } finally {
        console.log('Setting loading to false');
        setLoading(false);
      }
    };

    getInitialSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event: any, session: Session | null) => {
        console.log('Auth event:', event, 'Session:', session);
        console.log('User ID:', session?.user?.id);
        console.log('Event type:', event);
        
        try {
          if (session?.user) {
            console.log('Setting user:', session.user.email);
            setUser(session.user);
            // Create profile from user metadata instead of fetching
            const profile: Profile = {
              id: session.user.id,
              email: session.user.email || '',
              full_name: session.user.user_metadata?.full_name || session.user.user_metadata?.name || '',
              avatar_url: session.user.user_metadata?.avatar_url,
              created_at: session.user.created_at,
              updated_at: new Date().toISOString()
            };
            setProfile(profile);
          } else {
            console.log('No user, clearing state');
            setUser(null);
            setProfile(null);
          }
        } catch (error) {
          console.error('Error in auth state change handler:', error);
        } finally {
          // Always set loading to false after handling auth change
          console.log('Auth state change complete, setting loading to false');
          setLoading(false);
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const fetchProfile = async (userId: string, user: User) => {
    try {
      console.log('Fetching profile for user:', userId);
      
      const email = user.email || '';
      const fullName = user.user_metadata?.full_name || user.user_metadata?.name || '';
      
      // Try to get existing profile first
      const existingProfile = await ProfileService.getProfile(userId);
      
      if (existingProfile) {
        console.log('Profile found:', existingProfile);
        setProfile(existingProfile);
      } else {
        console.log('No profile found, creating one');
        try {
          const newProfile = await ProfileService.createProfile(userId, email, fullName);
          console.log('Profile created:', newProfile);
          setProfile(newProfile);
        } catch (createError) {
          console.error('Failed to create profile in database, using fallback:', createError);
          // Fallback to basic profile from auth user data
          const basicProfile: Profile = {
            id: user.id,
            email: email,
            full_name: fullName,
            avatar_url: user.user_metadata?.avatar_url,
            created_at: user.created_at,
            updated_at: new Date().toISOString()
          };
          console.log('Created fallback profile:', basicProfile);
          setProfile(basicProfile);
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      
      // Fallback to basic profile from auth user data
      const basicProfile: Profile = {
        id: user.id,
        email: user.email || '',
        full_name: user.user_metadata?.full_name || user.user_metadata?.name || '',
        avatar_url: user.user_metadata?.avatar_url,
        created_at: user.created_at,
        updated_at: new Date().toISOString()
      };
      console.log('Created fallback profile after error:', basicProfile);
      setProfile(basicProfile);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      console.log('Attempting to sign in with:', email);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      console.log('Sign in result:', { data, error });
      
      if (error) {
        console.error('Sign in error:', error);
        return { error };
      }
      
      if (data.user) {
        console.log('Sign in successful, user:', data.user.id);
      }
      
      return { error };
    } catch (error) {
      console.error('Sign in exception:', error);
      return { error };
    }
  };

  const signUp = async (email: string, password: string, fullName?: string) => {
    try {
      console.log('Attempting to sign up with:', email);
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          }
        }
      });
      
      console.log('Sign up result:', { data, error });
      
      if (error) {
        console.error('Sign up error:', error);
        return { error };
      }
      
      if (data.user) {
        console.log('Sign up successful, user:', data.user.id);
      }
      
      return { error };
    } catch (error) {
      console.error('Sign up exception:', error);
      return { error };
    }
  };

  const signOut = async () => {
    try {
      console.log('Signing out user...');
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('Error signing out:', error);
      } else {
        console.log('Sign out successful, auth state change should clear user');
      }
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const signInWithGoogle = async () => {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin
        }
      });
      return { error };
    } catch (error) {
      return { error };
    }
  };

  // Test function to verify Supabase connection
  const testConnection = async () => {
    try {
      console.log('Testing Supabase connection...');
      const { data, error } = await supabase.auth.getSession();
      console.log('Connection test result:', { data, error });
      return { success: !error, error };
    } catch (error) {
      console.error('Connection test failed:', error);
      return { success: false, error };
    }
  };

  const value = {
    user,
    profile,
    loading,
    signIn,
    signUp,
    signOut,
    signInWithGoogle,
    testConnection,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};