# Bookmarks App (Expo + React Native + Expo Router + Supabase)

Cross-platform bookmarks manager with:

- Supabase Auth (email + password)
- Home, Login, Register screens
- Bookmarks list screen
- Separate View / Add / Edit / Delete bookmark screens
- Responsive layout for mobile and desktop web

## Prerequisites

- Node.js 18+
- A Supabase project

## Environment variables

Create a `.env` file in the project root:

```bash
EXPO_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-ID.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

`EXPO_PUBLIC_*` variables are exposed to the app at build/runtime by Expo.

## Supabase SQL setup

Run migrations in order from [supabase/migrations/202604210001_create_bookmarks_table.sql](supabase/migrations/202604210001_create_bookmarks_table.sql) and [supabase/migrations/202604210002_enable_bookmarks_rls.sql](supabase/migrations/202604210002_enable_bookmarks_rls.sql).

If you prefer a single script, use [supabase/schema.sql](supabase/schema.sql) in Supabase SQL editor.

```sql
create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  url text not null,
  description text not null default '',
  created_at timestamptz not null default now()
);

alter table public.bookmarks enable row level security;

create policy "Users can read own bookmarks"
on public.bookmarks for select
using (auth.uid() = user_id);

create policy "Users can insert own bookmarks"
on public.bookmarks for insert
with check (auth.uid() = user_id);

create policy "Users can update own bookmarks"
on public.bookmarks for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can delete own bookmarks"
on public.bookmarks for delete
using (auth.uid() = user_id);
```

## Install and run

```bash
npm install
npx expo start
```

Use the terminal shortcuts to launch Android, iOS, or web.

## Routes

- `/` Home
- `/login` Login
- `/register` Register
- `/bookmarks` Bookmarks list
- `/bookmarks/add` Add bookmark
- `/bookmarks/[id]` View bookmark
- `/bookmarks/[id]/edit` Edit bookmark
- `/bookmarks/[id]/delete` Delete bookmark
