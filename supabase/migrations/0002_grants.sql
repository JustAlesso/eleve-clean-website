-- Newer Supabase projects no longer give the API roles access to tables created in SQL.
-- Row Level Security (set up in 0001) still decides which rows each role can see:
--   service_role: the website's server, full access (never sent to browsers)
--   authenticated: signed-in users; the admin-only policies let only admins in
--   anon: visitors' browsers; gets nothing, public actions go through the server
-- Safe to run more than once.
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on table admins, settings, bookings, quotes, messages to service_role;
grant select, insert, update, delete on table admins, settings, bookings, quotes, messages to authenticated;
grant execute on function public.is_admin() to authenticated, service_role;
