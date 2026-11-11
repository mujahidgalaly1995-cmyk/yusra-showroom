-- MG Showroom — Supabase setup
-- Run this once in Supabase Dashboard → SQL Editor → New query → Run.

create table if not exists public.site_content (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;

drop policy if exists "site content is public" on public.site_content;
create policy "site content is public"
  on public.site_content for select
  using (true);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text default '',
  text text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.messages enable row level security;

drop policy if exists "anyone can send a message" on public.messages;
create policy "anyone can send a message"
  on public.messages for insert
  with check (true);

insert into storage.buckets (id, name, public)
values ('uploads', 'uploads', true)
on conflict (id) do update set public = true;

drop policy if exists "uploads are public" on storage.objects;
create policy "uploads are public"
  on storage.objects for select
  using (bucket_id = 'uploads');
