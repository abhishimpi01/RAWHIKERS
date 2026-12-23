<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## RawHikers migration
- Keep TanStack file-based routes and the target package versions; source React Router was replaced to retain the supported runtime.
- Keep the fixed demo catalog in src/lib/trek-data.ts and shared presentation in src/components/rawhikers.tsx; enquiry and contact now submit through validated server functions while other pages retain their original data sources.
- Use imported asset pointers for supplied imagery and calculate illustrative departure dates per request, not at module initialization, for SSR compatibility.

## External Supabase
- Preserve generated Supabase clients; use Vite public configuration in browser code and server-only environment access inside authorized server handlers to prevent privileged credentials from reaching the browser.

## CMS database
- Keep CMS content in the connected external Supabase schema; public visibility is enforced with RLS and initial seed rows never replace the static frontend until separately requested.
- Keep roles in protected user_roles and check the caller through is_admin(); this narrowly scoped SECURITY DEFINER boolean is intentionally callable by authenticated users for RLS, with no anonymous execution.
- Keep transactional security regression checks in db/phase1-security.test.sql and read-only source-to-seed integration checks beside the existing tests; never leave test fixtures in the live database.

## Lead submissions
- Keep lead validation in a client-safe schema and privileged saving in server-only helpers called by TanStack server functions; this prevents secrets entering browser bundles.
- Enforce hourly lead limits atomically in database insert triggers, including direct anonymous inserts, to avoid races and server-local counters.
