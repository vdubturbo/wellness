-- Verification script for journey modules migration

-- Check all tables were created
SELECT 'Tables created:' as status;
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
AND table_name IN (
    'user_self_perception',
    'user_career_dimensions',
    'user_ten_reveals',
    'user_energy_data',
    'user_values_standards',
    'user_circle_influence',
    'user_worry_list',
    'user_note_to_self',
    'user_leadership_style',
    'user_goals'
)
ORDER BY table_name;

-- Check prompts were created
SELECT 'AI Prompts created:' as status;
SELECT name, category, module_id
FROM prompt_templates
WHERE category IN (
    'self-perception', 'career', 'ten-reveals', 'energy',
    'values', 'influence', 'worry', 'notes', 'leadership', 'goals'
)
ORDER BY category;

-- Count policies for each table
SELECT 'RLS Policies count:' as status;
SELECT schemaname, tablename, COUNT(*) as policy_count
FROM pg_policies
WHERE tablename IN (
    'user_self_perception',
    'user_career_dimensions',
    'user_ten_reveals',
    'user_energy_data',
    'user_values_standards',
    'user_circle_influence',
    'user_worry_list',
    'user_note_to_self',
    'user_leadership_style',
    'user_goals'
)
GROUP BY schemaname, tablename
ORDER BY tablename;
