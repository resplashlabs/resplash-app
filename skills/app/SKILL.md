---
name: app
description: Install, update or fix the Resplash Design app, the UX quality and design-system linter that runs as an artifact in the person's own Claude account. Use when someone asks to install, set up, open, update or troubleshoot Resplash Design, or when the app shows Connect Resplash or Update Resplash Design.
license: MIT
---

# Resplash Design app

Resplash Design scores a screen out of 100 against four gates (Hierarchy, Type, Originality, Proof), plus System when the project has its design system attached, and lists the cuts that would lift it, each with the points it is worth. 70 passes. The app is one small HTML file; the rules, the scoring and the person's projects live behind the Resplash connector, which serves every Resplash app.

## Before you install

The person needs the connector in their Claude account. If its tools (`hello`, `shell_get`, `gate_run` and the rest) are not in your tool list, tell them:

1. In Claude, open Settings, then Connectors, and add a custom connector.
2. Name it `Resplash` and use the URL `https://mcp.resplash.site/mcp`.
3. Start a new chat and ask again.

The app also needs the ability to publish artifacts in their account. Installing as an app needs the Claude desktop app (Mac or Windows).

## Install

1. Call the connector's `shell_get` tool. It returns `html`, `title`, `shellVersion`, `declaration` and these steps.
2. Find the connector's name as it appears in your tool list: in `mcp__Resplash__hello` it is `Resplash`. If it is not `Resplash`, change `"server"` in the page's `resplash-config` tag to that exact name. Change nothing else in the HTML.
3. Publish the HTML as a new artifact in this person's own account, with the title `Resplash Design`, exactly as returned: same bytes, no reformatting, no trimming, no edits beyond step 2.
4. Declare the capabilities from `declaration` on the new artifact, with `mcp.servers[0].server` set to the connector's name from step 2.
5. Tell the person to open the artifact in the Claude desktop app and choose Install as app (from the artifact's menu, or the Install as app button in the app's sidebar). When the app first asks to use the Resplash connector, they choose Allow.
6. In the app: create a project, attach their design system if they want drift checked (CSS custom properties or a tokens JSON), add a frame (paste one screen's HTML or choose an .html file), and the score appears with its cuts. Accept a cut and the frame and the score update.

## Update

When the app shows Update Resplash Design, or the person asks to update it: call `shell_get` again and publish the new `html` to the same artifact (republish with its slug and current version, keeping the connector name from install step 2). Declare the capabilities again only if `declaration` changed. Their projects stay: they live on the Resplash server under the app's workspace id.

## Fixes

- **Connect Resplash, the connector is missing**: add it as above, then press Try again in the app.
- **The sign-in email didn't arrive**: it comes from signin@mail.resplash.site within a minute. Check spam, or press Send again in the app. The link works once, for 30 minutes, and opening it shows a Sign in button.
- **Signed in somewhere they don't recognise, or want to sign out elsewhere**: Account, at the foot of the sidebar, lists every app and device the account is signed in on, with End beside each. `account_sessions` and `account_session_end` do the same from here.
- **Connect Resplash, not allowed**: the declared server name doesn't match the connector's name, or they declined the prompt. Declare again with the exact name, and ask them to choose Allow.
- **Reconnect**: they reconnect Resplash in Settings, then Connectors.
- **No Install as app**: it exists only in the Claude desktop app. In a browser, open the same artifact in the desktop app.
- **Projects missing**: the artifact panel and the installed app keep separate workspace ids. Use the installed app. Projects from Claude Code or Codex show in the app once both are signed in to the same Resplash account. From version 0.5.2 the app also switches to the project they open; an older copy needs updating first.
- **Images or scripts in a frame don't show**: the preview runs no scripts and loads nothing from other sites, by design. The score reads the HTML and CSS.
- **A cut says it needs a hand edit**: it has no safe automatic fix. Make the change it describes in the source, then add the new HTML as the next version of the frame.

## Rules

- Publish only into the person's own account. Never share, send or link an artifact as a way to give someone the app: each person's Claude publishes their own copy from `shell_get`.
- The app needs a Resplash account to save work. The person signs in inside the app: they type their email there, then the code we send, or open the link in the same email. Never sign in for them, and never pass on an email address you found or guessed.
- Don't change the shell's code beyond the connector name. The server rejects shells it doesn't know and asks them to update.
- Don't invent proof when fixing a frame: no made-up testimonials, logos, client names or numbers.
