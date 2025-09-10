-- =============================================================================
-- Forty Forty Living Database Schema
-- Run this in your Supabase SQL Editor to set up the required tables
-- =============================================================================

-- Enable UUID extension (if not already enabled)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================================================
-- 1. DIMENSIONS TABLE
-- Stores the default life dimensions (Work, Personal Growth, etc.)
-- =============================================================================
CREATE TABLE IF NOT EXISTS dimensions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    default_order INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default dimensions
INSERT INTO dimensions (id, title, description, default_order) VALUES
    ('work-dim-uuid', 'My Work', 'The work I love doing, building a personal brand, my career, job satisfaction, advancement of my goals and growth opportunities.', 1),
    ('growth-dim-uuid', 'My Personal Growth', 'Growing as a person and professional, constantly refining my leadership skills, learning new skills, honing in on communication development, building trust with those in my circle and work, exploring my hobbies, trying new things I''ve always wanted to try, traveling, being a lifelong learner', 2),
    ('financial-dim-uuid', 'My Financial Health', 'Your means to meet your needs and your desires as well as support others you value', 3),
    ('circle-dim-uuid', 'My Circle', 'Friendships, partnerships, family, social connections, and overall community involvement.', 4),
    ('health-dim-uuid', 'My Health', 'Prioritizing physical health, mental and emotional wellness, and living an eco-conscious life.', 5),
    ('presence-dim-uuid', 'My Presence', 'How I show up for myself, my ability to treat myself with respect and kindness. My willingness to allow myself the freedom of expression in all aspects of my life. My ability to have a deep clarity on my values, to live my values deeply, even when it''s hard…really hard. My ability to understand all parts of myself and know how to manage and love my most vulnerable and hurt parts. My ability to accept myself as I am, to keep myself safe, to allow myself to feel heard and to be a deep listener.', 6)
ON CONFLICT (id) DO NOTHING;

-- =============================================================================
-- 2. USER DIMENSION PREFERENCES TABLE
-- Stores user's custom ordering and text responses for dimensions
-- =============================================================================
CREATE TABLE IF NOT EXISTS user_dimension_preferences (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    dimension_id UUID NOT NULL REFERENCES dimensions(id) ON DELETE CASCADE,
    order_position INTEGER NOT NULL,
    text_field_1 TEXT,
    text_field_2 TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, dimension_id)
);

-- =============================================================================
-- 3. PROFILES TABLE (Enhanced)
-- Add admin flag to existing profiles table
-- =============================================================================
DO $$
BEGIN
    -- Check if is_admin column exists, add it if it doesn't
    IF NOT EXISTS (
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_name = 'profiles' 
        AND column_name = 'is_admin'
    ) THEN
        ALTER TABLE profiles ADD COLUMN is_admin BOOLEAN DEFAULT false;
    END IF;
END $$;

-- =============================================================================
-- 4. PROMPT TEMPLATES TABLE
-- Stores admin-managed OpenAI prompts for different features
-- =============================================================================
CREATE TABLE IF NOT EXISTS prompt_templates (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50) CHECK (category IN ('modules', 'dimensions', 'analysis', 'general')),
    prompt_text TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    is_active BOOLEAN DEFAULT true,
    version INTEGER DEFAULT 1
);

-- Insert default prompt templates
INSERT INTO prompt_templates (name, description, category, prompt_text, created_by) VALUES
    ('Dimensions of Life Analysis', 
     'Analyzes user responses in the Dimensions of Life module and provides coaching insights', 
     'dimensions', 
     'You are an expert life coach analyzing a user''s responses to their life dimensions assessment. 

The user has provided their thoughts on different life dimensions including Work, Personal Growth, Financial Health, Circle (relationships), Health, and Presence.

Please provide:
1. Key insights about their current life balance
2. Strengths they should leverage
3. Areas that need attention
4. Specific, actionable recommendations for improvement
5. Encouraging words to motivate their journey

Keep your response warm, supportive, and professionally insightful. Focus on empowerment and growth opportunities.',
     NULL),
    ('Module Progress Analysis',
     'Provides insights based on user progress through coaching modules',
     'modules',
     'You are a coaching expert analyzing a user''s progress through a specific module.

Based on their progress percentage, engagement, and any responses they''ve provided:

1. Acknowledge their current progress
2. Identify patterns in their engagement
3. Suggest next steps to maximize learning
4. Provide encouragement for continued growth
5. Offer specific tips relevant to this module

Be supportive, specific, and action-oriented in your analysis.',
     NULL),
    ('General Coaching Analysis',
     'General-purpose prompt for analyzing user inputs and providing coaching insights',
     'general',
     'You are a professional life coach providing personalized insights based on user input.

Analyze the provided information and offer:
1. Clear observations about their current situation
2. Strengths to build upon
3. Growth opportunities
4. Practical next steps
5. Supportive encouragement

Maintain a warm, professional tone that empowers and motivates the user toward positive change.',
     NULL)
ON CONFLICT DO NOTHING;

-- =============================================================================
-- 5. ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================================================

-- Enable RLS on all tables
ALTER TABLE dimensions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_dimension_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE prompt_templates ENABLE ROW LEVEL SECURITY;

-- Dimensions table policies (public read access)
DROP POLICY IF EXISTS "Everyone can read dimensions" ON dimensions;
CREATE POLICY "Everyone can read dimensions" ON dimensions
    FOR SELECT USING (true);

-- User dimension preferences policies (users can only access their own data)
DROP POLICY IF EXISTS "Users can view own dimension preferences" ON user_dimension_preferences;
CREATE POLICY "Users can view own dimension preferences" ON user_dimension_preferences
    FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own dimension preferences" ON user_dimension_preferences;
CREATE POLICY "Users can insert own dimension preferences" ON user_dimension_preferences
    FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own dimension preferences" ON user_dimension_preferences;
CREATE POLICY "Users can update own dimension preferences" ON user_dimension_preferences
    FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own dimension preferences" ON user_dimension_preferences;
CREATE POLICY "Users can delete own dimension preferences" ON user_dimension_preferences
    FOR DELETE USING (auth.uid() = user_id);

-- Prompt templates policies (public read, admin write)
DROP POLICY IF EXISTS "Everyone can read active prompt templates" ON prompt_templates;
CREATE POLICY "Everyone can read active prompt templates" ON prompt_templates
    FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "Admins can manage prompt templates" ON prompt_templates;
CREATE POLICY "Admins can manage prompt templates" ON prompt_templates
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE profiles.id = auth.uid() 
            AND profiles.is_admin = true
        )
    );

-- =============================================================================
-- 6. INDEXES FOR PERFORMANCE
-- =============================================================================
CREATE INDEX IF NOT EXISTS idx_user_dimension_preferences_user_id ON user_dimension_preferences(user_id);
CREATE INDEX IF NOT EXISTS idx_user_dimension_preferences_dimension_id ON user_dimension_preferences(dimension_id);
CREATE INDEX IF NOT EXISTS idx_user_dimension_preferences_order ON user_dimension_preferences(user_id, order_position);
CREATE INDEX IF NOT EXISTS idx_prompt_templates_category ON prompt_templates(category);
CREATE INDEX IF NOT EXISTS idx_prompt_templates_active ON prompt_templates(is_active);

-- =============================================================================
-- 7. TRIGGERS FOR UPDATED_AT TIMESTAMPS
-- =============================================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply to all tables
DROP TRIGGER IF EXISTS update_dimensions_updated_at ON dimensions;
CREATE TRIGGER update_dimensions_updated_at
    BEFORE UPDATE ON dimensions
    FOR EACH ROW
    EXECUTE PROCEDURE update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_dimension_preferences_updated_at ON user_dimension_preferences;
CREATE TRIGGER update_user_dimension_preferences_updated_at
    BEFORE UPDATE ON user_dimension_preferences
    FOR EACH ROW
    EXECUTE PROCEDURE update_updated_at_column();

DROP TRIGGER IF EXISTS update_prompt_templates_updated_at ON prompt_templates;
CREATE TRIGGER update_prompt_templates_updated_at
    BEFORE UPDATE ON prompt_templates
    FOR EACH ROW
    EXECUTE PROCEDURE update_updated_at_column();

-- =============================================================================
-- MIGRATION COMPLETE
-- =============================================================================

-- Verify tables were created
SELECT 
    'dimensions' as table_name, 
    COUNT(*) as row_count 
FROM dimensions
UNION ALL
SELECT 
    'prompt_templates' as table_name, 
    COUNT(*) as row_count 
FROM prompt_templates
UNION ALL
SELECT 
    'user_dimension_preferences' as table_name, 
    COUNT(*) as row_count 
FROM user_dimension_preferences;