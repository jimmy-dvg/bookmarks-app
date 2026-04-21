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
