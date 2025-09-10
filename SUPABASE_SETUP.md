# Supabase Setup Instructions

## 1. Create Storage Bucket for Avatars

Go to your Supabase dashboard (https://supabase.com/dashboard) and follow these steps:

### Step 1: Navigate to Storage
1. Go to your project dashboard
2. Click on "Storage" in the left sidebar
3. Click "Create a new bucket"

### Step 2: Create Avatars Bucket
1. **Bucket name**: `avatars`
2. **Public bucket**: ✅ Check this (allows public access to avatar images)
3. Click "Create bucket"

### Step 3: Set up Bucket Policies (Optional but Recommended)
Go to Storage > Policies and add these policies:

```sql
-- Allow public read access to avatars
CREATE POLICY "Public Avatar Access" ON storage.objects
FOR SELECT USING (bucket_id = 'avatars');

-- Allow authenticated users to upload their own avatars
CREATE POLICY "User Upload Own Avatar" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'avatars' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow users to update their own avatars
CREATE POLICY "User Update Own Avatar" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'avatars' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow users to delete their own avatars
CREATE POLICY "User Delete Own Avatar" ON storage.objects
FOR DELETE USING (
  bucket_id = 'avatars' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);
```

### Step 4: Test the Bucket
Once created, the avatar upload functionality in the app should work automatically.

## 2. Create Profiles Table (Optional)

If you want to store profile data in the database instead of just using auth metadata:

```sql
-- Create profiles table
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  PRIMARY KEY (id)
);

-- Set up Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Allow users to view their own profile
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

-- Allow users to update their own profile
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Allow users to insert their own profile
CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);
```

## 3. Verify Setup
1. Try uploading an avatar in the app
2. Check the Storage bucket to see if files appear
3. Try updating your profile name
4. Test the sign-out functionality