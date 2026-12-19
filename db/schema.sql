-- Schema for the Form Filling app (Supabase / PostgreSQL).
-- Safe to run more than once.

create table if not exists public.records (
  id          uuid primary key default gen_random_uuid(),
  name        text        not null check (char_length(trim(name)) between 2 and 50),
  age         integer     not null check (age between 1 and 120),
  mobile      text        not null check (mobile ~ '^(\+\d{1,3})?\d{10}$'),
  address     text        not null check (char_length(trim(address)) between 5 and 250),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz
);

create index if not exists records_created_at_idx on public.records (created_at);

-- Keep updated_at current on every UPDATE.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists records_set_updated_at on public.records;
create trigger records_set_updated_at
  before update on public.records
  for each row execute function public.set_updated_at();

-- The app talks to the database only from its own server (via DATABASE_URL),
-- which bypasses RLS. Enabling RLS with no policies blocks the public
-- Supabase REST API (anon key) from reading or changing these rows.
alter table public.records enable row level security;
