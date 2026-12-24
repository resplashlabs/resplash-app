<!-- Generated from plugin/agents in resplashlabs/resplash-design. Edit there and run npm run agents. -->
# Set up Resplash Design in Cursor

These are instructions for Cursor's agent. To use them, paste this into a Cursor chat:

```
Set up Resplash Design for this project by following https://github.com/resplashlabs/resplash-app/blob/main/cursor/SETUP.md
```

## For Cursor

Set up Resplash Design for the person, then tell them what you did in a few lines. Ask before each change outside this repo, and say what it changes.

### 1. Add the connector

Add the Resplash connector to `~/.cursor/mcp.json`, so it works in every project. If the file exists, add the `resplash` entry under `mcpServers` and leave the other servers as they are. Otherwise, create it with:

```json
{
  "mcpServers": {
    "resplash": {
      "url": "https://mcp.resplash.site/mcp",
      "headers": {
        "Resplash-From": "cursor"
      }
    }
  }
}
```

Or give the person this link instead. Cursor shows the connector and asks them to confirm before adding it:

```
cursor://anysphere.cursor-deeplink/mcp/install?name=resplash&config=eyJ1cmwiOiJodHRwczovL21jcC5yZXNwbGFzaC5zaXRlL21jcCIsImhlYWRlcnMiOnsiUmVzcGxhc2gtRnJvbSI6ImN1cnNvciJ9fQ==
```

If Cursor asks to sign in to the connector, let the person finish that in their browser. The connector shows under Tools & MCP in Cursor's settings: if it's off there, ask them to turn it on.

### 2. Add the Resplash rule

Fetch https://raw.githubusercontent.com/resplashlabs/resplash-app/main/cursor/resplash.mdc and save it unchanged as `.cursor/rules/resplash.mdc` in this repo, replacing that file if it's there. Cursor only reads project rules from `.mdc` files in `.cursor/rules`, and the frontmatter keeps this one applied in every chat. Leave the rest of `.cursor/rules` as it is.

### 3. Start using it

The connector and the rule load in a new chat. Tell the person to start one and say:

```
Open Resplash Design for this project.
```

In that chat, Cursor opens the Resplash Design app on the project when Resplash knows that copy is signed in to the same account and can switch projects, or the browser canvas otherwise (step 8 of the review playbook, which the rule points to). The app or canvas asks them to sign in first, with a link by email. Then they can try:

```
Use Resplash Design to review the page I'm working on. Score it, check it against this project's design system if it has one, show me what to cut, and wait for me before changing anything.
```

Saving work needs a Resplash account: an email address and a link, no password. Scoring a page works without one. Never ask for a password, and never send secrets, `.env` files or unrelated source to Resplash.
