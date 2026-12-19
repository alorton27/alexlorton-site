# Supabase: Study content

Project: **alexlorton-site** (ref `xykbrtumxpsztrawckin`, us-east-1)
URL: `https://xykbrtumxpsztrawckin.supabase.co`

- `migrations/20261219000000_site_content.sql` is applied: table `site_content`, RLS on,
  public read, no public writes.
- Seeded rows: `study` (production) and `study-beta` (previews/staging), both from
  `content/site-content.json`. Reset one with `npm run seed:content -- --force`.

## Vercel environment variables

| Name | Value | Environments |
|---|---|---|
| `SUPABASE_URL` | `https://xykbrtumxpsztrawckin.supabase.co` | All |
| `SUPABASE_SERVICE_ROLE_KEY` | Secret key from Supabase → Project Settings → API Keys (mark it Sensitive) | All |
| `SUPABASE_ANON_KEY` | Publishable key (`sb_publishable_…`), optional | All |
| `SITE_CONTENT_ROW` | `study` | Production |
| `SITE_CONTENT_ROW` | `study-beta` | Preview |

Never prefix these with `NEXT_PUBLIC_`; they are read only on the server.
