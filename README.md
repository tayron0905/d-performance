# D-PERFORMANCE

Premium automotive project showcase built with Next.js, TypeScript, Tailwind CSS v4 and Supabase.

## Local development

- Node.js 20.9+
- Copy `.env.example` to `.env.local` and add your Supabase project URL and anon key.
- Run `npm install`, then `npm run dev`.
- Open `http://localhost:3000`.
- Apply `supabase/migrations/0001_initial.sql` in the Supabase SQL editor.

## Deployment

Deploy on a Next.js-compatible host such as Vercel. GitHub Pages cannot run Next.js server features or database-backed routes. Configure the two public Supabase environment variables in the hosting dashboard and apply the SQL migration first.

## Security notes

Never commit environment files, service-role keys, private access codes or credentials. Admin access is determined by the protected `profiles.role` value, not by a client-side flag. The numbered edition claim runs in a database transaction with a row lock to prevent duplicate serial allocation.

## Current implementation

The public landing page, login entry, protected admin overview, Supabase server client and initial RLS-enabled schema are scaffolded. The private guide, access-code redemption and full content-management workflows still require implementation and live Supabase configuration.

## Legal

D-PERFORMANCE is an independent fan/project showcase and is not affiliated with any vehicle manufacturer. Third-party names and marks remain the property of their respective owners.
