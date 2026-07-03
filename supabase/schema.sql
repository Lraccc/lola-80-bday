-- ─────────────────────────────────────────────────────────────────────────────
-- Lola Alina's 80th — RSVP table
-- Run this in the Supabase Dashboard → SQL Editor → New query → Run.
-- ─────────────────────────────────────────────────────────────────────────────

create extension if not exists pgcrypto;

create table if not exists public.rsvps (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(trim(name)) between 1 and 80),
  guest_count integer not null default 1 check (guest_count between 1 and 10),
  message     text check (message is null or char_length(message) <= 500),
  -- Every submitted RSVP counts as an acceptance. Flip this to false in the
  -- Supabase table editor to hide an entry from the public guest wall
  -- (e.g. spam, duplicates, or someone who later cancels).
  accepted    boolean not null default true,
  created_at  timestamptz not null default now()
);

create index if not exists rsvps_accepted_created_idx
  on public.rsvps (accepted, created_at);

-- Lock the table down. The backend uses the service_role key, which bypasses
-- RLS — so with RLS enabled and NO policies defined, the public anon key
-- cannot read or write this table at all. All access goes through the API.
alter table public.rsvps enable row level security;
