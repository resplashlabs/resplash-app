# Resplash Design plugin

The open part of Resplash Design, under the MIT licence: three skills, the app shell (`skills/app/shell.html`), the connector definition (`.mcp.json`), and the `resplash` command line and GitHub Action (`cli/`, `action.yml`). The connector itself, the gate.run rules and the scoring are Resplash's and run only on the Resplash server.

## Install in Claude Code

```
/plugin marketplace add resplashlabs/resplash-app
/plugin install resplash@resplash
```

The plugin adds the Resplash connector to Claude Code and three commands:

| Command | What it does |
| --- | --- |
| `/resplash:review [path or URL]` | Scores a screen out of 100, gate by gate and against the project's design system, and lists the cuts that would lift it. Nothing changes until you accept a cut. |
| `/resplash:app` | Installs, updates or fixes the Resplash Design app in your own Claude account. |
| `/resplash:ci` | Sets up `resplash check` for the repo, so every pull request is checked against your design system. |

Installed version 0.1.0 under the old name `resplash-design`? Remove it with `/plugin uninstall resplash-design@resplash`, then install as above.

## Check code in CI

`resplash check` checks source files against your project's connected design system. It covers TSX, JSX, CSS, Vue, Svelte, React Native styles and Flutter. It looks for:

- colours that aren't the system's, and tokens typed out as raw values
- sizes off the spacing and radius scales, and fonts outside the system
- a second UI kit
- slot contracts
- motion that animates layout or ignores the system's durations

The checks run on the Resplash server; this repo ships only the client.

```
RESPLASH_TOKEN=… npx github:resplashlabs/resplash-app check
RESPLASH_TOKEN=… npx github:resplashlabs/resplash-app check --changed origin/main
```

It reads `.resplash.json` (`{ "projectId": "p_…" }`). Ask Claude for a token with the Resplash connector, and keep it in an environment variable or a CI secret, never in a committed file. In GitHub Actions:

```yaml
- uses: actions/checkout@v4
  with:
    fetch-depth: 0
- uses: resplashlabs/resplash-app@v0.6.0
  with:
    token: ${{ secrets.RESPLASH_TOKEN }}
```

`npx github:resplashlabs/resplash-app design-md` writes `DESIGN.md` for the connected system: every token per theme, components, rules and patterns, each with the why from its source, or "No rationale" where the source has none. Once it's committed, `resplash check` fails when it no longer matches the system.

On a pull request, only the changed lines are checked. Findings show as annotations with a job summary, and errors fail the job. `resplash-ignore <rule>: <reason>` skips a line; the reason is required. Or run `/resplash:ci` in Claude Code to set it all up.

## Install in the Claude app

The app runs as an artifact in your own Claude account and talks to the Resplash connector through that account. Add the connector first: Settings, then Connectors, add a custom connector named `Resplash` with the URL `https://mcp.resplash.site/mcp`. Then ask Claude: Install the Resplash Design app. The connector serves the same app skill, and Claude publishes the shell into your own account.

## About this repo

This repo is a published copy. The source lives in Resplash's private monorepo, and each release is copied here. `shell.html` keeps the design tokens inline between the `tokens:start` and `tokens:end` markers, because an artifact can't load a stylesheet. Please don't edit them by hand.

Questions: hello@resplash.site
