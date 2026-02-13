-- ─── Resume Sync Schema ───────────────────────────────────────────────────────
-- Run this in your Supabase SQL editor to set up the database.

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── templates ───────────────────────────────────────────────────────────────
create table if not exists templates (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  boxes       jsonb not null default '[]'::jsonb,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- One template per user
create unique index if not exists templates_user_id_idx on templates(user_id);

-- ─── resumes ─────────────────────────────────────────────────────────────────
create table if not exists resumes (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  title       text not null default 'Untitled Resume',
  boxes       jsonb not null default '[]'::jsonb,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists resumes_user_id_idx on resumes(user_id);

-- ─── link_groups ─────────────────────────────────────────────────────────────
create table if not exists link_groups (
  id               uuid primary key default uuid_generate_v4(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  template_box_id  text not null,
  resume_box_map   jsonb not null default '{}'::jsonb,  -- { resumeId: boxId }
  created_at       timestamptz not null default now()
);

create index if not exists link_groups_user_id_idx on link_groups(user_id);
create index if not exists link_groups_template_box_idx on link_groups(template_box_id);

-- ─── RLS Policies ────────────────────────────────────────────────────────────
alter table templates enable row level security;
alter table resumes enable row level security;
alter table link_groups enable row level security;

-- Templates
create policy "Users can manage their own template"
  on templates for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Resumes
create policy "Users can manage their own resumes"
  on resumes for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Link groups
create policy "Users can manage their own link groups"
  on link_groups for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ─── updated_at trigger ──────────────────────────────────────────────────────
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger templates_updated_at
  before update on templates
  for each row execute function update_updated_at();

create trigger resumes_updated_at
  before update on resumes
  for each row execute function update_updated_at();
