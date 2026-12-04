-- Payments for bookings: card payments through Stripe, plus cash/check the owner records.
-- Run in Supabase: Dashboard → SQL Editor → paste this file → Run. Safe to run more than once.
create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  booking_id uuid not null references bookings (id) on delete cascade,
  kind text not null check (kind in ('deposit', 'balance', 'manual')),
  method text not null default 'card' check (method in ('card', 'cash', 'check', 'other')),
  amount numeric(10, 2) not null check (amount > 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'expired')),
  stripe_session_id text unique,
  stripe_payment_intent text,
  checkout_url text,
  paid_at timestamptz,
  note text not null default ''
);
create index if not exists payments_booking_idx on payments (booking_id);

alter table payments enable row level security;
-- The owner can see every payment, and record or remove cash/check payments.
-- Card payments are only ever written by the server after Stripe confirms them.
drop policy if exists "admins read payments" on payments;
create policy "admins read payments" on payments for select to authenticated using (is_admin());
drop policy if exists "admins record manual payments" on payments;
create policy "admins record manual payments" on payments for insert to authenticated
  with check (is_admin() and method <> 'card' and kind = 'manual' and status = 'paid' and stripe_session_id is null);
drop policy if exists "admins remove manual payments" on payments;
create policy "admins remove manual payments" on payments for delete to authenticated using (is_admin() and method <> 'card');

grant select, insert, delete on table payments to authenticated;
grant select, insert, update on table payments to service_role;
