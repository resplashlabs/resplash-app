# Resplash Design plugin

The open part of Resplash Design, under the MIT licence: twelve skills, the app shell (`skills/app/shell.html`), the connector definition (`.mcp.json`), and the `resplash` command line and GitHub Action (`cli/`, `action.yml`). The connector itself, the gate.run rules and the scoring are Resplash's and run only on the Resplash server.

`pack/` is the exception: third-party design skills bundled under their own licences, which the MIT licence doesn't cover. See [Third-party skills](#third-party-skills).

## Install in Claude Code

```
/plugin marketplace add resplashlabs/resplash-app
/plugin install resplash@resplash
```

The plugin adds the Resplash connector to Claude Code and these commands:

| Command | What it does |
| --- | --- |
| `/resplash:design [what to make]` | Starts a screen from evidence: a DESIGN.md (your file, or extracted from a site or screenshot) and two to five references you pick, plus the goal and your real copy. It won't generate from nothing, and ends with gate.run. |
| `/resplash:review [path or URL]` | Scores a screen out of 100, gate by gate and against the project's design system, and lists the cuts that would lift it. Nothing changes until you accept a cut. |
| `/resplash:critique`, `/resplash:polish`, `/resplash:bolder`, `/resplash:quieter` | Steer a screen in the last 10%. Each saves a new version with a one-line rationale; compare and restore versions in the app. |
| `/resplash:playbook` | What to decide before a screen is generated, the order to write the prompt in, and the red flags to catch. `/resplash:design` and the steering commands read it; you rarely run it yourself. |
| `/resplash:3d` | Guides the design of a 3D element within a 2 MB budget. |
| `/resplash:app` | Installs, updates or fixes the Resplash Design app in your own Claude account. |
| `/resplash:ci` | Sets up `resplash check` for the repo, so every pull request is checked against your design system. |
| `/resplash:pack [skill or task]` | Puts 229 bundled design skills to work, found by the task at hand with `pack find`. Each one's source and licence is under Third-party skills, below. |
| `/resplash:quality [mode] [path, URL or brief]` | Design quality without another design skill: sets a direction before you build, keeps the defaults of generated UI out while you build, audits and polishes what exists, and checks motion, states and widths. Mobbin and 21st.dev stay optional, on your own accounts. |

The `playbook` skill is what the design and steering commands read before they generate: the prompt structure and the red flags. It isn't loaded for every change.

To have Claude Code remember this in a repo, `npx github:resplashlabs/resplash-app claude-md` shows the Resplash block and asks before adding it to `CLAUDE.md`; `claude-md --remove` takes it out.

Installed version 0.1.0 under the old name `resplash-design`? Remove it with `/plugin uninstall resplash-design@resplash`, then install as above.

## Install in Codex

```
codex plugin marketplace add resplashlabs/resplash-app
codex plugin add resplash@resplash
```

The plugin adds the Resplash connector to Codex and the same skills (`resplash:design`, `resplash:review`, `resplash:quality`, `resplash:ci`, `resplash:3d`, `resplash:pack`, the playbook and the four steering skills), which work as in Claude Code. Start a new session after installing. The app skill is for Claude only.

Or paste this into Codex, which installs the plugin where your Codex supports one, and otherwise adds the connector and a Resplash block to the repo's `AGENTS.md`:

```
Set up Resplash Design for this project by following https://github.com/resplashlabs/resplash-app/blob/main/codex/SETUP.md
```

## Install in Cursor

Paste this into a Cursor chat. Cursor adds the Resplash connector to `~/.cursor/mcp.json` and a Resplash rule to `.cursor/rules/resplash.mdc` in the repo, asking before each change outside the repo:

```
Set up Resplash Design for this project by following https://github.com/resplashlabs/resplash-app/blob/main/cursor/SETUP.md
```

Start a new chat afterwards, then ask Cursor to open Resplash Design for the project or to review a page with it.

## Install in VS Code

Switch Copilot Chat to Agent mode and paste this. Copilot adds the Resplash connector to VS Code and a Resplash block to `.github/copilot-instructions.md` in the repo, asking before each change outside the repo:

```
Set up Resplash Design for this project by following https://github.com/resplashlabs/resplash-app/blob/main/vscode/SETUP.md
```

Start a new chat in Agent mode afterwards: Copilot only uses the Resplash tools there. Then ask it to open Resplash Design for the project or to review a page with it.

## Install in Windsurf

Paste this into a Cascade chat in Windsurf or Devin Desktop. Cascade adds the Resplash connector to the app's `mcp_config.json` and a Resplash rule to `.windsurf/rules/resplash.md` in the repo, asking before each change outside the repo:

```
Set up Resplash Design for this project by following https://github.com/resplashlabs/resplash-app/blob/main/windsurf/SETUP.md
```

Start a new chat afterwards, then ask Cascade to open Resplash Design for the project or to review a page with it.

## Install in Antigravity

Paste this into an Antigravity conversation (the app, the IDE or the CLI). Antigravity adds the Resplash connector to `~/.gemini/config/mcp_config.json`, which all three share, and a Resplash rule to `.agents/rules/resplash.md` in the repo, asking before each change outside the repo:

```
Set up Resplash Design for this project by following https://github.com/resplashlabs/resplash-app/blob/main/antigravity/SETUP.md
```

Start a new conversation afterwards, then ask Antigravity to open Resplash Design for the project or to review a page with it.

## Check code in CI

`resplash check` checks source files against your project's connected design system. It covers TSX, JSX, CSS, Vue, Svelte, React Native styles and Flutter. It looks for:

- colours that aren't the system's, and tokens typed out as raw values
- sizes off the spacing and radius scales, and fonts outside the system
- a second UI kit
- slot contracts
- motion that animates layout or ignores the system's durations

The checks run on the Resplash server; this repo ships only the client.

```
RESPLASH_TOKEN=… npx github:resplashlabs/resplash-app check
RESPLASH_TOKEN=… npx github:resplashlabs/resplash-app check --changed origin/main
```

It reads `.resplash.json` (`{ "projectId": "p_…" }`). Ask Claude for a token with the Resplash connector, and keep it in an environment variable or a CI secret, never in a committed file. In GitHub Actions:

```yaml
- uses: actions/checkout@v4
  with:
    fetch-depth: 0
- uses: resplashlabs/resplash-app@v0.8.0
  with:
    token: ${{ secrets.RESPLASH_TOKEN }}
```

`npx github:resplashlabs/resplash-app design-md` writes `DESIGN.md` for the connected system: every token per theme, components, rules and patterns, each with the why from its source, or "No rationale" where the source has none. Once it's committed, `resplash check` fails when it no longer matches the system.

On a pull request, only the changed lines are checked. Findings show as annotations with a job summary, and errors fail the job. `resplash-ignore <rule>: <reason>` skips a line; the reason is required. Or run `/resplash:ci` in Claude Code, or `resplash:ci` in Codex, to set it all up.

## Use Resplash from any agent, with no app open

Any agent that can run a command can use every Resplash Design tool: projects, frames, scoring, reviews, references, the design system and DESIGN.md. Sign in once on the computer (a browser round trip with a code or a link by email), then call tools by name:

```
npx github:resplashlabs/resplash-app signin
npx github:resplashlabs/resplash-app tools
npx github:resplashlabs/resplash-app call project_list
npx github:resplashlabs/resplash-app call gate_run '{"frameId":"f_…"}'
npx github:resplashlabs/resplash-app open Checkout
```

`open` shows the project in the app: the review, edit mode, the map, references and DESIGN.md. From your terminal it opens your browser. When an agent runs it, the agent gets a link to show you instead: in Codex, Claude Code on desktop, Antigravity and Cursor, clicking it opens the app in the browser beside the chat. Add `--browser` to open your browser anyway.

The sign-in acts in your account's home workspace, the same projects as the app. The tokens stay on this computer, readable by you only; `signout` forgets and revokes them.

## Let your agents reach your computer (Resplash team)

For people who build Resplash with a dev MCP account (developers, admins and superadmins). Sign a computer in once, on Windows or a Mac, and the agents you connected to the dev MCP can work on it: list, read, search and edit files, run commands such as the tests, and start Codex (`codex exec`), Antigravity (`agy -p`) or Claude Code (`claude -p`) headless. An agent is only ever started on your computer when you set it to be, under "When it's given work" in Agents.

```
npx github:resplashlabs/resplash-app login                 # approve the code it shows in the team space
npx github:resplashlabs/resplash-app allow C:\code\site    # each folder agents may work in, one by one
npx github:resplashlabs/resplash-app connect               # keep it running while agents work; Ctrl-C stops
```

- The computer holds the connection: it asks Resplash for work and runs it here. Nothing connects in.
- Files are read and written only inside the allowed folders, and commands start in one. A command runs as you and can reach further, so deleting, pushing, installing and starting a local agent wait for your yes in the team space (Machines), which works from a phone. Only you, signed in there, can say yes.
- Each agent gets nothing here until you choose, in the team space (Agents): reading only, or everything.
- `resplash pause` stops new commands at once; resume in the team space. `resplash logout` removes the computer.
- Every command, answer and pause is in the log under Machines. The token is kept in `~/.resplash`, readable only by you.

## Install in the Claude app

The app runs as an artifact in your own Claude account and talks to the Resplash connector through that account. Add the connector first: Settings, then Connectors, add a custom connector named `Resplash` with the URL `https://mcp.resplash.site/mcp`. Then ask Claude: Install the Resplash Design app. The connector serves the same app skill, and Claude publishes the shell into your own account.

## Third-party skills

`pack/` carries design skills by other people, each under its own licence, so one install of Resplash Design needs no other design skill. Each skill folder keeps its LICENSE, NOTICE.md where one is required, and a SOURCE.md naming the upstream commit and the files left out. `pack/README.md` records each licence, source and decision, and `pack/THIRD-PARTY-NOTICES.md` holds every licence and notice.

| Skill | From | Licence |
| --- | --- | --- |
| `impeccable` | [Impeccable](https://github.com/pbakaus/impeccable) by Paul Bakaus | Apache-2.0 |
| `hallmark` | [Hallmark](https://github.com/Nutlope/hallmark) by Nutlope | MIT |
| `taste-skill` | [Taste Skill](https://github.com/Leonxlnx/taste-skill) by Leonxlnx | MIT |
| `no-ai-design-slop`, `audit-ai-design-slop`, `design-first-ui-prompting`, `build-awwwards-quality-sites` | [MengTo's skills](https://github.com/MengTo/Skills) by Meng To | MIT |

Unsplash photographs, brand logos and other files whose terms don't allow bundling, or aren't recorded, are left out; the skills fetch what they need from its source when used, with credits. Bundled Commons photographs are credited file by file. Mobbin and 21st.dev aren't bundled: connect them with your own account. From the plugin folder, `node cli/resplash.mjs pack` lists the skills and `pack install <skill>` copies one into a project's `.claude/skills`.

## About this repo

This repo is a published copy. The source lives in Resplash's private monorepo, and each release is copied here. `shell.html` keeps the design tokens inline between the `tokens:start` and `tokens:end` markers, because an artifact can't load a stylesheet. Please don't edit them by hand.

Questions: hello@resplash.site
