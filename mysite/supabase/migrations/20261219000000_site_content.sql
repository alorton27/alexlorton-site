-- Study content: one row per site (id 'study' for production, e.g. 'study-beta' for staging).
create table if not exists public.site_content (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;

-- Anyone may read the content (it's what the public site shows).
drop policy if exists "site_content is publicly readable" on public.site_content;
create policy "site_content is publicly readable"
  on public.site_content for select
  to anon, authenticated
  using (true);

-- No insert/update/delete policies: only the service role (used by the
-- Next.js /api/site-content route after checking the admin session) can write.
revoke insert, update, delete, truncate on public.site_content from anon, authenticated;
