# D-PERFORMANCE

Premium automotive project showcase built with Next.js 15, TypeScript, Tailwind CSS v4 and Supabase.

## Included features

- Responsive German-language black / anthracite / gold public website.
- Published vehicle projects loaded from Supabase, with admin create, edit, publish and delete controls.
- Limited edition management and real-time availability display.
- Transactional edition claims with row locking and unique serial numbers.
- Member registration and login using Supabase Auth.
- One-time owner access codes generated with cryptographic randomness; only SHA-256 hashes are stored.
- Private build guides protected by Supabase Row Level Security.
- Private PDF/image attachments with short-lived signed download links.
- Admin blacklist controls and public website settings.
- GitHub Actions checks for typecheck, unit tests, lint and production build.

## Local development

Requirements: Node.js 20.9+.

1. Copy `.env.example` to `.env.local`.
2. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from your Supabase project.
3. Run `npm install`.
4. Run `npm run dev` and open `http://localhost:3000`.

## Supabase setup

1. Create a Supabase project.
2. Open **SQL Editor** and run migrations in order:
   - `supabase/migrations/0001_initial.sql`
   - `supabase/migrations/0002_admin_workflows.sql`
3. In **Authentication → URL Configuration**, set the local and production site URLs and allowed redirect URLs.
4. Register your account at `/login` after the site is configured.
5. Find the new account UUID in **Authentication → Users**.
6. Promote only your own trusted account to administrator by running the following SQL with that UUID:

```sql
update public.profiles
set role = 'admin'
where id = 'YOUR_AUTH_USER_UUID';
```

The migration creates the public `project-media` bucket and private `private-guides` bucket. The admin upload form accepts PDF, JPEG, PNG and WebP files up to 15 MB. Owner access codes are attached to a specific guide and can be redeemed once at `/redeem`.

## Deployment

Deploy the repository on Vercel (or another host that supports Next.js server rendering). Import the GitHub repository and add these environment variables in the hosting dashboard:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Apply both SQL migrations to the production Supabase project and configure the production site URL in Supabase Auth. Never put a Supabase service-role key in the browser or commit it to GitHub. GitHub Pages is not suitable because the application uses server actions, API routes and Supabase sessions.

## Verification

Run locally:

```bash
npm run typecheck
npm run test
npm run lint
npm run build
```

GitHub Actions runs the same checks for pushes to `main` and pull requests. A green run should be confirmed in the repository's **Actions** tab before treating the build as verified.

## Security notes

- Admin permissions are checked server-side using the `profiles.role` value.
- Supabase Row Level Security protects private tables and guide storage.
- Edition allocation is serialized in a database transaction to prevent duplicate serial numbers.
- Access codes are cryptographically random, stored only as SHA-256 hashes, and revealed once through a short-lived HttpOnly cookie.
- Never commit environment files, private codes, credentials or service-role keys.

## Legal

D-PERFORMANCE is an independent fan/project showcase and is not affiliated with any vehicle manufacturer. Third-party names and marks remain the property of their respective owners. Verify applicable legal, privacy and consumer requirements before launching publicly.
