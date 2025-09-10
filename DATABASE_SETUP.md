# Database Setup Instructions

## 🚀 Quick Setup

The application requires several database tables to function properly. Follow these steps to set up your Supabase database:

### 1. Open Supabase SQL Editor
1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor** in the sidebar
3. Click **"New Query"**

### 2. Run Migration Script
1. Copy the entire contents of `/database/migrations.sql`
2. Paste it into the SQL Editor
3. Click **"Run"** to execute the migration

### 3. Verify Setup
After running the migration, you should see:
- ✅ `dimensions` table with 6 default life dimensions
- ✅ `user_dimension_preferences` table for user customizations
- ✅ `prompt_templates` table with 3 default AI prompts
- ✅ Updated `profiles` table with `is_admin` column

## 📋 What Gets Created

### Tables:
- **dimensions**: Default life dimensions (Work, Health, etc.)
- **user_dimension_preferences**: User's custom order and text responses
- **prompt_templates**: Admin-managed OpenAI prompts
- **profiles**: Enhanced with admin flag

### Security:
- Row Level Security (RLS) policies
- Users can only access their own data
- Admins can manage prompt templates

### Performance:
- Optimized indexes for fast queries
- Automatic timestamp updates

## 🔧 Environment Variables

Make sure you have these in your `.env` file:
```bash
REACT_APP_SUPABASE_URL=your_supabase_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
REACT_APP_OPENAI_API_KEY=your_openai_key  # Optional - for AI analysis
```

## ✅ Verification

After setup, the app should:
- ✅ Load dimensions without errors
- ✅ Save user preferences and text responses
- ✅ Display admin dashboard (if user has admin rights)
- ✅ Generate AI analyses (with OpenAI key)

## 🛠 Troubleshooting

### "relation does not exist" errors:
- Run the migration script in Supabase SQL Editor
- Check that all tables were created successfully

### Permission errors:
- Verify RLS policies are active
- Ensure user is authenticated

### Admin features not working:
- Set `is_admin = true` for your user in the profiles table:
```sql
UPDATE profiles SET is_admin = true WHERE email = 'your-email@example.com';
```

## 📞 Need Help?

If you encounter issues:
1. Check browser console for detailed error messages
2. Verify Supabase connection in Network tab
3. Ensure all environment variables are set correctly