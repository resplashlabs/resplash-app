# Resplash Design plugin

The open part of Resplash Design, under the MIT licence: two skills, the app shell (`skills/app/shell.html`) and the connector definition (`.mcp.json`). The connector itself, the gate.run rules and the scoring are Resplash's and run only on the Resplash server.

## Install in Claude Code

```
/plugin marketplace add resplashlabs/resplash-app
/plugin install resplash@resplash
```

The plugin adds the Resplash connector to Claude Code and two commands:

| Command | What it does |
| --- | --- |
| `/resplash:review [path or URL]` | Scores a screen out of 100, gate by gate and against the project's design system, and lists the cuts that would lift it. Nothing changes until you accept a cut. |
| `/resplash:app` | Installs, updates or fixes the Resplash Design app in your own Claude account. |

Installed version 0.1.0 under the old name `resplash-design`? Remove it with `/plugin uninstall resplash-design@resplash`, then install as above.

## Install in the Claude app

The app runs as an artifact in your own Claude account and talks to the Resplash connector through that account. Add the connector first: Settings, then Connectors, add a custom connector named `Resplash` with the URL `https://mcp.resplash.site/mcp`. Then ask Claude: Install the Resplash Design app. The connector serves the same app skill, and Claude publishes the shell into your own account.

## About this repo

This repo is a published copy. The source lives in Resplash's private monorepo, and each release is copied here. `shell.html` keeps the design tokens inline between the `tokens:start` and `tokens:end` markers, because an artifact can't load a stylesheet. Please don't edit them by hand.

Questions: hello@resplash.site
