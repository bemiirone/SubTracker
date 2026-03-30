# Project Specification: Subscription Monitor Web App

## 1. Project Overview

Build a single-page web application (SPA) that allows users to track, manage, and analyze their recurring subscriptions (monthly/yearly). The app will provide visibility into spending, alert users to upcoming payments, and visualize data via charts.

## 2. Technology Stack

- **Framework:** Angular v18+ (Latest Stable)
  - **Architecture:** Standalone Components only (No NgModules)
  - **State Management:** Angular Signals (`signal`, `computed`, `effect`)
  - **Dependency Injection:** `inject()` function
  - **Control Flow:** New built-in control flow (`@if`, `@for`, `@switch`)
- **Styling:** Tailwind CSS
- **Backend/Database:** Supabase
  - **Auth:** Supabase Auth (Email/Password)
  - **DB:** PostgreSQL
  - **Security:** Row Level Security (RLS) enabled
- **Charts:** `ng2-charts` (Wrapper for Chart.js)
- **Utilities:**
  - `date-fns` (Date manipulation)
  - `lucide-angular` (Icons)
  - `ngx-toastr` (Notifications)
- **Package Manager:** npm (v11+) / Node.js (v22+)

## 3. Database Schema (Supabase)

Execute the following SQL in the Supabase SQL Editor to set up the backend.

### 3.1 Tables

```sql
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
```

### 3.2 Security (RLS)

```sql
-- Enable RLS on all tables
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
```

### 3.3 Triggers

```sql
-- Function to create a profile on new user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

-- Trigger fires after a new user is inserted into auth.users
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
```

## 4. Project Structure

Adhere to a feature-based folder structure within `src/app`:

```
src/app/
├── core/
│   ├── guards/
│   │   └── auth.guard.ts
│   └── services/
│       ├── auth.service.ts
│       └── supabase.service.ts
├── features/
│   ├── auth/
│   │   ├── login/
│   │   │   └── login.component.ts
│   │   └── register/
│   │       └── register.component.ts
│   ├── dashboard/
│   │   └── dashboard.component.ts
│   └── subscriptions/
│       ├── subscription-form/
│       │   └── subscription-form.component.ts
│       └── subscription-list/
│           └── subscription-list.component.ts
├── shared/
│   ├── components/
│   └── models/
│       └── subscription.model.ts
└── app.routes.ts
```

## 5. Core Features & Requirements

### 5.1 Authentication

- **Login/Register:** Email/Password via Supabase Auth.
- **Session Management:** Persist session across reloads.
- **Protected Routes:** All dashboard routes require authentication.
- **Logout:** Clear session and redirect to login.

### 5.2 Dashboard

- **Stats Cards:**
  - Total Monthly Spend (normalize yearly/weekly costs to monthly).
  - Total Active Subscriptions.
  - Next Upcoming Payment (Name + Date).
- **Chart:** Doughnut chart showing spending distribution by Category.
- **Alerts:** Display a warning banner if any subscription renews within 3 days.

### 5.3 Subscription Management (CRUD)

- **List View:** Table displaying Name, Cost, Cycle, Next Payment, Status.
- **Add/Edit Modal:**
  - Fields: Name, Cost, Currency, Cycle (Select), Start Date, Category.
  - Logic: Automatically calculate `next_payment_date` based on `start_date` + cycle.
- **Delete:** Soft delete (set `is_active = false`) or hard delete with confirmation.

### 5.4 Notifications

- Use `ngx-toastr` for success/error messages on CRUD operations.
- Visual alert on dashboard for upcoming payments (< 3 days).

## 6. UI/UX Guidelines

- **Design System:** Tailwind CSS utility classes.
- **Theme:** Clean, modern, light mode default (optional dark mode support).
- **Responsiveness:** Mobile-first approach. Tables should scroll horizontally on small screens.
- **Feedback:** Show loading states (skeletons or spinners) during data fetching.
- **Forms:** Use reactive forms with validation (required fields, positive numbers).

## 7. Implementation Steps (For AI Agent)

## 7. Implementation Steps (For AI Agent)

1. **Core Services:** Implement `SupabaseService` and `AuthService`.
2. **Auth UI:** Build Login and Register components.
3. **Database Connection:** Create `SubscriptionService` using Signals to fetch data.
4. **Dashboard UI:** Build the layout, stats cards, and subscription list table.
5. **CRUD Logic:** Implement Add/Edit/Delete functionality with Supabase.
6. **Charts:** Integrate `ng2-charts` with data from the service.
7. **Alerts:** Implement logic to check `next_payment_date` vs today.
8. **Polish:** Add loading states, error handling, and responsive tweaks.

## 8. Specific Code Standards

- **Signals:** Prefer Signals over RxJS `BehaviorSubject` for component state.
- **Standalone:** All components must be `standalone: true`.
- **Injection:** Use `inject(Service)` instead of constructor injection.
- **Types:** Strict TypeScript typing (no `any`).
- **Environment:** Store Supabase credentials in `environment.ts` (do not hardcode).

## 9. Environment Variables

Create `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  supabaseUrl: 'YOUR_SUPABASE_PROJECT_URL',
  supabaseKey: 'YOUR_SUPABASE_ANON_KEY',
};
```

## 10. Testing Requirements

- Unit tests for Services (using `TestBed`).
- Basic component tests for Dashboard rendering.
- Ensure RLS policies are tested manually via Supabase dashboard.
