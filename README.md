# Resplash Design plugin

The open part of Resplash Design, under the MIT licence: the app skill (`skills/app/SKILL.md`), the app shell (`skills/app/shell.html`) and the connector definition (`.mcp.json`). The connector itself, the gate.run rules and the scoring are Resplash's and run only on the Resplash server.

## Install in Claude Code

```
/plugin marketplace add resplashlabs/resplash-app
/plugin install resplash-design@resplash
```

The plugin adds the Resplash connector to Claude Code. Then ask Claude to install the Resplash Design app. The app runs as an artifact in your own Claude account and talks to the Resplash connector through that account, so add the connector there too: Settings, then Connectors, add a custom connector named `Resplash` with the URL `https://mcp.resplash.site/mcp`.

## Install in the Claude app

Add the connector as above, then ask Claude: Install the Resplash Design app. The connector serves this same skill, and Claude publishes the shell into your own account.

## About this repo

This repo is a published copy. The source lives in Resplash's private monorepo, and each release is copied here. `shell.html` keeps the design tokens inline between the `tokens:start` and `tokens:end` markers, because an artifact can't load a stylesheet. Please don't edit them by hand.

Questions: hello@resplash.site
