-- Migration to add text_field_2 column to user_dimension_preferences table
-- Run this in your Supabase SQL editor

-- Add the text_field_2 column to store user input text
ALTER TABLE user_dimension_preferences 
ADD COLUMN text_field_2 text;

-- Add a comment to document the column
COMMENT ON COLUMN user_dimension_preferences.text_field_2 IS 'User input text for this dimension preference';


