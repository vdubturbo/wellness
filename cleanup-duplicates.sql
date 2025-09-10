-- Cleanup script to remove duplicate dimensions and user preferences
-- Run this in your Supabase SQL editor

-- 1. Remove duplicate dimensions by ID (keep the one with the lowest id)
DELETE FROM dimensions 
WHERE id IN (
  SELECT id FROM (
    SELECT id, ROW_NUMBER() OVER (PARTITION BY id ORDER BY id) as rn
    FROM dimensions
  ) t WHERE rn > 1
);

-- 2. Remove duplicate dimensions by title (keep the first one alphabetically by ID)
DELETE FROM dimensions 
WHERE id IN (
  SELECT id FROM (
    SELECT id, ROW_NUMBER() OVER (
      PARTITION BY title 
      ORDER BY id
    ) as rn
    FROM dimensions
  ) t WHERE rn > 1
);

-- 3. Remove duplicate user dimension preferences (keep the most recent one)
DELETE FROM user_dimension_preferences 
WHERE id IN (
  SELECT id FROM (
    SELECT id, ROW_NUMBER() OVER (
      PARTITION BY user_id, dimension_id 
      ORDER BY updated_at DESC, created_at DESC
    ) as rn
    FROM user_dimension_preferences
  ) t WHERE rn > 1
);

-- 3. Check for any remaining duplicates
SELECT 'dimensions' as table_name, id, COUNT(*) as count
FROM dimensions 
GROUP BY id 
HAVING COUNT(*) > 1

UNION ALL

SELECT 'user_dimension_preferences' as table_name, 
       CONCAT(user_id, '-', dimension_id) as id, 
       COUNT(*) as count
FROM user_dimension_preferences 
GROUP BY user_id, dimension_id 
HAVING COUNT(*) > 1;

-- 4. Show current dimensions count
SELECT 'Total dimensions:' as info, COUNT(*) as count FROM dimensions;
SELECT 'Total user preferences:' as info, COUNT(*) as count FROM user_dimension_preferences;
