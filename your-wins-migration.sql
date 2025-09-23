-- =============================================================================
-- Your Wins Module Migration
-- Creates user_wins table and Your Wins AI prompt
-- =============================================================================

-- =============================================================================
-- 1. USER WINS TABLE
-- Stores user's wins/achievements for the Your Wins module
-- =============================================================================
CREATE TABLE IF NOT EXISTS user_wins (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    win_number INTEGER NOT NULL CHECK (win_number >= 1 AND win_number <= 10),
    win_text TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, win_number)
);

-- =============================================================================
-- 2. ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================================================

-- Enable RLS on user_wins table
ALTER TABLE user_wins ENABLE ROW LEVEL SECURITY;

-- User wins policies (users can only access their own data)
DROP POLICY IF EXISTS "Users can view own wins" ON user_wins;
CREATE POLICY "Users can view own wins" ON user_wins
    FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own wins" ON user_wins;
CREATE POLICY "Users can insert own wins" ON user_wins
    FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own wins" ON user_wins;
CREATE POLICY "Users can update own wins" ON user_wins
    FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own wins" ON user_wins;
CREATE POLICY "Users can delete own wins" ON user_wins
    FOR DELETE USING (auth.uid() = user_id);

-- =============================================================================
-- 3. INDEXES FOR PERFORMANCE
-- =============================================================================
CREATE INDEX IF NOT EXISTS idx_user_wins_user_id ON user_wins(user_id);
CREATE INDEX IF NOT EXISTS idx_user_wins_user_win_number ON user_wins(user_id, win_number);

-- =============================================================================
-- 4. TRIGGERS FOR UPDATED_AT TIMESTAMPS
-- =============================================================================

-- Apply updated_at trigger to user_wins table
DROP TRIGGER IF EXISTS update_user_wins_updated_at ON user_wins;
CREATE TRIGGER update_user_wins_updated_at
    BEFORE UPDATE ON user_wins
    FOR EACH ROW
    EXECUTE PROCEDURE update_updated_at_column();

-- =============================================================================
-- 5. UPDATE PROMPT CATEGORIES
-- Add 'wins' as a valid category for prompts
-- =============================================================================
DO $$
BEGIN
    -- Add 'wins' to the category check constraint
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE constraint_name LIKE '%category_check%'
        AND table_name = 'prompt_templates'
    ) THEN
        ALTER TABLE prompt_templates DROP CONSTRAINT IF EXISTS prompt_templates_category_check;
        ALTER TABLE prompt_templates ADD CONSTRAINT prompt_templates_category_check
            CHECK (category IN ('modules', 'dimensions', 'analysis', 'general', 'wins'));
    END IF;
END $$;

-- =============================================================================
-- 6. YOUR WINS AI PROMPT
-- Add the AI prompt for Your Wins analysis
-- =============================================================================
DO $$
DECLARE
    admin_user_id UUID;
BEGIN
    -- Try to get an admin user, or use a default UUID
    SELECT id INTO admin_user_id FROM auth.users LIMIT 1;
    IF admin_user_id IS NULL THEN
        admin_user_id := '00000000-0000-0000-0000-000000000000';
    END IF;

    -- Insert Your Wins analysis prompt
    INSERT INTO prompt_templates (id, name, description, category, prompt_text, module_id, created_by, is_active, version) VALUES
    (
        '02000000-0000-0000-0000-000000000004',
        'Your Wins Analysis',
        'Analyzes user wins and achievements to build confidence and provide coaching insights',
        'wins',
        'You are an expert life coach analyzing a user''s list of wins and achievements.

The user has documented their wins, accomplishments, and positive moments. These could range from major life achievements to small daily victories.

Based on their wins, please provide:

1. **Patterns and themes in their achievements**
   - What types of wins appear most frequently?
   - What does this reveal about their strengths and values?
   - Are there patterns in timing, context, or areas of life?

2. **Strengths and capabilities they demonstrate**
   - What skills, qualities, or mindsets enabled these wins?
   - What natural talents or developed capabilities do you observe?
   - How do these wins show their resilience and growth?

3. **Confidence-building insights**
   - Help them see the significance of their achievements
   - Connect smaller wins to larger patterns of success
   - Highlight progress and positive momentum

4. **Areas where they''re winning that they might not recognize**
   - Point out subtle but important victories
   - Help them appreciate progress they might take for granted
   - Validate efforts that may not feel like "big wins" but matter

5. **Strategic next steps**
   - How can they build on these wins for future success?
   - What winning patterns should they intentionally replicate?
   - How can they use this momentum for new challenges?

6. **Encouragement and motivation**
   - Celebrate their accomplishments with genuine enthusiasm
   - Help them internalize their capacity for success
   - Inspire confidence for future endeavors

Keep your response warm, celebratory, and empowering. Focus on building their confidence while providing strategic insights for continued growth. Help them see their wins as evidence of their capabilities and potential.',
        '01000000-0000-0000-0000-000000000005', -- Your Wins module
        admin_user_id,
        true,
        1
    )
    ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        description = EXCLUDED.description,
        prompt_text = EXCLUDED.prompt_text,
        module_id = EXCLUDED.module_id,
        updated_at = timezone('utc'::text, now());

END $$;

-- =============================================================================
-- MIGRATION COMPLETE
-- =============================================================================

-- Verify table was created
SELECT
    'user_wins' as table_name,
    COUNT(*) as row_count
FROM user_wins;

SELECT
    'prompt_templates' as table_name,
    COUNT(*) as total_prompts,
    COUNT(CASE WHEN category = 'wins' THEN 1 END) as wins_prompts
FROM prompt_templates;