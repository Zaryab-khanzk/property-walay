-- Meetings: stores scheduled meeting requests between users and property dealers
create table if not exists public.properties (
  our_id uuid primary key default gen_random_uuid(),
  source text not null check (source in ('graana', 'lamudi', 'zameen')),
  source_id text not null,
  source_human_id text,
  title text,
  prop_type text,
  prop_subtype text,
  area_size numeric,
  area_unit text,
  beds integer,
  baths integer,
  area_name text,
  link text,
  images jsonb,
  poc_name text,
  poc_number text,
  latitude numeric,
  longitude numeric,
  current_price numeric,
  currency text,
  listing_type text check (listing_type is null or listing_type in ('rent', 'sale')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_price_change_at timestamptz
);

create unique index if not exists ux_properties_source_sourceid
  on public.properties (source, source_id);

create index if not exists idx_properties_updated_at
  on public.properties (updated_at desc);

create index if not exists idx_properties_listing_type
  on public.properties (listing_type);

alter table public.properties enable row level security;

drop policy if exists "properties readable by authenticated"
  on public.properties;
create policy "properties readable by authenticated"
  on public.properties
  for select
  to authenticated
  using (true);

create table if not exists public.meetings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  property_id uuid not null references public.properties(our_id) on delete cascade,
  status text not null default 'pending',
  message text,
  webhook_response jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_meetings_user
  on public.meetings (user_id, created_at desc);

create index if not exists idx_meetings_property
  on public.meetings (property_id);

alter table public.meetings enable row level security;

create policy "meetings owner read" on public.meetings
  for select
  using (auth.uid() = user_id);

create policy "meetings owner insert" on public.meetings
  for insert
  with check (auth.uid() = user_id);

create policy "meetings owner update" on public.meetings
  for update
  using (auth.uid() = user_id);

create policy "meetings owner delete" on public.meetings
  for delete
  using (auth.uid() = user_id);
