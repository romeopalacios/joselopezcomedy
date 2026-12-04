begin;

create table public.show_admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create table public.shows (
  id uuid primary key default gen_random_uuid(),
  show_date date not null,
  city text not null check (char_length(trim(city)) between 1 and 120),
  venue text not null check (char_length(trim(venue)) between 1 and 160),
  tickets text not null check (
    char_length(tickets) <= 2048 and tickets ~* '^https?://[^[:space:]]+$'
  )
);

alter table public.show_admins enable row level security;
alter table public.shows enable row level security;

revoke all on public.show_admins, public.shows from anon, authenticated;
grant select on public.show_admins to authenticated;
grant select on public.shows to anon, authenticated;
grant insert, delete on public.shows to authenticated;

create policy "Admins can see their own access" on public.show_admins
  for select to authenticated using (user_id = (select auth.uid()));

create policy "Anyone can read shows" on public.shows
  for select to anon, authenticated using (true);

create policy "Admins can add shows" on public.shows
  for insert to authenticated with check (
    exists (select 1 from public.show_admins where user_id = (select auth.uid()))
  );

create policy "Admins can delete shows" on public.shows
  for delete to authenticated using (
    exists (select 1 from public.show_admins where user_id = (select auth.uid()))
  );

commit;
