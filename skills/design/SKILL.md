---
name: design
description: Start a new screen from evidence with Resplash Design. Use when someone runs /resplash:design, or asks you to design, generate or mock up a new screen, page or flow. It gets a DESIGN.md and references first, refuses to generate from nothing, and ends with gate.run.
license: MIT
---

# Resplash Design: start from evidence

`/resplash:design [what to make]` makes a screen from the person's evidence: their DESIGN.md, two to five references they pick, the goal and their real copy. Nothing is generated until there's at least a DESIGN.md or one reference. The result is scored with gate.run and opened on the canvas.

## Rules

- **No evidence, no generation.** `design_start` refuses until the project has a DESIGN.md or a reference. Don't work around it with a guess.
- **The person picks.** References, copy and what to call the project come from them. Never invent copy, numbers, logos or quotes.
- **Their access, their sources.** Fetch sites and search reference connectors (Mobbin, 21st.dev, Refero) with the person's own access. Never ask for a password or key.
- **Read the playbook before you generate** ([../playbook/SKILL.md](../playbook/SKILL.md)).

## 1. Workspace and project

Find the workspace id as the review skill does (`~/.resplash/workspace`, step 1 of [../review/SKILL.md](../review/SKILL.md)). Then `project_list`: use the project from `.resplash.json`, or the one named after this repo, or ask what to call a new one and make it with `project_create`.

## 2. DESIGN.md

Ask: "Do you have a DESIGN.md, or a site or screenshot whose look this should follow?"

| They have | Do |
| --- | --- |
| A connected design system (`system_source_list` shows a source of truth) | Nothing more: `design_md_get` already returns its DESIGN.md. |
| A DESIGN.md file | Read it and send it with `design_md_save`, `origin: "file"` and its path as `locator`. |
| A site's URL | Fetch the page and its stylesheets (`curl -sL`), then `design_md_extract` with `from: "url"`, the URL as `locator`, the CSS, and the components you can see. |
| A screenshot | Look at it and send what you can read off it to `design_md_extract` with `from: "screenshot"`: colours, type sizes and families, spacing, radius and motion as `tokens` (each with its `group` and a `why` when it's clear), and the `components`. |
| None of these | Fine, as long as they pick references in step 3. |

`design_md_extract` returns what it found per part and which of type, colour, spacing, motion and components are `missing`. Say what's missing and ask whether to look again or carry on.

## 3. References

Ask for two to five: "Which screens do this well?" Search their reference connectors when they have them, or take links they paste. Show what you found and add only the ones they pick with `reference_add`, each with a one-line `note` on the idea it's there for.

## 4. Goal and copy

Ask what the screen is for and who it's for, and for the real copy: headline, body, button labels, prices. Then call `design_start` with `goal` and `copy` (and `audience` when they said).

- `evidence_required`: go back to step 2 or 3.
- `warnings`: say them in a line each (fewer than two references, no DESIGN.md).

Offer once, the first time in a repo, to add the Resplash block to `CLAUDE.md` so future sessions start from evidence too. Show what it adds, and only on a yes run `npx github:resplashlabs/resplash-app claude-md --yes`. `claude-md --remove` takes it out.

## 5. Generate

1. Call `design_brief` (before every generation in the session: the person may have edited DESIGN.md in the app).
2. Follow the playbook: write the prompt in its order from the brief, check the red flags, and build the screen with DESIGN.md's tokens and components and the copy as given.
3. Save it with `frame_put` (name it after the screen). For two to four real alternatives, save each and offer `options_compare`.

## 6. End with gate.run

Call `gate_run` and show the result as the review skill's step 5 does: the score, the gates, the cuts. Change nothing until the person accepts a cut.

## 7. Open it

Follow the review skill's step 8 (`canvas_open`) so the person sees the frame. In the app they can compare and restore versions, pin comments, edit DESIGN.md and export.

When the screen runs in the repo's dev server, offer a live preview beside the frame: ask first, start the dev server only on a yes, then `preview_set` with its `http://localhost:<port>` address. The app asks the person again before it shows it, and loads nothing else from their computer.

## After

- To steer the screen: `/resplash:critique`, `/resplash:polish`, `/resplash:bolder`, `/resplash:quieter`.
- Before changing it again, read `comments_list`. When a version answers a comment, reply in its thread and `comment_resolve` it: it records that version as the fix.
