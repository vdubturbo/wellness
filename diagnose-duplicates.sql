-- Diagnostic script to check for duplicates in the database
-- Run this in your Supabase SQL editor to see what's causing the duplication

-- 1. Check for duplicate dimensions by ID
SELECT 'Duplicate dimensions by ID:' as check_type, id, title, COUNT(*) as count
FROM dimensions 
GROUP BY id, title
HAVING COUNT(*) > 1
ORDER BY id;

-- 2. Check for duplicate dimensions by title
SELECT 'Duplicate dimensions by title:' as check_type, title, COUNT(*) as count, 
       STRING_AGG(id, ', ') as dimension_ids
FROM dimensions 
GROUP BY title
HAVING COUNT(*) > 1
ORDER BY title;

-- 3. Show all dimensions with their details
SELECT 'All dimensions:' as check_type, id, title, description, default_order
FROM dimensions 
ORDER BY default_order, id;

-- 4. Check for duplicate user preferences
SELECT 'Duplicate user preferences:' as check_type, user_id, dimension_id, COUNT(*) as count
FROM user_dimension_preferences 
GROUP BY user_id, dimension_id
HAVING COUNT(*) > 1
ORDER BY user_id, dimension_id;

-- 5. Show total counts
SELECT 'Total dimensions:' as info, COUNT(*) as count FROM dimensions;
SELECT 'Total user preferences:' as info, COUNT(*) as count FROM user_dimension_preferences;


