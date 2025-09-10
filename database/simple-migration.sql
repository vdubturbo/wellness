-- =============================================================================
-- SIMPLE MIGRATION - Essential Tables Only
-- Run this if the full migration is causing issues
-- =============================================================================

-- 1. Create user_dimension_preferences table with only essential columns
CREATE TABLE IF NOT EXISTS user_dimension_preferences (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    dimension_id VARCHAR(255) NOT NULL,
    order_position INTEGER NOT NULL,
    text_field_2 TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, dimension_id)
);

-- 2. Enable RLS
ALTER TABLE user_dimension_preferences ENABLE ROW LEVEL SECURITY;

-- 3. Create RLS policies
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

-- 4. Add index for performance
CREATE INDEX IF NOT EXISTS idx_user_dimension_preferences_user_id ON user_dimension_preferences(user_id);

-- Verify table was created
SELECT COUNT(*) as user_dimension_preferences_count FROM user_dimension_preferences;