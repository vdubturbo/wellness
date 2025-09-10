import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

console.log('Supabase initialization - Environment variables:', {
  url: supabaseUrl ? 'present' : 'missing',
  key: supabaseAnonKey ? 'present' : 'missing'
});

// Create a mock client for when Supabase is not configured
const createMockClient = () => ({
  auth: {
    getSession: () => Promise.resolve({ data: { session: null }, error: null }),
    signUp: () => Promise.resolve({ data: { user: null, session: null }, error: new Error('Supabase not configured') }),
    signInWithPassword: () => Promise.resolve({ data: { user: null, session: null }, error: new Error('Supabase not configured') }),
    signInWithOAuth: () => Promise.resolve({ data: { provider: null, url: null }, error: new Error('Supabase not configured') }),
    signOut: () => Promise.resolve({ error: new Error('Supabase not configured') }),
    onAuthStateChange: (callback: (event: any, session: any) => void) => {
      // Don't trigger any auth state changes for mock client
      // Just return a subscription that does nothing
      return { data: { subscription: { unsubscribe: () => {} } } };
    },
    getUser: () => Promise.resolve({ data: { user: null }, error: new Error('Supabase not configured') })
  },
  from: () => ({
    select: () => ({
      order: () => Promise.resolve({ data: [], error: new Error('Supabase not configured') }),
      eq: () => ({
        order: () => Promise.resolve({ data: [], error: new Error('Supabase not configured') }),
        single: () => Promise.resolve({ data: null, error: new Error('Supabase not configured') })
      }),
      single: () => Promise.resolve({ data: null, error: new Error('Supabase not configured') })
    }),
    insert: () => Promise.resolve({ data: null, error: new Error('Supabase not configured') }),
    update: () => ({
      eq: () => ({
        select: () => ({
          single: () => Promise.resolve({ data: null, error: new Error('Supabase not configured') })
        })
      })
    }),
    delete: () => ({
      eq: () => Promise.resolve({ data: null, error: new Error('Supabase not configured') })
    })
  }),
  storage: {
    from: () => ({
      upload: () => Promise.resolve({ data: null, error: new Error('Supabase not configured') }),
      getPublicUrl: () => ({ data: { publicUrl: '' } }),
      remove: () => Promise.resolve({ data: null, error: new Error('Supabase not configured') })
    })
  }
});

// Create the appropriate client based on environment variables
let supabaseClient: any;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing environment variables:', {
    REACT_APP_SUPABASE_URL: supabaseUrl,
    REACT_APP_SUPABASE_ANON_KEY: supabaseAnonKey ? '[HIDDEN]' : 'undefined'
  });
  
  console.warn('Supabase environment variables are missing. Authentication will not work properly.');
  
  supabaseClient = createMockClient();
} else {
  supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
      storageKey: 'forty-forty-living-auth'
    }
  });
  
  console.log('Supabase client created successfully');
}

// Export the client
export const supabase = supabaseClient;

// Database Types
export interface DimensionItem {
  id: string;
  title: string;
  description: string;
  order_position: number;
  text_field_2?: string;
}

export interface UserDimensionPreference {
  id?: string;
  user_id: string;
  dimension_id: string;
  order_position: number;
  text_field_2?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Profile {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  created_at?: string;
  updated_at?: string;
  is_admin?: boolean;
}

export interface Module {
  id: string;
  title: string;
  description: string;
  category: 'self' | 'life' | 'career' | 'tools';
  order_position: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PromptTemplate {
  id: string;
  name: string;
  description: string;
  category: 'modules' | 'dimensions' | 'analysis' | 'general';
  prompt_text: string;
  module_id?: string; // Links to specific module
  created_at: string;
  updated_at: string;
  created_by: string;
  is_active?: boolean;
  version?: number;
}

// Default dimensions data
export const DEFAULT_DIMENSIONS: Omit<DimensionItem, 'order_position'>[] = [
  {
    id: 'work',
    title: 'My Work',
    description: 'The work I love doing, building a personal brand, my career, job satisfaction, advancement of my goals and growth opportunities.'
  },
  {
    id: 'personal-growth',
    title: 'My Personal Growth',
    description: 'Growing as a person and professional, constantly refining my leadership skills, learning new skills, honing in on communication development, building trust with those in my circle and work, exploring my hobbies, trying new things I\'ve always wanted to try, traveling, being a lifelong learner'
  },
  {
    id: 'financial-health',
    title: 'My Financial Health',
    description: 'Your means to meet your needs and your desires as well as support others you value'
  },
  {
    id: 'circle',
    title: 'My Circle',
    description: 'Friendships, partnerships, family, social connections, and overall community involvement.'
  },
  {
    id: 'health',
    title: 'My Health',
    description: 'Prioritizing physical health, mental and emotional wellness, and living an eco-conscious life.'
  },
  {
    id: 'presence',
    title: 'My Presence',
    description: 'How I show up for myself, my ability to treat myself with respect and kindness. My willingness to allow myself the freedom of expression in all aspects of my life. My ability to have a deep clarity on my values, to live my values deeply, even when it\'s hard…really hard. My ability to understand all parts of myself and know how to manage and love my most vulnerable and hurt parts. My ability to accept myself as I am, to keep myself safe, to allow myself to feel heard and to be a deep listener.'
  }
];