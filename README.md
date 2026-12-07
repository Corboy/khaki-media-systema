# Khaki Business Management System (KBMS)

An internal administration dashboard for Khaki's studio, timber and transport operations. It has separate areas for studio bookings and clients, timber inventory and orders, and transport vehicles, drivers and income; shared screens cover reporting and account settings.

## Run locally

Use Node.js 22.12+ and npm. Create `.env.local` from `.env.example` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to a development Supabase project. Only the public anon key belongs in a frontend environment variable. Review the checked-in migrations in `supabase/migrations/` before provisioning development data, and use authorized test accounts to try role-gated pages.

```sh
npm ci
npm run dev
```

Open the URL Vite prints. Sign in first, then use the module switcher or navigation for a module your test account can access.

## Project structure

- `src/pages/`: sign-in, business modules, reports and administration.
- `src/context/` and `src/config/`: authorization and Supabase client configuration.
- `src/services/`: data access used by the business screens.
- `supabase/migrations/`: schema changes; review access controls before using any real records.

Run `npm run lint` and `npm run build` (TypeScript plus Vite). `npm run preview` serves the production build locally. This is an internal app: verify account roles and access controls in a development instance before making any externally reachable deployment.
