# Set up Resplash Design in VS Code

These are instructions for GitHub Copilot in VS Code. To use them, switch Copilot Chat to Agent mode and paste this:

```
{{prompt}}
```

## For Copilot

Set up Resplash Design for the person, then tell them what you did in a few lines. Ask before each command that writes outside this repo, and say what it changes.

### 1. Add the connector

Add the Resplash connector to VS Code for every project:

```
{{addConnector}}
```

If the `code` command isn't on the path, give the person this link instead. VS Code shows the connector and asks them to confirm before adding it:

```
{{installLink}}
```

Or add it to `{{config.path}}` by hand, or to `$COPILOT_HOME/mcp-config.json` if you set `COPILOT_HOME`. If the file exists, add the `{{connectorName}}` entry under `mcpServers` and leave the other servers as they are. Otherwise, create it with:

```{{config.lang}}
{{config.text}}
```

That file uses `mcpServers`. VS Code's own `mcp.json` files use `servers` instead, so don't copy this entry into one of those.

If VS Code asks to sign in to the connector, let the person finish that in their browser. Copilot can only use the Resplash tools in Agent mode, and they show under the tools button in the chat box: if they're off there, ask the person to turn them on.

### 2. Add the Resplash block to the Copilot instructions

Copilot reads this repo's instructions from `{{rulesTarget}}`. Fetch {{rulesUrl}} and copy everything from `{{markers.start}}` to `{{markers.end}}`, markers included, into that file:

- If there's no `{{rulesTarget}}`, create it with just the block.
- If it already has a Resplash block, replace the old block with the new one.
- Otherwise, add the block at the end, after a blank line. Leave the rest of the file as it is.

There must be only one Resplash block.

### 3. Start using it

{{ending}}
