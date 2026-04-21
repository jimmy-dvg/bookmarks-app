create extension if not exists pgcrypto;

create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  url text not null,
  description text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists bookmarks_user_id_idx on public.bookmarks (user_id);
create index if not exists bookmarks_created_at_idx on public.bookmarks (created_at desc);

alter table public.bookmarks enable row level security;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'bookmarks'
      and policyname = 'Users can read own bookmarks'
  ) then
    create policy "Users can read own bookmarks"
      on public.bookmarks for select
      using (auth.uid() = user_id);
  end if;

  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'bookmarks'
      and policyname = 'Users can insert own bookmarks'
  ) then
    create policy "Users can insert own bookmarks"
      on public.bookmarks for insert
      with check (auth.uid() = user_id);
  end if;

  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'bookmarks'
      and policyname = 'Users can update own bookmarks'
  ) then
    create policy "Users can update own bookmarks"
      on public.bookmarks for update
      using (auth.uid() = user_id)
      with check (auth.uid() = user_id);
  end if;

  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'bookmarks'
      and policyname = 'Users can delete own bookmarks'
  ) then
    create policy "Users can delete own bookmarks"
      on public.bookmarks for delete
      using (auth.uid() = user_id);
  end if;
end $$;
