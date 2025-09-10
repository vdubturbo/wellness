-- Create profiles table (extends auth.users)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  full_name text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create dimensions table (the 6 life dimensions)
create table dimensions (
  id text primary key,
  title text not null,
  description text not null,
  default_order integer not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create user_dimension_preferences table (stores user's custom ordering and text input)
create table user_dimension_preferences (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  dimension_id text references dimensions(id) on delete cascade not null,
  order_position integer not null,
  text_field_2 text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, dimension_id)
);

-- Enable Row Level Security (RLS)
alter table profiles enable row level security;
alter table user_dimension_preferences enable row level security;

-- Profiles policies
create policy "Public profiles are viewable by everyone." on profiles
  for select using (true);

create policy "Users can insert their own profile." on profiles
  for insert with check (auth.uid() = id);

create policy "Users can update their own profile." on profiles
  for update using (auth.uid() = id);

-- User dimension preferences policies
create policy "Users can view their own dimension preferences." on user_dimension_preferences
  for select using (auth.uid() = user_id);

create policy "Users can insert their own dimension preferences." on user_dimension_preferences
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own dimension preferences." on user_dimension_preferences
  for update using (auth.uid() = user_id);

create policy "Users can delete their own dimension preferences." on user_dimension_preferences
  for delete using (auth.uid() = user_id);

-- Dimensions table is publicly readable
create policy "Dimensions are viewable by everyone." on dimensions
  for select using (true);

-- Insert default dimensions
insert into dimensions (id, title, description, default_order) values
  ('work', 'My Work', 'The work I love doing, building a personal brand, my career, job satisfaction, advancement of my goals and growth opportunities.', 1),
  ('personal-growth', 'My Personal Growth', 'Growing as a person and professional, constantly refining my leadership skills, learning new skills, honing in on communication development, building trust with those in my circle and work, exploring my hobbies, trying new things I''ve always wanted to try, traveling, being a lifelong learner', 2),
  ('financial-health', 'My Financial Health', 'Your means to meet your needs and your desires as well as support others you value', 3),
  ('circle', 'My Circle', 'Friendships, partnerships, family, social connections, and overall community involvement.', 4),
  ('health', 'My Health', 'Prioritizing physical health, mental and emotional wellness, and living an eco-conscious life.', 5),
  ('presence', 'My Presence', 'How I show up for myself, my ability to treat myself with respect and kindness. My willingness to allow myself the freedom of expression in all aspects of my life. My ability to have a deep clarity on my values, to live my values deeply, even when it''s hard…really hard. My ability to understand all parts of myself and know how to manage and love my most vulnerable and hurt parts. My ability to accept myself as I am, to keep myself safe, to allow myself to feel heard and to be a deep listener.', 6);

-- Function to handle user registration
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to create profile on user registration
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Function to update updated_at timestamp
create or replace function update_updated_at_column()
returns trigger as $$
begin
    new.updated_at = timezone('utc'::text, now());
    return new;
end;
$$ language plpgsql;

-- Triggers to update updated_at
create trigger update_profiles_updated_at before update on profiles
    for each row execute procedure update_updated_at_column();

create trigger update_user_dimension_preferences_updated_at before update on user_dimension_preferences
    for each row execute procedure update_updated_at_column();