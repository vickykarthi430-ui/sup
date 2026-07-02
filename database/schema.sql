-- =====================================================================
-- User Information Management System - Supabase / PostgreSQL schema
-- Run this in: Supabase Dashboard -> SQL Editor -> New query
-- =====================================================================

-- Required for gen_random_uuid() on some Postgres versions
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- Table: users
-- Stores application login credentials (separate from Supabase Auth;
-- the backend validates credentials manually via this table).
-- ---------------------------------------------------------------------
create table if not exists public.users (
  id          uuid primary key default gen_random_uuid(),
  username    text not null unique,
  password    text not null, -- store a bcrypt hash, not plain text
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Table: submissions
-- Stores the records created via the Form Submission page.
-- ---------------------------------------------------------------------
create table if not exists public.submissions (
  id             uuid primary key default gen_random_uuid(),
  full_name      text not null,
  email          text not null,
  mobile_number  text not null,
  department     text not null,
  address        text not null,
  created_at     timestamptz not null default now()
);

create index if not exists submissions_created_at_idx on public.submissions (created_at desc);
create index if not exists submissions_full_name_idx on public.submissions using gin (to_tsvector('simple', full_name));

-- ---------------------------------------------------------------------
-- Row Level Security
-- The Express backend uses the Supabase ANON key and enforces auth via
-- its own signed session tokens (see backend/utils/token.js), so RLS is
-- enabled with permissive policies scoped to that trusted server usage.
-- If you later call Supabase directly from the browser, tighten these
-- policies (e.g. require supabase auth.uid()) accordingly.
-- ---------------------------------------------------------------------
alter table public.users enable row level security;
alter table public.submissions enable row level security;

drop policy if exists "service can read users" on public.users;
create policy "service can read users"
  on public.users for select
  using (true);

drop policy if exists "service can manage submissions" on public.submissions;
create policy "service can manage submissions"
  on public.submissions for all
  using (true)
  with check (true);

-- ---------------------------------------------------------------------
-- Seed data
-- The backend accepts either a bcrypt hash OR a plain-text value in the
-- password column (see backend/routes/auth.js), so this seed uses plain
-- text purely so the app works the moment you run this script.
--
-- For anything beyond local testing, generate a real bcrypt hash first:
--   cd backend && npm install && node scripts/hashPassword.js "Admin@123"
-- then replace the value below (or UPDATE the row) with the printed hash.
-- ---------------------------------------------------------------------
insert into public.users (username, password)
values ('admin', 'Admin@123')
on conflict (username) do nothing;

-- Sample submission rows (optional, safe to remove)
insert into public.submissions (full_name, email, mobile_number, department, address)
values
  ('Aditi Sharma', 'aditi.sharma@example.com', '+91 98765 43210', 'Engineering', '221B Baker Street, Chennai'),
  ('Rahul Verma', 'rahul.verma@example.com', '+91 91234 56789', 'Human Resources', '12 MG Road, Bengaluru')
on conflict do nothing;
