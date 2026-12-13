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
- HEI and carbon math live only in src/lib/engine.ts and src/lib/carbon-engine.ts (pure, UI-free) — spec requires deterministic engines.
- Guidance: AI via server fn getClimateAdvice; any AI error, invalid/forbidden output, offline or 20s client wait falls back to src/lib/fallback-advice.ts (pure, runs in browser) and is labelled rule-based.
- Shared per-cell session scenarios live in ScenarioProvider around the root Outlet; this preserves selections and interventions across navigation without persisting demo sessions.
- computeCellCarbon compares proposed physical quantities against immutable baseline quantities; all material math stays in carbon-engine.ts.
- scenario.ts consumes engines for district aggregates, deterministic queries and exports so pages share the same calculated facts.
- Studio presentation lives in src/components/studio; route files own URL and page metadata only.
