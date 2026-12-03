# RevStore

RevStore is the Revrica online store for Rev laptops, tablets and other education hardware, powered by ImperialEdtech. It also hosts RevLearn, the school tech audit and the teacher nominations campaign.

Financing is not currently offered. The financing tables and past applications are still in the database, and the admin dashboard shows them read-only.

## Run locally

```bash
npm install
npm run dev
```

## Configuration

Every setting the app reads is listed in `.env.example`. Copy it to
`.env.local` for local development; in production set the same variables in
the host (e.g. Vercel project settings) and redeploy.

Sign-in fails closed: without `ADMIN_PASSWORD` and a 32+ character
`AUTH_SESSION_SECRET`, `/admin` shows "Admin sign-in isn't configured".

## Database (Supabase)

The app reads and writes only from the server, with the secret key
(`NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SECRET_KEY`; the legacy
`SUPABASE_SERVICE_ROLE_KEY` also works). Every table has RLS on with no
policies, so the public publishable/anon key can't reach any data.

Setting up a project, in the Supabase SQL editor:

1. **Rebuilding an existing project only:** `supabase/reset.sql`. Its first
   query lists what will be removed; the rest drops everything in `public`
   (Supabase's own schemas, auth users and storage are not touched).
2. Every file in `supabase/migrations/`, oldest first. On a database that is
   already set up, run only the ones added since. The design notes are at the
   top of `20260928000000_initial_schema.sql`.
3. Optional, to load the legacy applications export:
   ```bash
   node scripts/import-legacy-applications.mjs revrica-applications-2026-08-28.xlsx \
     > supabase/imports/2026-08-28_legacy_applications.sql
   ```
   then run that file. It is one transaction and refuses to run twice.
   `supabase/imports/` is git-ignored because it holds personal data.

Schema changes go in a new file in `supabase/migrations/`. Status lists in
`src/lib/statuses.ts` mirror the CHECK constraints there; change both together.
