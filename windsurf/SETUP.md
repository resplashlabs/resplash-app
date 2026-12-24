<!-- Generated from plugin/agents in resplashlabs/resplash-design. Edit there and run npm run agents. -->
# Set up Resplash Design in Windsurf

These are instructions for Cascade in Windsurf, which is now Devin Desktop. To use them, paste this into a Cascade chat:

```
Set up Resplash Design for this project by following https://github.com/resplashlabs/resplash-app/blob/main/windsurf/SETUP.md
```

## For Cascade

Set up Resplash Design for the person, then tell them what you did in a few lines. Ask before each change outside this repo, and say what it changes.

### 1. Add the connector

Add the Resplash connector to the MCP config file, so it works in every project. It's `~/.config/devin/mcp_config.json` in current builds (`%AppData%\devin\mcp_config.json` on Windows), and `~/.codeium/windsurf/mcp_config.json` in builds from before the rename. The person can also open it from Cascade's MCP settings with Open MCP config file. If the file exists, add the `resplash` entry under `mcpServers` and leave the other servers as they are. Otherwise, create it with:

```json
{
  "mcpServers": {
    "resplash": {
      "serverUrl": "https://mcp.resplash.site/mcp",
      "headers": {
        "Resplash-From": "windsurf"
      }
    }
  }
}
```

Then ask the person to refresh the MCP servers in Cascade's MCP settings, or restart the app. If it asks to sign in to the connector, let them finish that in their browser.

### 2. Add the Resplash rule

Fetch https://raw.githubusercontent.com/resplashlabs/resplash-app/main/windsurf/resplash.md and save it unchanged as `.windsurf/rules/resplash.md` in this repo, replacing that file if it's there. Its frontmatter keeps the rule on in every chat, and both Windsurf and Devin Desktop read rules from `.windsurf/rules`. Leave the rest of the rules folder as it is.

### 3. Start using it

The connector and the rule load in a new chat. Tell the person to start one and say:

```
Open Resplash Design for this project.
```

In that chat, Windsurf opens the Resplash Design app on the project when Resplash knows that copy is signed in to the same account and can switch projects, or the browser canvas otherwise (step 8 of the review playbook, which the rule points to). The app or canvas asks them to sign in first, with a link by email. Then they can try:

```
Use Resplash Design to review the page I'm working on. Score it, check it against this project's design system if it has one, show me what to cut, and wait for me before changing anything.
```

Saving work needs a Resplash account: an email address and a link, no password. Scoring a page works without one. Never ask for a password, and never send secrets, `.env` files or unrelated source to Resplash.
