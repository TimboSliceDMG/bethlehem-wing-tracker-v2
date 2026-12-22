-- Bethlehem Wing Tracker V2 - Supabase Postgres Schema & RLS Policies
-- Follows Supabase Postgres best practices: RLS enabled on all exposed tables,
-- explicit TO anon, authenticated clauses (never deprecated auth.role()),
-- strict CHECK constraints, and indexes on query paths.

create table if not exists public.community_reviews (
  id uuid primary key default gen_random_uuid(),
  spot_id text not null check (char_length(spot_id) between 1 and 80),
  author text not null default 'Local Wing Scout' check (char_length(author) between 1 and 40),
  crispiness numeric(3, 1) not null check (crispiness >= 1 and crispiness <= 10),
  sauce_heat numeric(3, 1) not null check (sauce_heat >= 1 and sauce_heat <= 10),
  value_score numeric(3, 1) not null check (value_score >= 1 and value_score <= 10),
  heat_level smallint check (heat_level is null or (heat_level >= 1 and heat_level <= 5)),
  checklist jsonb,
  favorite_sauce text not null default 'Classic Buffalo' check (char_length(favorite_sauce) <= 60),
  style text not null default 'Bone-In' check (char_length(style) <= 30),
  note text not null default '' check (char_length(note) <= 280),
  photo_url text check (photo_url is null or char_length(photo_url) <= 180000),
  created_at timestamptz not null default now()
);

create index if not exists idx_community_reviews_spot_created
  on public.community_reviews (spot_id, created_at desc);

create index if not exists idx_community_reviews_created
  on public.community_reviews (created_at desc);

alter table public.community_reviews enable row level security;

-- Public read access for all community wing reviews
create policy "Public read community reviews"
  on public.community_reviews
  for select
  to anon, authenticated
  using (true);

-- Public insert with field constraints enforced by table CHECK rules
create policy "Public insert community reviews"
  on public.community_reviews
  for insert
  to anon, authenticated
  with check (
    char_length(spot_id) between 1 and 80
    and crispiness between 1 and 10
    and sauce_heat between 1 and 10
    and value_score between 1 and 10
  );

-- Partner / Verified Spot metadata (public read-only; owner updates via service role / dashboard)
create table if not exists public.partner_spots (
  spot_id text primary key,
  verified_partner boolean not null default false,
  featured_deal boolean not null default false,
  featured_deal_text text not null default '',
  order_url text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.partner_spots enable row level security;

create policy "Public read partner spots"
  on public.partner_spots
  for select
  to anon, authenticated
  using (true);

-- Explicit Data API grants (required alongside RLS policies)
grant usage on schema public to anon, authenticated;
grant select, insert on table public.community_reviews to anon, authenticated;
grant select on table public.partner_spots to anon, authenticated;
