-- Run this in your Supabase project's SQL Editor (Dashboard -> SQL Editor -> New query)

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null default '',
  content text not null,
  tags text[] not null default '{}',
  published boolean not null default false,
  cover_image text not null default '',
  cover_video text not null default '',
  author_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Automatically update updated_at on row modification
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_posts_updated_at on public.posts;
create trigger set_posts_updated_at
  before update on public.posts
  for each row
  execute function public.handle_updated_at();

-- Enable Row Level Security (RLS)
alter table public.posts enable row level security;

-- Public can read published posts
drop policy if exists "Public can read published posts" on public.posts;
create policy "Public can read published posts"
  on public.posts
  for select
  using (published = true);

-- Authenticated users can read their own drafts
drop policy if exists "Authors can read own posts" on public.posts;
create policy "Authors can read own posts"
  on public.posts
  for select
  to authenticated
  using (auth.uid() = author_id);

-- Authenticated users can insert their own posts
drop policy if exists "Authors can insert own posts" on public.posts;
create policy "Authors can insert own posts"
  on public.posts
  for insert
  to authenticated
  with check (auth.uid() = author_id);

-- Authenticated users can update their own posts
drop policy if exists "Authors can update own posts" on public.posts;
create policy "Authors can update own posts"
  on public.posts
  for update
  to authenticated
  using (auth.uid() = author_id)
  with check (auth.uid() = author_id);

-- Authenticated users can delete their own posts
drop policy if exists "Authors can delete own posts" on public.posts;
create policy "Authors can delete own posts"
  on public.posts
  for delete
  to authenticated
  using (auth.uid() = author_id);
