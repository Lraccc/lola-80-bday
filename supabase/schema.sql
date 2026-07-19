-- ─────────────────────────────────────────────────────────────────────────────
-- Lola Alina's 80th — RSVP table
-- Run this in the Supabase Dashboard → SQL Editor → New query → Run.
-- ─────────────────────────────────────────────────────────────────────────────

create extension if not exists pgcrypto;

create table if not exists public.rsvps (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(trim(name)) between 1 and 80),
  -- Invitee-only: one seat per RSVP. (Kept as a count for API/wall compat.)
  guest_count integer not null default 1 check (guest_count = 1),
  message     text not null check (char_length(trim(message)) between 1 and 500),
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

-- ─────────────────────────────────────────────────────────────────────────────
-- Can’t-attend greetings: a photo + video message for Lola Alina.
-- Files live in OneDrive; the table stores the metadata and message.
-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists public.greetings (
  id               uuid primary key default gen_random_uuid(),
  guest_name       text not null check (char_length(trim(guest_name)) between 1 and 80),
  message          text not null check (char_length(trim(message)) between 1 and 500),
  -- A greeting needs a picture, a video, or both — never neither.
  photo_item_id    text,
  video_item_id    text,
  approved         boolean not null default true,
  created_at       timestamptz not null default now(),
  constraint greetings_media_required check (photo_item_id is not null or video_item_id is not null)
);

create index if not exists greetings_approved_created_idx
  on public.greetings (approved, created_at);

alter table public.greetings enable row level security;

-- ─────────────────────────────────────────────────────────────────────────────
-- Photo wall: guests upload a picture of themselves with Lola.
-- (The image files live in a folder in the host's OneDrive, uploaded via the
-- backend + Microsoft Graph; this table holds the metadata.)
-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists public.photos (
  id               uuid primary key default gen_random_uuid(),
  guest_name       text not null check (char_length(trim(guest_name)) between 1 and 80),
  caption          text check (caption is null or char_length(caption) <= 140),
  onedrive_item_id text not null,
  -- Flip to false in the table editor to hide a photo from the gallery
  -- and the event slideshow.
  approved         boolean not null default true,
  created_at       timestamptz not null default now()
);

create index if not exists photos_approved_created_idx
  on public.photos (approved, created_at);

alter table public.photos enable row level security;

-- ─────────────────────────────────────────────────────────────────────────────
-- OneDrive auth: a single row (id = 1) holding the current Microsoft tokens.
-- Microsoft issues single-use refresh tokens — every access-token exchange
-- returns a new one and invalidates the old. The backend writes the latest
-- token back here so the connection survives the free tier's frequent restarts
-- instead of falling back to the stale MS_REFRESH_TOKEN env var (which is only
-- used to bootstrap the very first authorization).
-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists public.onedrive_tokens (
  id            integer primary key,
  refresh_token text,
  access_token  text,
  expires_at    bigint,
  updated_at    timestamptz not null default now()
);

alter table public.onedrive_tokens enable row level security;
