# Set up Resplash Design in Windsurf

These are instructions for Cascade in Windsurf, which is now Devin Desktop. To use them, paste this into a Cascade chat:

```
{{prompt}}
```

## For Cascade

Set up Resplash Design for the person, then tell them what you did in a few lines. Ask before each change outside this repo, and say what it changes.

### 1. Add the connector

Add the Resplash connector to the MCP config file, so it works in every project. It's `{{config.path}}` in current builds (`%AppData%\devin\mcp_config.json` on Windows), and `~/.codeium/windsurf/mcp_config.json` in builds from before the rename. The person can also open it from Cascade's MCP settings with Open MCP config file. If the file exists, add the `{{connectorName}}` entry under `mcpServers` and leave the other servers as they are. Otherwise, create it with:

```{{config.lang}}
{{config.text}}
```

Then ask the person to refresh the MCP servers in Cascade's MCP settings, or restart the app. If it asks to sign in to the connector, let them finish that in their browser.

### 2. Add the Resplash rule

Fetch {{rulesUrl}} and save it unchanged as `{{rulesTarget}}` in this repo, replacing that file if it's there. Its frontmatter keeps the rule on in every chat, and both Windsurf and Devin Desktop read rules from `.windsurf/rules`. Leave the rest of the rules folder as it is.

### 3. Start using it

{{ending}}
