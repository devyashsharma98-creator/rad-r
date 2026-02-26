-- Event subscribers table for DJ gig / event email signups
create table if not exists public.event_subscribers (
  id          uuid primary key default gen_random_uuid(),
  email       text not null,
  event_name  text not null default 'DJ Gig',
  source      text default 'cafe-landing',
  created_at  timestamptz not null default now(),
  constraint event_subscribers_email_event_unique unique (email, event_name)
);

-- Enable RLS
alter table public.event_subscribers enable row level security;

-- Allow anyone to insert (anonymous signup)
create policy "Anyone can subscribe to events"
  on public.event_subscribers
  for insert
  to anon, authenticated
  with check (true);

-- Only authenticated admins can read subscribers
create policy "Admins can view subscribers"
  on public.event_subscribers
  for select
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid()
      and profiles.role in ('admin', 'owner')
    )
  );
