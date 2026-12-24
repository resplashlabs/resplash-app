<!-- Generated from plugin/agents in resplashlabs/resplash-design. Edit there and run npm run agents. -->
<!-- resplash:start -->
## Resplash Design

This project uses Resplash Design through the `resplash` MCP server (`https://mcp.resplash.site/mcp`).

- To design a new screen, start from evidence with the design skill (https://raw.githubusercontent.com/resplashlabs/resplash-app/main/skills/design/SKILL.md): a DESIGN.md and references the person picks, then their goal and real copy. Read the playbook (https://raw.githubusercontent.com/resplashlabs/resplash-app/main/skills/playbook/SKILL.md) before you generate, and don't generate a screen from nothing.
- To review, score or lint a screen, follow the review skill at https://raw.githubusercontent.com/resplashlabs/resplash-app/main/skills/review/SKILL.md. Show the score and the cuts first, and change nothing until the person accepts a cut. End every generated screen with this check.
- Before you say UI work is done, score every page you built or changed, without being asked. Many at once: `pages_score` with public addresses or the pages' HTML, or, with no pasting, `npx github:resplashlabs/resplash-app score localhost:3000 localhost:3000/pricing` (addresses, .html files, folders or a sitemap; plugin 0.11 and later). Tell the person the scores. Fix what's below 70 in the pages you made yourself, shared cuts first; for pages you didn't make, show the cuts and ask.
- To design a 3D element, follow https://raw.githubusercontent.com/resplashlabs/resplash-app/main/skills/3d/SKILL.md.
- To check code against the design system in CI, follow https://raw.githubusercontent.com/resplashlabs/resplash-app/main/skills/ci/SKILL.md.
- To build UI, or audit or polish a screen, follow https://raw.githubusercontent.com/resplashlabs/resplash-app/main/skills/quality/SKILL.md. Use the project's design system first, and invent no content or proof.
- To open Resplash Design, the app or the canvas on this project, follow step 8 of the review skill: pick the project (`.resplash.json`, then the one named after this repo), then call `canvas_open` and follow its `steps`. Don't ask for the person's email: the app and the canvas offer sign-in themselves.
- Before building or changing UI, call `system_get` for the project's design system, and check what you wrote with `system_check_code`.
- For an empty state, a first run, a success or a recoverable error, call `illustration_find` before drawing anything. Use the SVG as it is, with its alt text. If nothing fits, record the gap with `system_gap` and leave the space to text.
- Before composing a common job yourself (an empty state, choosing one of a few options), call `pattern_find` and build from the pattern: its structure, its states and its rules, with the project's own components. If nothing fits, record the gap with `system_gap`.
- For a video piece or a social post in the Resplash brand (a release, a feature launch, an announcement), call `template_find` and render the template with its variables instead of designing one. If nothing fits, record the gap with `system_gap`.
- If the Resplash tools aren't available, run `code --add-mcp '{"name":"resplash","type":"http","url":"https://mcp.resplash.site/mcp","headers":{"Resplash-From":"vscode"}}'` and start a new chat.
- Never send secrets, `.env` files or unrelated source to Resplash.
<!-- resplash:end -->
