-- =============================================================================
-- Journey Modules Comprehensive Migration
-- Creates tables and AI prompts for all remaining journey modules
-- =============================================================================

-- =============================================================================
-- 1. SELF-PERCEPTION MODULE
-- 3 separate free-text answers (2k character limit)
-- =============================================================================
CREATE TABLE IF NOT EXISTS user_self_perception (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    question_1 TEXT CHECK (char_length(question_1) <= 2000),
    question_2 TEXT CHECK (char_length(question_2) <= 2000),
    question_3 TEXT CHECK (char_length(question_3) <= 2000),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

-- =============================================================================
-- 2. DIMENSIONS OF CAREER MODULE
-- 6 separate free-text answers with priority ordering + 2 numerical selectors (1-3) each
-- =============================================================================
CREATE TABLE IF NOT EXISTS user_career_dimensions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    dimension_number INTEGER NOT NULL CHECK (dimension_number >= 1 AND dimension_number <= 6),
    order_position INTEGER NOT NULL,
    response_text TEXT,
    numerical_value_1 INTEGER CHECK (numerical_value_1 >= 1 AND numerical_value_1 <= 3),
    numerical_value_2 INTEGER CHECK (numerical_value_2 >= 1 AND numerical_value_2 <= 3),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, dimension_number)
);

-- =============================================================================
-- 3. TEN REVEALS MODULE
-- 11 separate free-text answers (2k character limit)
-- =============================================================================
CREATE TABLE IF NOT EXISTS user_ten_reveals (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    question_number INTEGER NOT NULL CHECK (question_number >= 1 AND question_number <= 11),
    response_text TEXT CHECK (char_length(response_text) <= 2000),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, question_number)
);

-- =============================================================================
-- 4. ENERGY GIVERS & TAKERS MODULE
-- Tab 1: 10 free-text (500 char)
-- Tab 2: 10 free-text (500 char)
-- Tab 3: Up to 10 pairs of text boxes (500 char each)
-- =============================================================================
CREATE TABLE IF NOT EXISTS user_energy_data (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    tab_name VARCHAR(50) NOT NULL CHECK (tab_name IN ('givers', 'takers', 'balance')),
    item_number INTEGER NOT NULL CHECK (item_number >= 1 AND item_number <= 10),
    text_field_1 TEXT CHECK (char_length(text_field_1) <= 500),
    text_field_2 TEXT CHECK (char_length(text_field_2) <= 500),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, tab_name, item_number)
);

-- =============================================================================
-- 5. VALUES & STANDARDS MODULE
-- 5 free-text answers (500 char limit)
-- =============================================================================
CREATE TABLE IF NOT EXISTS user_values_standards (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    value_number INTEGER NOT NULL CHECK (value_number >= 1 AND value_number <= 5),
    response_text TEXT CHECK (char_length(response_text) <= 500),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, value_number)
);

-- =============================================================================
-- 6. CIRCLE OF INFLUENCE MODULE
-- 6 free-text answers (500 char limit)
-- =============================================================================
CREATE TABLE IF NOT EXISTS user_circle_influence (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    item_number INTEGER NOT NULL CHECK (item_number >= 1 AND item_number <= 6),
    response_text TEXT CHECK (char_length(response_text) <= 500),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, item_number)
);

-- =============================================================================
-- 7. THE WORRY LIST MODULE
-- 5 groups of 3 free-text answers (500 char limit)
-- =============================================================================
CREATE TABLE IF NOT EXISTS user_worry_list (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    group_number INTEGER NOT NULL CHECK (group_number >= 1 AND group_number <= 5),
    item_number INTEGER NOT NULL CHECK (item_number >= 1 AND item_number <= 3),
    response_text TEXT CHECK (char_length(response_text) <= 500),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, group_number, item_number)
);

-- =============================================================================
-- 8. NOTE TO SELF MODULE
-- 1 free-text answer per day, user can add multiple days (2k char limit each)
-- =============================================================================
CREATE TABLE IF NOT EXISTS user_note_to_self (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    note_date DATE NOT NULL,
    note_text TEXT CHECK (char_length(note_text) <= 2000),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, note_date)
);

-- =============================================================================
-- 9. LEADERSHIP STYLE MODULE
-- 1 free-text answer (2k char limit)
-- =============================================================================
CREATE TABLE IF NOT EXISTS user_leadership_style (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    response_text TEXT CHECK (char_length(response_text) <= 2000),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

-- =============================================================================
-- 10. GOALS MODULE
-- Multiple free-text answers, user can add as many (500 char limit each)
-- =============================================================================
CREATE TABLE IF NOT EXISTS user_goals (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    goal_text TEXT CHECK (char_length(goal_text) <= 500),
    order_position INTEGER DEFAULT 0,
    is_completed BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================================================

-- Enable RLS on all tables
ALTER TABLE user_self_perception ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_career_dimensions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_ten_reveals ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_energy_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_values_standards ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_circle_influence ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_worry_list ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_note_to_self ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_leadership_style ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_goals ENABLE ROW LEVEL SECURITY;

-- Create policies for user_self_perception
CREATE POLICY "Users can view own self perception" ON user_self_perception
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own self perception" ON user_self_perception
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own self perception" ON user_self_perception
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own self perception" ON user_self_perception
    FOR DELETE USING (auth.uid() = user_id);

-- Create policies for user_career_dimensions
CREATE POLICY "Users can view own career dimensions" ON user_career_dimensions
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own career dimensions" ON user_career_dimensions
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own career dimensions" ON user_career_dimensions
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own career dimensions" ON user_career_dimensions
    FOR DELETE USING (auth.uid() = user_id);

-- Create policies for user_ten_reveals
CREATE POLICY "Users can view own ten reveals" ON user_ten_reveals
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own ten reveals" ON user_ten_reveals
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own ten reveals" ON user_ten_reveals
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own ten reveals" ON user_ten_reveals
    FOR DELETE USING (auth.uid() = user_id);

-- Create policies for user_energy_data
CREATE POLICY "Users can view own energy data" ON user_energy_data
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own energy data" ON user_energy_data
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own energy data" ON user_energy_data
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own energy data" ON user_energy_data
    FOR DELETE USING (auth.uid() = user_id);

-- Create policies for user_values_standards
CREATE POLICY "Users can view own values standards" ON user_values_standards
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own values standards" ON user_values_standards
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own values standards" ON user_values_standards
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own values standards" ON user_values_standards
    FOR DELETE USING (auth.uid() = user_id);

-- Create policies for user_circle_influence
CREATE POLICY "Users can view own circle influence" ON user_circle_influence
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own circle influence" ON user_circle_influence
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own circle influence" ON user_circle_influence
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own circle influence" ON user_circle_influence
    FOR DELETE USING (auth.uid() = user_id);

-- Create policies for user_worry_list
CREATE POLICY "Users can view own worry list" ON user_worry_list
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own worry list" ON user_worry_list
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own worry list" ON user_worry_list
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own worry list" ON user_worry_list
    FOR DELETE USING (auth.uid() = user_id);

-- Create policies for user_note_to_self
CREATE POLICY "Users can view own notes to self" ON user_note_to_self
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own notes to self" ON user_note_to_self
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own notes to self" ON user_note_to_self
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own notes to self" ON user_note_to_self
    FOR DELETE USING (auth.uid() = user_id);

-- Create policies for user_leadership_style
CREATE POLICY "Users can view own leadership style" ON user_leadership_style
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own leadership style" ON user_leadership_style
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own leadership style" ON user_leadership_style
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own leadership style" ON user_leadership_style
    FOR DELETE USING (auth.uid() = user_id);

-- Create policies for user_goals
CREATE POLICY "Users can view own goals" ON user_goals
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own goals" ON user_goals
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own goals" ON user_goals
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own goals" ON user_goals
    FOR DELETE USING (auth.uid() = user_id);

-- =============================================================================
-- INDEXES FOR PERFORMANCE
-- =============================================================================
CREATE INDEX IF NOT EXISTS idx_user_self_perception_user_id ON user_self_perception(user_id);
CREATE INDEX IF NOT EXISTS idx_user_career_dimensions_user_id ON user_career_dimensions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_career_dimensions_order ON user_career_dimensions(user_id, order_position);
CREATE INDEX IF NOT EXISTS idx_user_ten_reveals_user_id ON user_ten_reveals(user_id);
CREATE INDEX IF NOT EXISTS idx_user_energy_data_user_id ON user_energy_data(user_id);
CREATE INDEX IF NOT EXISTS idx_user_energy_data_tab ON user_energy_data(user_id, tab_name);
CREATE INDEX IF NOT EXISTS idx_user_values_standards_user_id ON user_values_standards(user_id);
CREATE INDEX IF NOT EXISTS idx_user_circle_influence_user_id ON user_circle_influence(user_id);
CREATE INDEX IF NOT EXISTS idx_user_worry_list_user_id ON user_worry_list(user_id);
CREATE INDEX IF NOT EXISTS idx_user_worry_list_group ON user_worry_list(user_id, group_number);
CREATE INDEX IF NOT EXISTS idx_user_note_to_self_user_id ON user_note_to_self(user_id);
CREATE INDEX IF NOT EXISTS idx_user_note_to_self_date ON user_note_to_self(user_id, note_date);
CREATE INDEX IF NOT EXISTS idx_user_leadership_style_user_id ON user_leadership_style(user_id);
CREATE INDEX IF NOT EXISTS idx_user_goals_user_id ON user_goals(user_id);
CREATE INDEX IF NOT EXISTS idx_user_goals_order ON user_goals(user_id, order_position);

-- =============================================================================
-- TRIGGERS FOR UPDATED_AT TIMESTAMPS
-- =============================================================================
DROP TRIGGER IF EXISTS update_user_self_perception_updated_at ON user_self_perception;
CREATE TRIGGER update_user_self_perception_updated_at
    BEFORE UPDATE ON user_self_perception
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_career_dimensions_updated_at ON user_career_dimensions;
CREATE TRIGGER update_user_career_dimensions_updated_at
    BEFORE UPDATE ON user_career_dimensions
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_ten_reveals_updated_at ON user_ten_reveals;
CREATE TRIGGER update_user_ten_reveals_updated_at
    BEFORE UPDATE ON user_ten_reveals
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_energy_data_updated_at ON user_energy_data;
CREATE TRIGGER update_user_energy_data_updated_at
    BEFORE UPDATE ON user_energy_data
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_values_standards_updated_at ON user_values_standards;
CREATE TRIGGER update_user_values_standards_updated_at
    BEFORE UPDATE ON user_values_standards
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_circle_influence_updated_at ON user_circle_influence;
CREATE TRIGGER update_user_circle_influence_updated_at
    BEFORE UPDATE ON user_circle_influence
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_worry_list_updated_at ON user_worry_list;
CREATE TRIGGER update_user_worry_list_updated_at
    BEFORE UPDATE ON user_worry_list
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_note_to_self_updated_at ON user_note_to_self;
CREATE TRIGGER update_user_note_to_self_updated_at
    BEFORE UPDATE ON user_note_to_self
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_leadership_style_updated_at ON user_leadership_style;
CREATE TRIGGER update_user_leadership_style_updated_at
    BEFORE UPDATE ON user_leadership_style
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_goals_updated_at ON user_goals;
CREATE TRIGGER update_user_goals_updated_at
    BEFORE UPDATE ON user_goals
    FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- =============================================================================
-- UPDATE PROMPT CATEGORIES
-- Add new module categories to the category check constraint
-- =============================================================================
DO $$
BEGIN
    ALTER TABLE prompt_templates DROP CONSTRAINT IF EXISTS prompt_templates_category_check;
    ALTER TABLE prompt_templates ADD CONSTRAINT prompt_templates_category_check
        CHECK (category IN (
            'modules', 'dimensions', 'analysis', 'general', 'wins',
            'self-perception', 'career', 'ten-reveals', 'energy',
            'values', 'influence', 'worry', 'notes', 'leadership', 'goals'
        ));
END $$;

-- =============================================================================
-- INSERT AI PROMPTS FOR EACH MODULE
-- =============================================================================
DO $$
DECLARE
    admin_user_id UUID;
BEGIN
    -- Get an admin user ID or use default
    SELECT id INTO admin_user_id FROM auth.users LIMIT 1;
    IF admin_user_id IS NULL THEN
        admin_user_id := '00000000-0000-0000-0000-000000000000';
    END IF;

    -- Self-Perception Prompt
    INSERT INTO prompt_templates (id, name, description, category, prompt_text, module_id, created_by, is_active, version) VALUES
    (
        '02000000-0000-0000-0000-000000000005',
        'Self-Perception Analysis',
        'Analyzes user self-perception responses and provides coaching insights',
        'self-perception',
        'You are an expert life coach analyzing a user''s self-perception responses.

The user has provided thoughtful answers about how they see themselves and their inner dialogue.

Based on their responses, please provide:

1. **Key insights about their self-perception**
   - What patterns emerge in how they view themselves?
   - What does their language reveal about their inner dialogue?
   - Are there signs of self-compassion or self-criticism?

2. **Strengths in their self-awareness**
   - Where do they demonstrate healthy self-reflection?
   - What shows emotional intelligence or maturity?
   - What aspects of their self-view are empowering?

3. **Areas for growth**
   - Where might limiting beliefs be present?
   - Are there opportunities to reframe negative self-talk?
   - What blind spots might they have?

4. **Actionable recommendations**
   - 2-3 specific practices to improve their inner dialogue
   - Techniques to build self-compassion and confidence
   - Ways to challenge unhelpful self-perceptions

5. **Encouragement**
   - Acknowledge the courage it takes to examine oneself honestly
   - Celebrate their commitment to self-awareness
   - Inspire hope for positive change

Keep your response warm, non-judgmental, and empowering. Focus on growth opportunities while validating their experience.',
        '01000000-0000-0000-0000-000000000001',
        admin_user_id,
        true,
        1
    ),

    -- Dimensions of Career Prompt
    (
        '02000000-0000-0000-0000-000000000006',
        'Career Dimensions Analysis',
        'Analyzes career dimension priorities and provides professional coaching insights',
        'career',
        'You are an expert career coach analyzing a user''s career dimensions assessment.

The user has ranked and provided detailed thoughts on 6 different career dimensions, along with numerical ratings for various aspects.

Based on their rankings, responses, and ratings, please provide:

1. **Career priorities and focus**
   - What does their priority ordering reveal about their career stage?
   - Which dimensions receive the most attention and why?
   - Are there surprising patterns in their rankings?

2. **Professional strengths to leverage**
   - Which areas show strong engagement or satisfaction?
   - What career assets and capabilities stand out?
   - Where do they demonstrate clear professional passion?

3. **Career development gaps**
   - Which dimensions are neglected but potentially important?
   - What misalignments exist between priorities and satisfaction?
   - Where might they be avoiding important career work?

4. **Integration opportunities**
   - How can they better balance competing career priorities?
   - What synergies exist between their top dimensions?
   - How might lower priorities impact overall career satisfaction?

5. **Strategic next steps**
   - 3-4 concrete career development actions for the next 90 days
   - How to align daily work with stated priorities
   - Suggestions for career experiments or explorations

6. **Motivational insights**
   - Acknowledge their career self-awareness
   - Inspire confidence in their professional journey
   - Encourage purposeful career development

Be realistic yet encouraging. Focus on actionable insights that honor both their aspirations and their current reality.',
        '01000000-0000-0000-0000-000000000003',
        admin_user_id,
        true,
        1
    ),

    -- Ten Reveals Prompt
    (
        '02000000-0000-0000-0000-000000000007',
        'Ten Reveals Analysis',
        'Analyzes mirror question responses to reveal authentic self',
        'ten-reveals',
        'You are an expert life coach analyzing a user''s responses to powerful mirror questions designed to reveal their authentic self.

The user has answered 11 deep, reflective questions about their beliefs, motivations, fears, and aspirations.

Based on their responses, please provide:

1. **Core patterns and themes**
   - What underlying beliefs or values appear across multiple answers?
   - What recurring themes emerge about their identity or worldview?
   - How do their responses connect to reveal deeper truths?

2. **Authentic self insights**
   - What do their answers reveal about their true priorities?
   - Where do you see alignment or misalignment with their ideal self?
   - What aspects of their authentic self are they embracing or hiding?

3. **Hidden motivations and drivers**
   - What deeper motivations underlie their stated goals or desires?
   - What fears or limiting beliefs might be influencing their choices?
   - What unexpressed needs or wants appear between the lines?

4. **Strengths and wisdom**
   - What shows emotional maturity or self-awareness?
   - Where do they demonstrate resilience or growth mindset?
   - What life wisdom have they already gained?

5. **Growth opportunities**
   - Where might they benefit from deeper self-examination?
   - What beliefs or patterns might be limiting their potential?
   - How can they move closer to their authentic self?

6. **Actionable next steps**
   - 2-3 specific practices to deepen self-knowledge
   - Ways to honor their authentic self in daily life
   - Experiments to test new beliefs or behaviors

7. **Powerful affirmation**
   - Reflect back their strengths and potential
   - Help them see themselves more clearly and compassionately
   - Inspire courage for authentic living

Be deeply insightful yet gentle. Help them see patterns they might miss while respecting the vulnerability of their sharing.',
        '01000000-0000-0000-0000-000000000004',
        admin_user_id,
        true,
        1
    ),

    -- Energy Givers & Takers Prompt
    (
        '02000000-0000-0000-0000-000000000008',
        'Energy Analysis',
        'Analyzes energy givers and takers to optimize energy management',
        'energy',
        'You are an expert life coach analyzing a user''s energy patterns - what gives them energy and what depletes it.

The user has identified their energy givers, energy takers, and how they balance the two.

Based on their responses, please provide:

1. **Energy patterns and insights**
   - What types of activities, people, or situations energize them?
   - What common themes exist among their energy drains?
   - Are there surprises or contradictions in their energy map?

2. **Current energy balance**
   - How well are they managing their energy givers vs. takers?
   - Are they over-indexed on depleting activities?
   - What does their balance strategy reveal about their self-care?

3. **Strengths in energy management**
   - Where do they already make good energy choices?
   - What shows self-awareness about their energy needs?
   - How do they protect or replenish their energy effectively?

4. **Energy optimization opportunities**
   - How can they increase energy-giving activities?
   - What energy drains are negotiable or changeable?
   - Where might they set better boundaries?

5. **Strategic recommendations**
   - 3-4 specific actions to improve energy management
   - Ways to reduce unavoidable energy drains
   - Techniques to amplify energy-giving experiences
   - How to create sustainable energy rhythms

6. **Sustainable practices**
   - Daily or weekly energy management rituals to adopt
   - Warning signs of energy depletion to watch for
   - Recovery strategies when energy runs low

Be practical and empowering. Help them see energy management as a skill they can develop for better wellbeing and performance.',
        '01000000-0000-0000-0000-000000000006',
        admin_user_id,
        true,
        1
    ),

    -- Values & Standards Prompt
    (
        '02000000-0000-0000-0000-000000000009',
        'Values & Standards Analysis',
        'Analyzes core values and personal standards for authentic living',
        'values',
        'You are an expert life coach analyzing a user''s core values and personal standards.

The user has defined their most important values and the standards they hold for themselves.

Based on their responses, please provide:

1. **Values clarity and themes**
   - What do their stated values reveal about their priorities?
   - How do their values connect or complement each other?
   - Are there any tensions between competing values?

2. **Alignment assessment**
   - How well do their stated values match their likely daily choices?
   - Where might values and behavior be misaligned?
   - What values seem most authentic vs. aspirational?

3. **Standards analysis**
   - Are their personal standards realistic and sustainable?
   - Do their standards support or undermine their wellbeing?
   - Where might perfectionism or self-judgment appear?

4. **Living your values**
   - 3-4 concrete ways to honor these values daily
   - How to make values-based decisions more consistently
   - Practices to stay connected to what matters most

5. **Standards optimization**
   - Where standards might need adjustment for sustainability
   - How to maintain high standards with self-compassion
   - Ways to hold standards without harsh self-judgment

6. **Integration strategies**
   - How to resolve tensions between competing values
   - Ways to communicate values to others
   - How to stay true to values under pressure

Celebrate their values clarity while helping them live these values realistically and compassionately.',
        '01000000-0000-0000-0000-000000000007',
        admin_user_id,
        true,
        1
    ),

    -- Circle of Influence Prompt
    (
        '02000000-0000-0000-0000-000000000010',
        'Circle of Influence Analysis',
        'Analyzes what user can control vs. cannot to focus energy effectively',
        'influence',
        'You are an expert life coach analyzing a user''s understanding of their circle of influence - what they can and cannot control.

The user has identified aspects of their life they can influence and those outside their control.

Based on their responses, please provide:

1. **Control clarity assessment**
   - How accurately do they distinguish influence from concern?
   - Are they spending energy on things outside their control?
   - What shows healthy acceptance of what they cannot change?

2. **Influence insights**
   - Where do they have more influence than they realize?
   - What areas within their control are they neglecting?
   - How effectively are they using their sphere of influence?

3. **Energy misallocation patterns**
   - Where are they wasting energy on the uncontrollable?
   - What worries or frustrations stem from things outside their influence?
   - How is misplaced focus affecting their wellbeing?

4. **Empowerment opportunities**
   - 3-4 areas where they can reclaim control or influence
   - Small actions within their power that create big impact
   - Ways to expand their circle of influence over time

5. **Acceptance practices**
   - What they need to accept or let go of
   - How to release energy from uncontrollable concerns
   - Practices for radical acceptance without resignation

6. **Focus strategies**
   - Daily practices to stay focused on their sphere of influence
   - How to catch themselves worrying about the uncontrollable
   - Ways to redirect energy toward meaningful action

Help them find peace with what they cannot control while empowering action where they have influence.',
        '01000000-0000-0000-0000-000000000008',
        admin_user_id,
        true,
        1
    ),

    -- Worry List Prompt
    (
        '02000000-0000-0000-0000-000000000011',
        'Worry List Analysis',
        'Transforms worry into action through strategic analysis',
        'worry',
        'You are an expert life coach analyzing a user''s worry list to help transform anxiety into productive action.

The user has documented their worries organized into 5 groups with 3 items each.

Based on their worries, please provide:

1. **Worry patterns and themes**
   - What categories or types of worries dominate?
   - Are worries mostly about the past, present, or future?
   - What underlying fears or needs appear across their worries?

2. **Worry categorization**
   - Which worries are about controllable vs. uncontrollable things?
   - Which are legitimate concerns vs. anxiety spirals?
   - Which worries are most urgent vs. merely persistent?

3. **Productive vs. unproductive worry**
   - Which worries can motivate helpful action?
   - Which are draining energy without benefit?
   - Where is worry serving them vs. harming them?

4. **Action transformation**
   - For controllable concerns: 3-4 specific actions they can take
   - For uncontrollable worries: acceptance or reframing strategies
   - Quick wins that address multiple worries at once

5. **Worry management techniques**
   - Practices to contain worry to specific times/places
   - How to reality-test catastrophic thinking
   - Ways to interrupt worry spirals when they start
   - Mindfulness or grounding techniques for anxiety

6. **Root cause exploration**
   - What deeper needs or fears underlie surface worries?
   - Which worries might resolve by addressing one core issue?
   - What would ease their mind most significantly?

7. **Compassionate perspective**
   - Normalize worry as a human experience
   - Acknowledge what their worries reveal about what they care about
   - Offer hope that worry can be managed effectively

Be both practical and compassionate. Help them transform worry from paralyzing to motivating.',
        '01000000-0000-0000-0000-000000000009',
        admin_user_id,
        true,
        1
    ),

    -- Note to Self Prompt
    (
        '02000000-0000-0000-0000-000000000012',
        'Note to Self Analysis',
        'Analyzes self-compassion and positive self-talk patterns',
        'notes',
        'You are an expert life coach analyzing notes a user has written to themselves over time.

The user has written compassionate messages to themselves on various dates, practicing self-kindness and positive self-talk.

Based on their notes, please provide:

1. **Self-relationship insights**
   - How do they speak to themselves in these notes?
   - What does their tone reveal about self-compassion vs. self-criticism?
   - Are there patterns in when or why they write to themselves?

2. **Growth in self-compassion**
   - How has their self-talk evolved over time?
   - Where do you see increasing kindness or understanding?
   - What shows progress in their self-relationship?

3. **Recurring themes and needs**
   - What do they most often need to remind themselves of?
   - What struggles or challenges appear repeatedly?
   - What core needs or desires emerge across their notes?

4. **Strengths in self-care**
   - Where do they demonstrate wise self-counsel?
   - What shows emotional maturity or self-awareness?
   - How do they effectively support themselves?

5. **Deepening self-compassion**
   - Areas where self-talk could become more compassionate
   - Practices to strengthen their relationship with themselves
   - Ways to internalize the wisdom they already express

6. **Integration suggestions**
   - How to make self-compassion more consistent
   - Situations where they most need kind self-talk
   - Daily practices to strengthen positive inner dialogue

7. **Celebration and encouragement**
   - Acknowledge the courage of self-reflection
   - Celebrate the wisdom in their self-guidance
   - Inspire continued practice of self-compassion

Be warm and affirming. Help them see the beauty in how they''re learning to care for themselves.',
        '01000000-0000-0000-0000-000000000010',
        admin_user_id,
        true,
        1
    ),

    -- Leadership Style Prompt
    (
        '02000000-0000-0000-0000-000000000013',
        'Leadership Style Analysis',
        'Analyzes leadership approach and provides development insights',
        'leadership',
        'You are an expert leadership coach analyzing a user''s leadership style and approach.

The user has described their unique leadership style, how they influence and inspire others.

Based on their response, please provide:

1. **Leadership identity insights**
   - What type of leader do they describe themselves as?
   - What values or principles guide their leadership?
   - How do they view their role in influencing others?

2. **Leadership strengths**
   - What natural leadership capabilities do they demonstrate?
   - What aspects of their style are most effective?
   - Where do they show authentic leadership presence?

3. **Leadership development opportunities**
   - What leadership skills could they strengthen?
   - Where might their style have blind spots or limitations?
   - What situations challenge their leadership approach?

4. **Impact and influence**
   - How effectively do they inspire and motivate others?
   - What is their unique leadership contribution?
   - How does their style affect team dynamics and outcomes?

5. **Authentic leadership alignment**
   - How well does their leadership style match their values?
   - Where might they be leading from "should" vs. authentic self?
   - How can they lead more authentically?

6. **Strategic development plan**
   - 3-4 specific actions to enhance leadership effectiveness
   - Skills or practices to focus on next
   - How to amplify their natural leadership strengths
   - Ways to address development areas

7. **Leadership vision**
   - Help them articulate their leadership purpose
   - Inspire them toward their leadership potential
   - Connect their style to meaningful impact

Be both affirming and challenging. Help them see their leadership potential while providing honest developmental feedback.',
        '01000000-0000-0000-0000-000000000011',
        admin_user_id,
        true,
        1
    ),

    -- Goals Prompt
    (
        '02000000-0000-0000-0000-000000000014',
        'Goals Analysis',
        'Analyzes goals and creates actionable achievement plans',
        'goals',
        'You are an expert life coach analyzing a user''s goals and helping them create actionable plans for achievement.

The user has documented multiple goals they want to accomplish.

Based on their goals, please provide:

1. **Goals analysis and themes**
   - What patterns or themes emerge across their goals?
   - What do their goals reveal about their values and priorities?
   - Are goals balanced across life areas or focused on one domain?

2. **Goal quality assessment**
   - Which goals are specific and actionable vs. vague?
   - Which goals are truly meaningful vs. "should" goals?
   - Are timeframes realistic and motivating?

3. **Alignment and coherence**
   - How well do goals align with each other?
   - Are there conflicts between competing goals?
   - Which goals support or enable other goals?

4. **Prioritization guidance**
   - Which 2-3 goals deserve focus first?
   - What goals would create momentum for others?
   - Which goals are most aligned with their deeper values?

5. **Action planning**
   - For priority goals: break down into concrete next steps
   - What obstacles might they face and how to overcome them?
   - Quick wins they can accomplish in the next 30 days
   - Longer-term milestones for bigger goals

6. **Goal achievement strategies**
   - Systems and habits to support goal progress
   - Accountability structures to stay on track
   - How to maintain motivation through challenges
   - Ways to measure progress and celebrate wins

7. **Refinement suggestions**
   - How to make vague goals more specific
   - Goals that might need adjustment or elimination
   - New goals to consider based on their values

8. **Motivational insights**
   - Connect goals to their deeper "why"
   - Visualize the impact of goal achievement
   - Build confidence in their ability to succeed
   - Inspire committed action

Be both strategic and inspiring. Help them move from goal-setting to goal-achieving with clarity and confidence.',
        '01000000-0000-0000-0000-000000000012',
        admin_user_id,
        true,
        1
    )
    ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        description = EXCLUDED.description,
        category = EXCLUDED.category,
        prompt_text = EXCLUDED.prompt_text,
        module_id = EXCLUDED.module_id,
        updated_at = timezone('utc'::text, now());

END $$;

-- =============================================================================
-- MIGRATION COMPLETE
-- =============================================================================

-- Verification queries
SELECT 'Tables created:' as status;
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public'
AND table_name LIKE 'user_%'
AND table_name NOT IN ('user_dimension_preferences', 'user_wins')
ORDER BY table_name;

SELECT 'Prompt templates for journey modules:' as status;
SELECT name, category, module_id
FROM prompt_templates
WHERE category IN (
    'self-perception', 'career', 'ten-reveals', 'energy',
    'values', 'influence', 'worry', 'notes', 'leadership', 'goals'
)
ORDER BY category;
