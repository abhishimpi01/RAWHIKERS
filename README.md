# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS

## External Supabase connection

RawHikers uses the connected external project `rawhikers.india`, ref
`npssgwrvogdrizbrgsik`. It does not use Lovable Cloud.

Import the generated browser client from `@/integrations/supabase/client`.
Its project URL and publishable key are public configuration; preserve the
generated files rather than editing them manually. Vite browser configuration
is available through `import.meta.env` as `VITE_SUPABASE_URL`,
`VITE_SUPABASE_PUBLISHABLE_KEY`, and `VITE_SUPABASE_PROJECT_ID`.
`VITE_SUPABASE_ANON_KEY` is also provided as a compatibility alias.

For future server functions, read `SUPABASE_URL` and
`SUPABASE_PUBLISHABLE_KEY` from `process.env` inside the handler. The generated
auth middleware provides a caller-scoped client. Privileged operations must
authorize the caller before loading `@/integrations/supabase/client.server`
inside the handler. `SUPABASE_SERVICE_ROLE_KEY` is server-only and must never
use a `VITE_` prefix or be returned to the browser. No privileged operation is
needed for this connection check.

Run the normal suite with `bun run test --maxWorkers=2`. Run the read-only live
check with:

```sh
RUN_SUPABASE_CONNECTION_TEST=1 bun run test src/test/supabase-connection.test.ts --maxWorkers=2
```

The live checks use the actual generated SDK client for Storage and request a
deliberately absent relation from the database gateway. The expected `404` /
`PGRST205` confirms gateway communication, not access to application tables.
No tables, records, accounts, or buckets are created. An empty anonymous bucket
listing does not prove that private buckets are absent. Existing pages and
static trek data remain independent of Supabase until explicitly migrated.
