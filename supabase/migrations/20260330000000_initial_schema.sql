-- ============================================================
-- 1. TABLES
-- ============================================================

-- Profiles table (extends auth.users)
create table profiles (
  id uuid references auth.users not null primary key,
  email text,
  currency text default 'USD',
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Subscriptions table
create table subscriptions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) not null,
  name text not null,
  cost numeric not null,
  currency text default 'USD',
  cycle text check (cycle in ('weekly', 'monthly', 'yearly')) not null,
  start_date date not null,
  next_payment_date date not null,
  category text,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- ============================================================
-- 2. ROW LEVEL SECURITY
-- ============================================================

alter table profiles enable row level security;
alter table subscriptions enable row level security;

-- Profiles policies
create policy "Users can view own profile"
  on profiles for select using (auth.uid() = id);

create policy "Users can update own profile"
  on profiles for update using (auth.uid() = id);

-- Subscriptions policies
create policy "Users can view own subscriptions"
  on subscriptions for select using (auth.uid() = user_id);

create policy "Users can insert own subscriptions"
  on subscriptions for insert with check (auth.uid() = user_id);

create policy "Users can update own subscriptions"
  on subscriptions for update using (auth.uid() = user_id);

create policy "Users can delete own subscriptions"
  on subscriptions for delete using (auth.uid() = user_id);

-- ============================================================
-- 3. TRIGGER — auto-create profile on auth.users insert
-- ============================================================

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
