# Set up Resplash Design in Antigravity

These are instructions for the agent in Google Antigravity (the app, the IDE or the CLI). To use them, paste this into an Antigravity conversation:

```
{{prompt}}
```

## For Antigravity

Set up Resplash Design for the person, then tell them what you did in a few lines. Ask before each change outside this repo, and say what it changes.

### 1. Add the connector

The Antigravity app, IDE and CLI share one MCP config, `{{config.path}}` (`%USERPROFILE%\.gemini\config\mcp_config.json` on Windows), so the connector works in every project. If `agy` is on the PATH, run:

```
{{addConnector}}
```

Otherwise edit the file. If it exists, add the `{{connectorName}}` entry under `mcpServers` and leave the other servers as they are; a remote server takes `serverUrl`, not `url`. If it doesn't exist, create it with:

```{{config.lang}}
{{config.text}}
```

Then ask the person to refresh the MCP servers (Customizations, then MCP Servers, in the app; `/mcp` in the CLI), or restart Antigravity. The connector works without signing in. If Antigravity offers to authenticate it, that signs it in to their Resplash account by email link, so its projects are the same as in their other agents: let them finish that in their browser.

### 2. Add the Resplash rule

Fetch {{rulesUrl}} and save it unchanged as `{{rulesTarget}}` in this repo, replacing that file if it's there. Antigravity reads every `.md` file in `.agents/rules` at the repository root, and its frontmatter (`trigger: always_on`) keeps the rule on in every conversation; a rule file without that frontmatter is ignored. Leave the rest of the rules folder, and any `AGENTS.md` or `GEMINI.md`, as they are.

### 3. Start using it

{{ending}}
