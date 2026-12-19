-- Server-only settings for connected services (e.g. the Strava refresh token).
-- RLS on with no policies: only the service role (used server-side) can read or write.
create table if not exists public.integrations (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.integrations enable row level security;
revoke all on public.integrations from anon, authenticated;
