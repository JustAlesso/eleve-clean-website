-- ÉLEVÉ Clean & Co. database: bookings, quotes, messages, settings, admins.
-- Run in Supabase: Dashboard → SQL Editor → paste this file → Run. Safe to run more than once.

create extension if not exists btree_gist;

-- Who may use the admin dashboard (rows added by the owner, see README)
create table if not exists admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;

-- Editable business settings: 'pricing' and 'schedule' (JSON)
create table if not exists settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  ref text unique not null,
  manage_token text not null,
  status text not null default 'requested' check (status in ('requested', 'confirmed', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  start_at timestamptz not null,
  end_at timestamptz not null,
  -- end of the time this job blocks for its crew, including travel/buffer
  block_end_at timestamptz not null,
  crew int not null default 1,
  customer jsonb not null,            -- name, email, phone, street, city, zip, whatsapp
  service jsonb not null,             -- cleaning type, size, rooms, frequency, extras
  estimate jsonb,                     -- low, high, total (null = custom quote)
  final_price numeric(10, 2),
  access text not null default '',
  notes text not null default '',
  admin_notes text not null default '',
  source text not null default 'web',
  quote_id uuid,
  check (end_at > start_at and block_end_at >= end_at),
  -- the database itself refuses two active jobs for one crew at overlapping times
  constraint no_double_booking exclude using gist (
    crew with =, tstzrange(start_at, block_end_at) with &&
  ) where (status in ('requested', 'confirmed'))
);
create index if not exists bookings_start_idx on bookings (start_at);
create index if not exists bookings_email_idx on bookings (lower(customer ->> 'email'));

create table if not exists quotes (
  id uuid primary key default gen_random_uuid(),
  ref text unique not null,
  status text not null default 'new' check (status in ('new', 'reviewing', 'sent', 'accepted', 'rejected')),
  created_at timestamptz not null default now(),
  request jsonb not null,              -- everything the customer submitted
  lines jsonb not null default '[]',   -- [{label, amount}]
  discount numeric(10, 2) not null default 0,
  valid_until date,
  admin_notes text not null default '',
  booking_id uuid references bookings (id) on delete set null
);
create index if not exists quotes_email_idx on quotes (lower(request ->> 'email'));

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  ref text unique not null,
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  phone text not null default '',
  body text not null,
  callback boolean not null default false,
  handled boolean not null default false
);

-- Security: the public can do nothing directly. Website forms go through the
-- server (service key). Signed-in admins can read and change everything.
alter table admins enable row level security;
alter table settings enable row level security;
alter table bookings enable row level security;
alter table quotes enable row level security;
alter table messages enable row level security;

drop policy if exists "admins read admins" on admins;
create policy "admins read admins" on admins for select using (is_admin());
drop policy if exists "admins all settings" on settings;
create policy "admins all settings" on settings for all using (is_admin()) with check (is_admin());
drop policy if exists "admins all bookings" on bookings;
create policy "admins all bookings" on bookings for all using (is_admin()) with check (is_admin());
drop policy if exists "admins all quotes" on quotes;
create policy "admins all quotes" on quotes for all using (is_admin()) with check (is_admin());
drop policy if exists "admins all messages" on messages;
create policy "admins all messages" on messages for all using (is_admin()) with check (is_admin());
