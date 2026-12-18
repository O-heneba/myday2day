# My-Day2Day

My-Day2Day is a private, account-based to-do list application. Users can organize
their work into lists, manage individual tasks, and focus on all, open, or
completed items.

## Features

- User registration, login, and logout through Supabase Auth.
- Private, user-specific lists and tasks backed by Supabase.
- Create, edit, complete, and delete tasks.
- Create, rename, and delete lists.
- All, Open, and Done task filters with pagination.
- Responsive interface for desktop and mobile layouts.

## Technology stack

- React 19, TypeScript, and Vite 8.
- TanStack Start, TanStack Router, and TanStack Query.
- Tailwind CSS 4 and Radix UI.
- Supabase Auth and Postgres.
- Nitro's Vercel preset for production deployment.

## Project structure

```text
src/
  integrations/supabase/   Supabase clients and authentication middleware
  lib/                     Task queries, server functions, and shared utilities
  routes/                  Application, authentication, and dashboard routes
  components/              Application and reusable UI components
  test/                    Vitest setup and application tests
drizzle/                   Existing database schema and migrations
supabase/                  Supabase project configuration
vite.config.ts             Vite, TanStack Start, and Vercel configuration
```

## Prerequisites

- Node.js 22.12 or newer.
- npm 10 or newer.
- A Supabase project with the existing application schema and RLS policies.

## Local installation

Clone the GitHub repository, enter the project directory, and install packages:

```sh
git clone <repository-url>
cd <repository-directory>
npm install
```

Create a local `.env` from `.env.example` if you do not already have one. Keep
`.env` private and do not commit it. The Vite configuration loads local
environment variables for server-side development; it uses the public `VITE_`
Supabase settings as fallbacks for the server URL and publishable key.

Start the development server:

```sh
npm run dev
```

The local site is served at the URL printed by Vite (normally
`http://localhost:3000` with the Vercel development runtime).

## Environment configuration

The browser uses these variables:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

The server uses these variables:

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` only if a server-side admin operation is used.

Never prefix a service-role key with `VITE_`; browser-prefixed values are
included in client-side code. `DATABASE_URL` is only needed for Drizzle
database tooling and is not required to run the application.

## Supabase configuration

Use the URL and publishable key from your Supabase project's API settings.
Set the `VITE_` values for the browser and the unprefixed URL and publishable
key for server functions in the deployment environment. Configure Supabase
Auth's allowed site and redirect URLs for localhost and each deployed domain.

The application expects its existing tables, relationships, and owner-scoped
Row Level Security policies to be present in Supabase. Database schema changes
and migrations are not performed automatically by the application.

## Build, checks, and tests

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

To serve a local production build, run `npm run preview`.

## Deploy to Vercel

1. Push the repository to GitHub and import it into Vercel.
2. Use the repository root as the project root. Vercel can use `npm install`
   (or `npm ci` when installing from the generated npm lockfile) and
   `npm run build`.
3. Add the required Supabase environment variables in the Vercel project
   settings for the relevant deployment environments. Add
   `SUPABASE_SERVICE_ROLE_KEY` only if required by server-side admin code.
4. Deploy and add the resulting Vercel URL to Supabase Auth's allowed site and
   redirect URLs.

The Vite configuration uses Nitro's Vercel preset; no editor integration or
additional Vercel adapter package is required.

## Known limitations

- Authentication, task data, and user isolation depend on the configured
  Supabase project and its existing policies.
- Supabase Auth email confirmation, password recovery, and redirect behavior
  depend on the project's Auth settings and email provider.
- A production deployment must be configured with the correct Supabase
  environment variables in Vercel; local `.env` values are not deployed.


For Judges test
**Test Account**

- Application: My-Day2Day
- Email: myday2day.demo@gmail.com 
- Password: Myday2day2026
- Sample list: My Daily Tasks
- Sample data: 2 completed tasks and 3 open tasks.