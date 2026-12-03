-- Skill Map: saves what you changed on top of the seed data (level and favorite per skill).
-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Safe to run again: it only creates what is missing.

create table if not exists public.skill_overrides (
  skill_id    text primary key,                       -- matches the skill id in src/data/skills.ts
  level       smallint not null check (level between 0 and 5),
  favorite    boolean  not null default false,
  updated_at  timestamptz not null default now()
);

-- Keeps updated_at current on every change.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists skill_overrides_set_updated_at on public.skill_overrides;
create trigger skill_overrides_set_updated_at
  before update on public.skill_overrides
  for each row execute function public.set_updated_at();

-- Row Level Security.
-- This version has NO login: anyone holding the project's anon key can read and write this table.
-- Fine for a personal prototype with non-sensitive data. If the app is shared, add login and
-- replace these policies with per-user ones (I can do that when you need it).
alter table public.skill_overrides enable row level security;

drop policy if exists "anon can read overrides"   on public.skill_overrides;
drop policy if exists "anon can insert overrides" on public.skill_overrides;
drop policy if exists "anon can update overrides" on public.skill_overrides;
drop policy if exists "anon can delete overrides" on public.skill_overrides;

create policy "anon can read overrides"   on public.skill_overrides for select to anon using (true);
create policy "anon can insert overrides" on public.skill_overrides for insert to anon with check (true);
create policy "anon can update overrides" on public.skill_overrides for update to anon using (true) with check (true);
create policy "anon can delete overrides" on public.skill_overrides for delete to anon using (true);
