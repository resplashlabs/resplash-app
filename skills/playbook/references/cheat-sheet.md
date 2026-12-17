# Cheat sheet

## Commands

| Command | What it does |
| --- | --- |
| `/resplash:design` | Starts a screen from evidence: a DESIGN.md (from the person's file, a site or a screenshot) and two to five references they pick, plus the goal and real copy. Refuses to generate from nothing. |
| `/resplash:review [path or URL]` | Scores a screen out of 100 and lists the cuts. The check at the end of every generation. |
| `/resplash:critique` | Names what weakens the screen most, fixes the worst of it as a new version. |
| `/resplash:polish` | Tightens rhythm, alignment, states and copy without changing the idea. |
| `/resplash:bolder` | More contrast in the hierarchy: one bigger idea, fewer competing ones. |
| `/resplash:quieter` | Less: fewer accents, less weight, more room. |
| `/resplash:app` | Installs or updates the Resplash Design app in Claude. |
| `/resplash:ci` | Sets up `resplash check` on every pull request. |

Each steering command saves a new version with a one-line rationale. Compare and restore versions in the app.

## Tools, in the order a design session uses them

1. `project_list`, `project_create`
2. `design_md_save` (the person's own DESIGN.md) or `design_md_extract` (from a site's CSS or a screenshot), then `design_md_get`
3. `reference_add` (the ones the person picks)
4. `design_start` (goal and copy), `design_brief` before each generation
5. `frame_put`, then `gate_run`
6. `comments_list` before each change; `comment_resolve` with the version that fixed it
7. `frame_versions`, `frame_restore`, `frame_export`
8. `preview_set` for the local dev server, after the person agrees
9. `canvas_open` to show it all

## CLAUDE.md

`npx github:resplashlabs/resplash-app claude-md` shows the Resplash block and asks before adding it to `CLAUDE.md`. `--remove` takes it out again.
