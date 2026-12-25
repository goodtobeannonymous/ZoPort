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

## Project rules

- All site copy and project facts live in `src/lib/content.ts`; pages and the résumé PDF generator read from it, so text is never duplicated in components. Why: one edit keeps the site and both PDFs in sync.
- Résumé PDFs in `public/resume/` are generated, not hand-edited: run `bun scripts/resume/build-html.ts && python3 scripts/resume/build-pdf.py` after changing content. Why: the downloads must match the site.
- Page sections are components in `src/components/site/`; routes only compose them and set `head()`. Why: keeps the two routes thin and sections reusable.
- The site is dark-only: palette tokens sit in `:root` in `src/styles.css` with no light theme. Why: the cinematic look depends on a dark ground.
