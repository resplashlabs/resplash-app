---
name: review
description: Score a page or screen with Resplash Design and list the cuts that would lift it. Use when someone runs /resplash:review, asks Resplash to review, score, lint or check a page, screen or component, or asks whether a screen passes the gate or drifts from the project's design system.
license: MIT
---

# Resplash Design review

`/resplash:review [path or URL]` scores one screen out of 100 through the Resplash connector. It gives a score per gate (Hierarchy, Type, Originality, Proof, and System when the project's design system is attached) and the cuts that would lift the score, each with the points it is worth. 70 passes.

The scoring runs on the Resplash server. This skill gathers the screen's HTML, sends it, shows the result and changes code only when the person says so.

## Rules

- **Change nothing until the person accepts a cut.** Show the score and the cuts first, then wait.
- **Score what the browser gets.** The gate reads rendered HTML with its CSS, not JSX or templates.
- **Report the server's numbers as they come back.** Don't add gates or reasons the result doesn't contain. References are only the ones `gate_run` returns or the person picks.
- **Send only the screen.** Never send secrets, `.env` files or unrelated source.

## 1. Find the workspace

Each computer keeps one Resplash workspace id in `~/.resplash/workspace`. It holds a single line, `anon_` followed by a UUID.

- If the file exists, use that id as `anonId` in every Resplash tool call.
- If it doesn't, create a UUID v4, write `anon_<uuid>` to that file, and use it.

Call `account_status` with that id. If the person is signed in, say so in one line. If not, saving this review needs their Resplash account, so ask them to sign in the way this app offers it: in Claude Code, `/mcp`, then Resplash, then Authenticate; in Codex, `codex mcp login resplash`; in Claude, the Connect card that shows up. It takes an email address and a link, no password. When they'd rather not, score the page with `pages_score`, which saves nothing, and give them the cuts here.

If the Resplash tools aren't available, the connector is missing. Tell the person to add it and start a new session: in Claude Code, `claude mcp add --transport http resplash https://mcp.resplash.site/mcp`; in Codex, `codex mcp add resplash --url https://mcp.resplash.site/mcp`.

## 2. Get the screen's HTML

Take the argument:

| Argument | What to do |
| --- | --- |
| `http://` or `https://` URL | Fetch it with `curl -sL`. |
| `.html` file | Read the file. |
| Component or page source (`.tsx`, `.jsx`, `.vue`, `.svelte`, `.astro`) | Find the route that renders it and fetch that route from the running dev server. If no dev server is running, ask the person to start it, or start it yourself if they agree, then fetch. |
| Nothing | Use the page the person is working on. If that isn't clear, ask which one. |

Inline the page's stylesheets: fetch each `<link rel="stylesheet">` that the dev server or site serves and put its CSS in a `<style>` block. Keep the result under 500 KB; if it's bigger, drop images' data URIs first, then unused CSS.

**States and widths.** When you can drive the page in a browser (Playwright, Chrome, or the dev server with a headless browser), score the screen as a set instead of one render:

1. Get the script with `frame_capture_script`.
2. For each width (375, 768 and 1280 by default) and each state the screen has (default, hover and focus on the main action, and for anything that shows data: empty, error and loading), put the page in that state, run the script, and keep what it returns.
3. Send them together as `frame_put`'s `states`, each with its `name`, `width`, `html` and `metrics`. Add `notes` for behaviour a still can't show ("the total follows the plan you choose").

`gate_run` then scores each state, names the worst one, and flags data views with no empty, error or loading state. If you can't drive a browser, send the one render as `html`, as before.

## Several pages at once

For more than one page, or a check at the end of a task, don't save each as a frame. Score them together:

| The pages are | Do this |
| --- | --- |
| Public | `pages_score` with `urls`, up to 20 a call. The server reads each page and its stylesheets. |
| On this computer, or a dev server | `npx github:resplashlabs/resplash-app score localhost:3000 localhost:3000/pricing`, or a folder of built pages, or a `sitemap.xml`. It reads them here, so nothing is pasted (plugin 0.11 and later; `--json` for the full answer). Before 0.11, or when it can't run, send `pages_score` the pages' HTML as `pages`. |
| Behind a sign-in, or drawn in the browser | Capture each with `frame_capture_script` and send the HTML as `pages`. |

Pass `projectId` so the design system counts. Nothing is saved. Show a line per page, lowest first, then the shared cuts: a cut on several pages is usually one fix in the layout, so offer those first. Use `frame_put` and `gate_run` instead for a screen the person wants to review, compare or keep a history of.

## 3. Connect the design system (first run per project)

Skip this step if `system_source_list` shows the project already has a source of truth.

1. **Ask for the source of truth first.** "Where does your design system's source of truth live?": Figma, a tokens file (Tokens Studio, Style Dictionary or DTCG), Storybook, this repo, your own design-system MCP server, an npm package, a live site, or a docs tool (Zeroheight, Supernova, Knapsack). If they don't know, look in the repo for `tokens.css`, `globals.css`, a Tailwind config, a tokens JSON or `components/ui`, and suggest the repo.
2. **Fetch it with their own access** and send it with `system_source_add` (role `truth`). Call it without `content` to get the steps for that kind; for Figma it returns a script to run with their Figma connector. Send several files of one source as `parts`. Pass the house rules from a design or contributing doc as `rules`. Never ask for passwords or API keys.
3. **Say what was read**: tokens, components, themes, and anything in `notRead`.
4. **Offer more sources**, compared with the truth: "Connect another source?" Each goes in as role `compare`. Then run `system_drift` and show where they disagree, using each item's `says` line.

The System gate scores against the source of truth. If a team only has a tokens.css to paste, `system_set` still works.

## 3b. Link platforms (Code Connect)

When the project ships on more than one platform, or has Figma beside the code, offer to link them once the system is connected.

1. Collect candidates the sources don't cover: routes (the Next.js `app` directory, React Navigation screens, Flutter routes) as `kind: page`, and components on a platform no source reads, each with its `platform` (web, react-native, flutter, ios, android) and `ref` (the path).
2. Call `link_propose` with them. Show each proposal with its members and evidence, and ask which to confirm. Call `link_confirm` or `link_reject` only on the person's answer.
3. Group confirmed pages into flows with `link_flow_save` when the person names one (sign-up, checkout).
4. If their Figma plan has Code Connect (Organization or Enterprise), `link_export` gives a `*.figma.tsx` file per component; write each next to its component and tell them to run `npx figma connect publish`.

When you build a screen later, use `link_list` with the component's name to pick the right one on each platform.

## 3c. Build with the system

When you build or change a screen in a project with a connected system (the quality skill, `/resplash:quality`, covers the direction, the defaults to leave out and the last pass):

- Read it first: `system_get` with `what: overview`, then `components`, `component` (with `platform`) and `tokens` as you need them. Use only what it returns.
- If the screen needs something the system doesn't have, don't make a look-alike. Record it with `system_gap` (`action: add`, with the need, where it's needed and the nearest component), tell the person, and use the nearest component meanwhile.
- Before you call the work done, send every file you changed to `system_check_code` and fix each finding, or add `resplash-ignore <rule>: <reason>` where the person agrees it's an exception.
- For an email, send the HTML to `email_check` with the project. Pass `fix: true` to move off-system colours to the nearest token, and say whether it's transactional (a sign-in link, a receipt) so it isn't asked for an unsubscribe link.

## 4. Score

1. Call `project_list`. Use the project from `.resplash.json` (`projectId`) if there is one, or the project named after this repository (its folder name), or create it with `project_create`.
2. Call `frame_put` with the HTML. Name it after the route or file. To score a frame you sent before, pass its `frameId` so it becomes a new version and the history stays together, with a one-line `summary` of what you changed.
3. Call `gate_run` on the frame.

Remember the project and frame ids for the rest of the session.

## 5. Show the result

Lead with the score and whether it passes, then the gates, then the cuts:

```
64 · below 70, needs a cut
Hierarchy 86 · Type 78 · Originality 52 · Proof 41 · System 92

1. Purple-to-blue gradient behind the hero  +9
2. "Trusted by 10,000+ teams" with no evidence  +7
3. Three identical icon cards  +6
```

Under the cuts, list `accessibility`: each fault with its WCAG criterion, who it stops and the fix, then the checks that need a person. Faults don't change the score, so say them even when the page passes, and never call a page accessible because nothing was found. Fix faults in the source like cuts, on the person's yes.

Use the cut titles and points exactly as `gate_run` returns them. If it returned `references`, list them under the cuts (source and title, linked) and say which cut each one bears on. Then ask which cuts to accept.

## 5a. Map the flow and compare options

- **Map.** `canvas_map` returns every frame grouped by flow, step by step, each with its score, its states, drift and notes. Frames in no flow come under `unplaced`. Use it to say which step of a flow is weakest, and in which state. In the app, the person opens it with Map (M).
- **Options.** When there are two to four real ways to solve a screen, put each up as a frame, then call `options_compare` with the question they answer and, for each one, the assumption it rests on and the tradeoff it makes. Make the options differ in the flow, not only in the layout. Each option is scored.
- **Choosing.** The person chooses in the app or tells you. Call `options_choose` only with their choice and their reason; the other options are archived with it.
- **Before you change a flow,** read `decisions_list` and don't bring back an option the team turned down.

## 5c. Comments, change notes, sign-off and house rules

- **Comments.** People pin comments to elements in the app. Before you change a screen, read `comments_list` for it. Make what each comment asks in the source, then answer in its thread with `comment_add` (`parentId`, and your `agentName`): say what you changed and in which version. Then close it with `comment_resolve`, with a short note. Comments that @-mention you are meant for you.
- **Change notes.** A quick edit in the app (a text edit, a token swap, a spacing step) saves a new version and leaves a change note. `changes_list` gives each one as a markdown patch. Make the same change in the source with the system's own token or step, then call `change_applied` with where you made it.
- **Your changes are reviewed.** A new version you save with `frameId` waits for the person: the app shows it next to the version before it, with what changed outlined and both scores, and they keep one. Tell them it's there to review. Before you build on that frame, read `review` in `frame_get`: `pending` means they haven't chosen; `reverted` means they kept the version before, which is now the latest version, so work from it and don't bring the change back unasked. Call `frame_review` only with their own choice.
- **Sign-off.** Only a person signs off a frame, in the app or by telling you; then call `frame_signoff`. A new version needs a new sign-off. With `requireSignoff` in `.resplash.json`, CI fails a change to a linked page whose frame isn't signed off.
- **House rules from repeated fixes.** When `rule_suggestions` has an entry, the team has fixed the same cut by hand three times. Offer it in their words ("You've fixed this by hand 3 times. Make it a house rule?"), and call `rule_adopt` only on a yes.

## 5b. References from the person's own sources

When the person asks for references, or a cut would land better next to how others solved it, look for a design-reference connector in this session: Mobbin, 21st.dev, Refero, or another one they added. Search it for screens like this one (the product type, the screen, the pattern the cut is about). Use their account and plan; never ask for a password or key.

Show the best few results with their source, and attach only the ones the person picks with `reference_add`: `source`, `title`, the reference's own `url`, the preview `imageUrl` and its `expiresAt` when the source gives one (Mobbin image links last 30 days), and a one-line `note` on why it fits. Pass `frameId` for this screen, or leave it out for the whole project. Links the person pastes work the same way, with `source: "Link"`.

If no such connector is there, say which ones work and that they add them in their own Claude or Codex, or offer to use links they paste.

## 6. Accept cuts

For each cut the person accepts:

1. Call `cut_apply`.
2. If it returns `applied: true`, its fixed HTML shows what to change. Make the same change in the project's source, not in the HTML copy.
3. If it returns `applied: false`, it says what a person needs to decide. Ask, then edit the source.

When the edits are done, fetch the page again, send it with the same `frameId`, and run `gate_run` once more. Report the new score next to the old one.

## 8. Open the canvas

The end of setup on every surface, and how the person sees a project. Do it once, at the end of the first review in a repo, and whenever the person asks to open Resplash, the app or the canvas.

1. **Pick the project.** Use `projectId` from `.resplash.json` at the repo root if that project is in `project_list`. Otherwise use the project named after this repository (its folder name). If there's none, make it with `project_create` under that name.
2. **Look for the installed app.** On a Mac, list `~/Applications/Claude Apps`: the Resplash Design app is installed if it's there. Elsewhere, assume it isn't.
3. **Call `canvas_open`** with the workspace id, the `projectId` and `installedApp`. It records the project as the one Resplash apps on this workspace switch to, and says where to open it. `open` is `app` only when a copy of the app that can switch projects has opened this same workspace, which means it's signed in to the same Resplash account. Otherwise it's `browser`, even when the agent is signed in: the app may have skipped sign-in or use another account.
4. **Follow its `steps`.** In an agent app with a browser beside the chat (Codex, Claude Code on desktop, Antigravity, Cursor), show `url` as a clickable link and run nothing: clicking it opens the canvas in a tab beside the chat, where the person is working. Elsewhere, ask before you run the command that opens the app or the browser. If `say` isn't empty, tell the person in one line, in your own words. When `update` is true, the app on this computer is too old to switch projects: offer to update it as the steps say, and open the canvas meanwhile. Don't promise the app will show the project.

The app and the canvas ask for a sign-in themselves when they need one. Don't ask for the person's email for it. The canvas link works once, for 10 minutes; call `canvas_open` again for a fresh one.

## 7. When something fails

| Error | What to say |
| --- | --- |
| `invalid_input` on `html` | The page is too large or empty. Trim it as in step 2 and try once more. |
| `not_found` on a project or frame | The id is stale. List the projects again and carry on. |
| `limit_reached` | The workspace hit a limit (50 projects, 200 frames a project, 200 versions a frame). Say which, and offer to score in an existing frame. |
| `upgrade_required` | Tell the person to update the plugin: `/plugin update resplash@resplash`. |
| `link_expired` (in the canvas) | The canvas link was used or is older than 10 minutes. Call `canvas_open` again. |
| Anything else | Show the error message and stop. |
