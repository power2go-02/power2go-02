-- Authenticated users may access only their own rows through the RLS policies.
grant select, update on table public.profiles to authenticated;
grant select, insert, update, delete on table public.addresses to authenticated;
