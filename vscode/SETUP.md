<!-- Generated from plugin/agents in resplashlabs/resplash-design. Edit there and run npm run agents. -->
# Set up Resplash Design in VS Code

These are instructions for GitHub Copilot in VS Code. To use them, switch Copilot Chat to Agent mode and paste this:

```
Set up Resplash Design for this project by following https://github.com/resplashlabs/resplash-app/blob/main/vscode/SETUP.md
```

## For Copilot

Set up Resplash Design for the person, then tell them what you did in a few lines. Ask before each command that writes outside this repo, and say what it changes.

### 1. Add the connector

Add the Resplash connector to VS Code for every project:

```
code --add-mcp '{"name":"resplash","type":"http","url":"https://mcp.resplash.site/mcp","headers":{"Resplash-From":"vscode"}}'
```

If the `code` command isn't on the path, give the person this link instead. VS Code shows the connector and asks them to confirm before adding it:

```
vscode:mcp/install?%7B%22name%22%3A%22resplash%22%2C%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fmcp.resplash.site%2Fmcp%22%2C%22headers%22%3A%7B%22Resplash-From%22%3A%22vscode%22%7D%7D
```

Or add it to `~/.copilot/mcp-config.json` by hand, or to `$COPILOT_HOME/mcp-config.json` if you set `COPILOT_HOME`. If the file exists, add the `resplash` entry under `mcpServers` and leave the other servers as they are. Otherwise, create it with:

```json
{
  "mcpServers": {
    "resplash": {
      "type": "http",
      "url": "https://mcp.resplash.site/mcp",
      "headers": {
        "Resplash-From": "vscode"
      }
    }
  }
}
```

That file uses `mcpServers`. VS Code's own `mcp.json` files use `servers` instead, so don't copy this entry into one of those.

If VS Code asks to sign in to the connector, let the person finish that in their browser. Copilot can only use the Resplash tools in Agent mode, and they show under the tools button in the chat box: if they're off there, ask the person to turn them on.

### 2. Add the Resplash block to the Copilot instructions

Copilot reads this repo's instructions from `.github/copilot-instructions.md`. Fetch https://raw.githubusercontent.com/resplashlabs/resplash-app/main/vscode/copilot-instructions.md and copy everything from `<!-- resplash:start -->` to `<!-- resplash:end -->`, markers included, into that file:

- If there's no `.github/copilot-instructions.md`, create it with just the block.
- If it already has a Resplash block, replace the old block with the new one.
- Otherwise, add the block at the end, after a blank line. Leave the rest of the file as it is.

There must be only one Resplash block.

### 3. Start using it

The connector and the instructions load in a new chat. Tell the person to start one and say:

```
Open Resplash Design for this project.
```

In that chat, VS Code opens the Resplash Design app on the project when Resplash knows that copy is signed in to the same account and can switch projects, or the browser canvas otherwise (step 8 of the review playbook, which the instructions point to). The app or canvas asks them to sign in first, with a link by email. Then they can try:

```
Use Resplash Design to review the page I'm working on. Score it, check it against this project's design system if it has one, show me what to cut, and wait for me before changing anything.
```

Saving work needs a Resplash account: an email address and a link, no password. Scoring a page works without one. Never ask for a password, and never send secrets, `.env` files or unrelated source to Resplash.
