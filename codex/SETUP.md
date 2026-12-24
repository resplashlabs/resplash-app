<!-- Generated from plugin/agents in resplashlabs/resplash-design. Edit there and run npm run agents. -->
# Set up Resplash Design in Codex

These are instructions for Codex. To use them, paste this into Codex:

```
Set up Resplash Design for this project by following https://github.com/resplashlabs/resplash-app/blob/main/codex/SETUP.md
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
codex mcp add resplash --url https://mcp.resplash.site/mcp
```

Or add it to `~/.codex/config.toml` by hand:

```toml
[mcp_servers.resplash]
url = "https://mcp.resplash.site/mcp"
http_headers = { "Resplash-From" = "codex" }
```

When Codex asks to sign in to the connector, let the person finish that in their browser: it's their Resplash account, with a code or a link by email and no password. If it doesn't ask, have them run `codex mcp login resplash`.

### 3. Add the Resplash block to AGENTS.md

Without the plugin, Codex learns how to use Resplash from `AGENTS.md`. Fetch https://raw.githubusercontent.com/resplashlabs/resplash-app/main/codex/AGENTS.md and copy everything from `<!-- resplash:start -->` to `<!-- resplash:end -->`, markers included, into `AGENTS.md` at the root of this repo:

- If there's no `AGENTS.md`, create it with just the block.
- If it already has a Resplash block, replace the old block with the new one.
- Otherwise, add the block at the end, after a blank line. Leave the rest of the file as it is.

There must be only one Resplash block.

### 4. Start using it

The connector and skills load in a new session. Tell the person to start one and say:

```
Open Resplash Design for this project.
```

In that session, Codex opens the Resplash Design app on the project when Resplash knows that copy is signed in to the same account and can switch projects, or the browser canvas otherwise (the review skill's step 8, or `canvas_open` without the plugin). The app or canvas asks them to sign in first, with a link by email. Then they can try:

```
Use Resplash Design to review the page I'm working on. Score it, check it against this project's design system if it has one, show me what to cut, and wait for me before changing anything.
```

Saving work needs a Resplash account: an email address and a link, no password. Scoring a page works without one. Never ask for a password, and never send secrets, `.env` files or unrelated source to Resplash.
