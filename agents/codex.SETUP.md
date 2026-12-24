# Set up Resplash Design in Codex

These are instructions for Codex. To use them, paste this into Codex:

```
{{prompt}}
```

## For Codex

Set up Resplash Design for the person, then tell them what you did in a few lines. Ask before each command that writes outside this repo or needs the network, and say what it changes.

### 1. Install the plugin, where this Codex supports one

Run `codex plugin --help`. If it lists `marketplace` and `add`, install the plugin:

```
codex plugin marketplace add resplashlabs/resplash-app
codex plugin add resplash@resplash
```

The plugin adds the Resplash connector and its skills: `resplash:design` starts a new screen from evidence, `resplash:review` scores a screen and lists the cuts that would lift it, `resplash:quality` sets a direction, builds, audits and polishes screens without another design skill, and `resplash:ci` sets up `resplash check` for the repo. If both commands succeed, skip to step 4.

### 2. Otherwise, add the connector

If this Codex has no plugin command, or installing the plugin fails, add the Resplash connector:

```
{{addConnector}}
```

Or add it to `{{config.path}}` by hand:

```{{config.lang}}
{{config.text}}
```

When Codex asks to sign in to the connector, let the person finish that in their browser: it's their Resplash account, with a code or a link by email and no password. If it doesn't ask, have them run `codex mcp login resplash`.

### 3. Add the Resplash block to AGENTS.md

Without the plugin, Codex learns how to use Resplash from `AGENTS.md`. Fetch {{rulesUrl}} and copy everything from `{{markers.start}}` to `{{markers.end}}`, markers included, into `AGENTS.md` at the root of this repo:

- If there's no `AGENTS.md`, create it with just the block.
- If it already has a Resplash block, replace the old block with the new one.
- Otherwise, add the block at the end, after a blank line. Leave the rest of the file as it is.

There must be only one Resplash block.

### 4. Start using it

{{ending}}
