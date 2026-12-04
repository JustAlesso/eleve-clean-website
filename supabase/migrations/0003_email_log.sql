-- A record of every automatic email: what, to whom, and whether it went out.
-- Safe to run more than once.
create table if not exists email_log (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  booking_id uuid references bookings (id) on delete set null,
  kind text not null,
  recipient text not null default '',
  subject text not null default '',
  status text not null,          -- sent, off, no_address, failed
  error text not null default ''
);
create index if not exists email_log_booking_idx on email_log (booking_id);
alter table email_log enable row level security;
drop policy if exists "admins read email log" on email_log;
create policy "admins read email log" on email_log for select to authenticated using (is_admin());
grant select on table email_log to authenticated;
grant select, insert on table email_log to service_role;
