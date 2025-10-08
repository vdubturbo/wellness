-- Migration to add prompt_templates table and admin functionality
-- Run this in your Supabase SQL editor

-- =============================================================================
-- 1. ADD ADMIN COLUMN TO PROFILES TABLE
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
-- 2. CREATE PROMPT TEMPLATES TABLE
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

-- =============================================================================
-- 3. ENABLE ROW LEVEL SECURITY
-- =============================================================================
ALTER TABLE prompt_templates ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- 4. CREATE POLICIES
-- =============================================================================
-- Everyone can read active prompt templates
DROP POLICY IF EXISTS "Everyone can read active prompt templates" ON prompt_templates;
CREATE POLICY "Everyone can read active prompt templates" ON prompt_templates
    FOR SELECT USING (is_active = true);

-- Admins can manage prompt templates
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
-- 5. CREATE INDEXES
-- =============================================================================
CREATE INDEX IF NOT EXISTS idx_prompt_templates_category ON prompt_templates(category);
CREATE INDEX IF NOT EXISTS idx_prompt_templates_active ON prompt_templates(is_active);

-- =============================================================================
-- 6. CREATE TRIGGER FOR UPDATED_AT
-- =============================================================================
-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to prompt_templates
DROP TRIGGER IF EXISTS update_prompt_templates_updated_at ON prompt_templates;
CREATE TRIGGER update_prompt_templates_updated_at
    BEFORE UPDATE ON prompt_templates
    FOR EACH ROW
    EXECUTE PROCEDURE update_updated_at_column();

-- =============================================================================
-- 7. INSERT DEFAULT PROMPT TEMPLATES
-- =============================================================================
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
     NULL);

-- =============================================================================
-- 8. VERIFY MIGRATION
-- =============================================================================
SELECT 
    'prompt_templates' as table_name, 
    COUNT(*) as row_count 
FROM prompt_templates;

