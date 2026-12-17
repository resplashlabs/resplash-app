# Set up Resplash Design in Cursor

These are instructions for Cursor's agent. To use them, paste this into a Cursor chat:

```
{{prompt}}
```

## For Cursor

Set up Resplash Design for the person, then tell them what you did in a few lines. Ask before each change outside this repo, and say what it changes.

### 1. Add the connector

Add the Resplash connector to `{{config.path}}`, so it works in every project. If the file exists, add the `{{connectorName}}` entry under `mcpServers` and leave the other servers as they are. Otherwise, create it with:

```{{config.lang}}
{{config.text}}
```

Or give the person this link instead. Cursor shows the connector and asks them to confirm before adding it:

```
{{installLink}}
```

If Cursor asks to sign in to the connector, let the person finish that in their browser. The connector shows under Tools & MCP in Cursor's settings: if it's off there, ask them to turn it on.

### 2. Add the Resplash rule

Fetch {{rulesUrl}} and save it unchanged as `{{rulesTarget}}` in this repo, replacing that file if it's there. Cursor only reads project rules from `.mdc` files in `.cursor/rules`, and the frontmatter keeps this one applied in every chat. Leave the rest of `.cursor/rules` as it is.

### 3. Start using it

{{ending}}
