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
- **Report the server's numbers as they come back.** Don't add gates, references or reasons the result doesn't contain.
- **Send only the screen.** Never send secrets, `.env` files or unrelated source.

## 1. Find the workspace

Each computer keeps one Resplash workspace id in `~/.resplash/workspace`. It holds a single line, `anon_` followed by a UUID.

- If the file exists, use that id as `anonId` in every Resplash tool call.
- If it doesn't, create a UUID v4, write `anon_<uuid>` to that file, and use it.

Call `account_status` with that id. If the person is signed in, say so in one line. If not, carry on: an account is optional. When the person asks to sign in, call `account_sign_in` with an address they typed or confirmed, and tell them to open the link in the email.

If the Resplash tools aren't available, the connector is missing. Tell the person to run `claude mcp add --transport http resplash https://mcp.resplash.site/mcp` and start a new session.

## 2. Get the screen's HTML

Take the argument:

| Argument | What to do |
| --- | --- |
| `http://` or `https://` URL | Fetch it with `curl -sL`. |
| `.html` file | Read the file. |
| Component or page source (`.tsx`, `.jsx`, `.vue`, `.svelte`, `.astro`) | Find the route that renders it and fetch that route from the running dev server. If no dev server is running, ask the person to start it, or start it yourself if they agree, then fetch. |
| Nothing | Use the page the person is working on. If that isn't clear, ask which one. |

Inline the page's stylesheets: fetch each `<link rel="stylesheet">` that the dev server or site serves and put its CSS in a `<style>` block. Keep the result under 500 KB; if it's bigger, drop images' data URIs first, then unused CSS.

## 3. Attach the design system (first run per project)

Look for the project's tokens: a CSS file of custom properties (`tokens.css`, `globals.css`, `theme.css`) or a tokens JSON. If there are any, find or create the project (step 4) and call `system_set` with the CSS or the tokens. It adds the System gate. Skip this step if the project already has a system.

## 4. Score

1. Call `project_list`. Use the project named after this repository (its folder name), or create it with `project_create`.
2. Call `frame_put` with the HTML. Name it after the route or file. To score a frame you sent before, pass its `frameId` so it becomes a new version and the history stays together.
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

Use the cut titles and points exactly as `gate_run` returns them. Then ask which cuts to accept.

## 6. Accept cuts

For each cut the person accepts:

1. Call `cut_apply`.
2. If it returns `applied: true`, its fixed HTML shows what to change. Make the same change in the project's source, not in the HTML copy.
3. If it returns `applied: false`, it says what a person needs to decide. Ask, then edit the source.

When the edits are done, fetch the page again, send it with the same `frameId`, and run `gate_run` once more. Report the new score next to the old one.

## 7. When something fails

| Error | What to say |
| --- | --- |
| `invalid_input` on `html` | The page is too large or empty. Trim it as in step 2 and try once more. |
| `not_found` on a project or frame | The id is stale. List the projects again and carry on. |
| `limit_reached` | The workspace hit a limit (50 projects, 200 frames a project, 200 versions a frame). Say which, and offer to score in an existing frame. |
| `upgrade_required` | Tell the person to update the plugin: `/plugin update resplash@resplash`. |
| Anything else | Show the error message and stop. |
