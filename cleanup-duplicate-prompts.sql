-- Remove erroneous "Dimensions of Life Analysis" prompts that are not linked to the specific module
-- We want to keep only the one that has module_id = '01000000-0000-0000-0000-000000000002'

-- First, let's see what we have (for logging purposes)
-- This query shows all "Dimensions of Life Analysis" prompts
SELECT 
    id, 
    name, 
    module_id,
    category,
    LENGTH(prompt_text) as prompt_length,
    created_at
FROM prompt_templates 
WHERE name ILIKE '%Dimensions of Life%' 
ORDER BY created_at;

-- Remove any "Dimensions of Life Analysis" prompts that don't have the correct module_id
-- Keep only the one linked to module_id = '01000000-0000-0000-0000-000000000002'
UPDATE prompt_templates 
SET 
    is_active = false,
    updated_at = timezone('utc'::text, now())
WHERE 
    name ILIKE '%Dimensions of Life Analysis%' 
    AND (module_id IS NULL OR module_id != '01000000-0000-0000-0000-000000000002')
    AND is_active = true;

-- Verify the cleanup - should show only one active "Dimensions of Life Analysis" prompt
SELECT 
    id, 
    name, 
    module_id,
    category,
    is_active,
    LENGTH(prompt_text) as prompt_length,
    created_at
FROM prompt_templates 
WHERE name ILIKE '%Dimensions of Life%' 
ORDER BY created_at;