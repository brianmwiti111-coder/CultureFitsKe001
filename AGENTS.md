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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Keep the TanStack Router shell and route-specific storefront pages; this preserves supported SSR and shareable catalog URLs.
- Use Cloud Auth and separate protected user_roles, with owner-only profiles; user-editable metadata must never grant admin access.
- Reserve stock and recompute order prices in one database transaction; browser prices and concurrent checkout must not alter totals or oversell stock.
- Centralize catalog defaults and pure validation in store-rules; customer and owner screens must use the same rules.
- Read current item types from the owner-managed catalog, retaining code defaults only as legacy fallbacks; this keeps selectors and new-product prices consistent without code edits.
- Uploaded product photos live in the private product-photos bucket as paths in products.photos and are signed server-side; public buckets are blocked on this project.
