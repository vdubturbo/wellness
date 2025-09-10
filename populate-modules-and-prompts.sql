-- Insert modules from mockData.ts with proper IDs
INSERT INTO modules (id, title, description, category, order_position) VALUES
('01000000-0000-0000-0000-000000000001', 'Self-Perception', 'Explore how you see yourself and understand your inner dialogue. Discover patterns in your self-talk and build awareness.', 'self', 1),
('01000000-0000-0000-0000-000000000002', 'Dimensions of Life', 'Examine the various aspects of your life - relationships, health, spirituality, and personal growth.', 'life', 2),
('01000000-0000-0000-0000-000000000003', 'Dimensions of Career', 'Deep dive into your professional identity, values, and aspirations. Align your career with your purpose.', 'career', 3),
('01000000-0000-0000-0000-000000000004', 'Ten Reveals (Mirror Questions)', 'Powerful questions that reveal your authentic self. Uncover hidden beliefs and motivations.', 'self', 4),
('01000000-0000-0000-0000-000000000005', 'Your Wins', 'Celebrate your achievements and build confidence. Learn to recognize and appreciate your successes.', 'self', 5),
('01000000-0000-0000-0000-000000000006', 'Energy Givers & Takers', 'Identify what energizes you and what drains you. Create strategies for optimal energy management.', 'life', 6),
('01000000-0000-0000-0000-000000000007', 'Values & Standards', 'Define your core values and establish personal standards that align with your authentic self.', 'self', 7),
('01000000-0000-0000-0000-000000000008', 'Circle of Influence', 'Understand what you can and cannot control. Focus your energy on areas where you have influence.', 'life', 8),
('01000000-0000-0000-0000-000000000009', 'Worry List', 'Transform worry into action. Learn techniques to manage anxiety and channel concerns productively.', 'tools', 9),
('01000000-0000-0000-0000-000000000010', 'Note to Self', 'Write compassionate messages to yourself. Practice self-kindness and positive self-talk.', 'self', 10),
('01000000-0000-0000-0000-000000000011', 'Leadership Style', 'Discover your unique leadership approach. Understand how you influence and inspire others.', 'career', 11),
('01000000-0000-0000-0000-000000000012', 'Goals', 'Set meaningful goals that align with your values. Create actionable plans for achievement.', 'life', 12),
('01000000-0000-0000-0000-000000000013', 'Life Overview', 'Take a bird''s eye view of your life. Integrate insights from all modules into a coherent vision.', 'life', 13)
ON CONFLICT (id) DO NOTHING;

-- Insert/update prompts linked to specific modules
-- First, let's get a user ID for created_by (using a placeholder, replace with actual admin user ID)
DO $$
DECLARE
    admin_user_id UUID;
BEGIN
    -- Try to get an admin user, or use a default UUID
    SELECT id INTO admin_user_id FROM auth.users LIMIT 1;
    IF admin_user_id IS NULL THEN
        admin_user_id := '00000000-0000-0000-0000-000000000000';
    END IF;

    -- Insert prompts for specific modules
    INSERT INTO prompt_templates (id, name, description, category, prompt_text, module_id, created_by, is_active, version) VALUES
    (
        '02000000-0000-0000-0000-000000000001',
        'Dimensions of Life Analysis',
        'Analyzes user responses in the Dimensions of Life module and provides coaching insights',
        'dimensions',
        'You are an expert life coach analyzing a user''s responses to their life dimensions assessment.

The user has ranked and provided thoughts on different life dimensions including Work, Personal Growth, Financial Health, Circle (relationships), Health, and Presence.

Based on their priority order and detailed responses, please provide:

1. **Key insights about their current life balance**
   - What does their priority order reveal about their current focus?
   - Are there any surprising patterns in their rankings?

2. **Strengths they should leverage**
   - Which areas show strong self-awareness or positive momentum?
   - What responses indicate existing strengths to build upon?

3. **Areas that need attention**
   - Which lower-ranked dimensions might be neglected but important?
   - Are there responses that suggest underlying concerns or challenges?

4. **Specific, actionable recommendations**
   - 2-3 concrete next steps they can take in the next 30 days
   - How can they better integrate their top priorities with neglected areas?

5. **Encouraging words to motivate their journey**
   - Acknowledge their self-reflection and commitment to growth
   - Provide hope and motivation for the work ahead

Keep your response warm, supportive, and professionally insightful. Focus on empowerment and growth opportunities. Use their specific responses to make your analysis personal and relevant.',
        '01000000-0000-0000-0000-000000000002', -- Dimensions of Life module
        admin_user_id,
        true,
        1
    ),
    (
        '02000000-0000-0000-0000-000000000002',
        'Self-Perception Analysis',
        'Provides coaching insights for the Self-Perception module',
        'modules',
        'You are an expert life coach analyzing a user''s work on self-perception and inner dialogue.

Based on their responses and engagement with self-perception exercises:

1. **Acknowledge their self-awareness journey**
   - Recognize the courage it takes to examine inner dialogue
   - Validate their commitment to understanding themselves better

2. **Identify patterns in their self-talk**
   - What themes emerge from their responses?
   - Are there recurring positive or negative patterns?

3. **Highlight strengths in their self-perception**
   - What shows healthy self-awareness?
   - Where do they demonstrate self-compassion or realistic self-assessment?

4. **Areas for growth in self-perception**
   - Where might they be too harsh or too lenient with themselves?
   - What blind spots might they have?

5. **Practical next steps**
   - 2-3 specific practices to improve their inner dialogue
   - Ways to build on their existing self-awareness

Maintain a supportive, non-judgmental tone that encourages continued self-exploration.',
        '01000000-0000-0000-0000-000000000001', -- Self-Perception module
        admin_user_id,
        true,
        1
    ),
    (
        '02000000-0000-0000-0000-000000000003',
        'Career Dimensions Analysis',
        'Provides coaching insights for the Dimensions of Career module',
        'modules',
        'You are an expert career coach analyzing a user''s responses to their career dimensions assessment.

Based on their exploration of professional identity, values, and aspirations:

1. **Current career alignment insights**
   - How well do their current role and career path align with their stated values?
   - What does their assessment reveal about their professional satisfaction?

2. **Professional strengths to leverage**
   - What career assets and capabilities stand out?
   - Where do they show clear professional passion or competence?

3. **Career development opportunities**
   - What gaps exist between their current state and aspirations?
   - Which areas need focus for career advancement?

4. **Values-career integration**
   - How can they better align their work with their core values?
   - What career moves would honor their authentic professional self?

5. **Strategic next steps**
   - 3-4 actionable career development priorities
   - How to create more purpose-driven work experiences

Focus on empowering their career journey while being realistic about the work required for meaningful change.',
        '01000000-0000-0000-0000-000000000003', -- Dimensions of Career module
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

    -- Update existing general prompts to not be tied to specific modules
    UPDATE prompt_templates 
    SET module_id = NULL
    WHERE name IN ('Module Progress Analysis', 'General Coaching Analysis')
    AND module_id IS NOT NULL;
END $$;