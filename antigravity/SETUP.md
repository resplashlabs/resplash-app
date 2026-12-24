<!-- Generated from plugin/agents in resplashlabs/resplash-design. Edit there and run npm run agents. -->
# Set up Resplash Design in Antigravity

These are instructions for the agent in Google Antigravity (the app, the IDE or the CLI). To use them, paste this into an Antigravity conversation:

```
Set up Resplash Design for this project by following https://github.com/resplashlabs/resplash-app/blob/main/antigravity/SETUP.md
```

## For Antigravity

Set up Resplash Design for the person, then tell them what you did in a few lines. Ask before each change outside this repo, and say what it changes.

### 1. Add the connector

The Antigravity app, IDE and CLI share one MCP config, `~/.gemini/config/mcp_config.json` (`%USERPROFILE%\.gemini\config\mcp_config.json` on Windows), so the connector works in every project. If `agy` is on the PATH, run:

```
agy mcp add --type http resplash https://mcp.resplash.site/mcp
```

Otherwise edit the file. If it exists, add the `resplash` entry under `mcpServers` and leave the other servers as they are; a remote server takes `serverUrl`, not `url`. If it doesn't exist, create it with:

```json
{
  "mcpServers": {
    "resplash": {
      "serverUrl": "https://mcp.resplash.site/mcp"
    }
  }
}
```

Then ask the person to refresh the MCP servers (Customizations, then MCP Servers, in the app; `/mcp` in the CLI), or restart Antigravity. When Antigravity offers to authenticate the connector, let them finish that in their browser: it's their Resplash account, a link by email with no password, and their projects are the same as in their other agents.

### 2. Add the Resplash rule

Fetch https://raw.githubusercontent.com/resplashlabs/resplash-app/main/antigravity/resplash.md and save it unchanged as `.agents/rules/resplash.md` in this repo, replacing that file if it's there. Antigravity reads every `.md` file in `.agents/rules` at the repository root, and its frontmatter (`trigger: always_on`) keeps the rule on in every conversation; a rule file without that frontmatter is ignored. Leave the rest of the rules folder, and any `AGENTS.md` or `GEMINI.md`, as they are.

### 3. Start using it

The connector and the rule load in a new conversation. Tell the person to start one and say:

```
Open Resplash Design for this project.
```

In that conversation, Antigravity opens the Resplash Design app on the project when Resplash knows that copy is signed in to the same account and can switch projects, or the browser canvas otherwise (step 8 of the review playbook, which the rule points to). The app or canvas asks them to sign in first, with a link by email. Then they can try:

```
Use Resplash Design to review the page I'm working on. Score it, check it against this project's design system if it has one, show me what to cut, and wait for me before changing anything.
```

Saving work needs a Resplash account: an email address and a link, no password. Scoring a page works without one. Never ask for a password, and never send secrets, `.env` files or unrelated source to Resplash.
