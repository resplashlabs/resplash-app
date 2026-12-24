/**
 * One source for every agent's Resplash setup files. The connector, the rules block and the ending
 * (how an agent opens Resplash Design on the project) are written once here and in the Markdown next
 * to this file, and each agent gets them in its own format:
 *
 *   rules.md            the rules block every agent's rules file carries
 *   ending.md           the last setup step: start a new session and open Resplash Design
 *   <agent>.SETUP.md    the setup instructions for that agent, with {{slots}} for the shared parts
 *
 * Claude Code gets the plugin, so it needs no setup file: only the rules block, which the CLI adds to
 * CLAUDE.md when the person agrees (`resplash claude-md`) and takes out again (`--remove`).
 *
 * scripts/build-agent-setup.mjs writes the files (npm run agents), and its --check fails CI when one
 * is out of date. Don't edit the generated files by hand.
 */
import fs from "node:fs"

export const CONNECTOR = { name: "resplash", url: "https://mcp.resplash.site/mcp" }
/**
 * Tells the connector which app is asking, so signing in can lead back to it. A header, never part of the address:
 * Cursor and VS Code compare the address letter for letter while signing in. The ids are SOURCES in signin-from.ts.
 */
const from = (id) => ({ "Resplash-From": id })
export const PUBLIC_REPO = "resplashlabs/resplash-app"
const RAW = `https://raw.githubusercontent.com/${PUBLIC_REPO}/main`
const BLOB = `https://github.com/${PUBLIC_REPO}/blob/main`
/** Around the rules block in a file the person may also edit, so setup can find and replace it. */
export const MARKERS = { start: "<!-- resplash:start -->", end: "<!-- resplash:end -->" }
const GENERATED = "<!-- Generated from plugin/agents in resplashlabs/resplash-design. Edit there and run npm run agents. -->"
const json = (v) => JSON.stringify(v, null, 2)

/**
 * Each agent:
 * - dir, rulesFile: where its files go under plugin/ (and so in the public repo)
 * - rulesTarget: where setup puts the rules in the person's repo
 * - wholeFile: the rules file is the agent's own file, copied as it is (with its frontmatter);
 *   otherwise setup copies the marked block into a file the person may also edit
 * - rulesLimit: the most characters the agent reads from a rules file, if it has a limit
 * - addConnector, config, installLink: how to add the connector by command, by hand and by link
 * - session, loads, opens: the words the shared rules and ending use for it
 */
export const AGENTS = {
  codex: {
    label: "Codex",
    dir: "codex",
    rulesFile: "AGENTS.md",
    rulesTarget: "AGENTS.md",
    addConnector: `codex mcp add ${CONNECTOR.name} --url ${CONNECTOR.url}`,
    config: { path: "~/.codex/config.toml", lang: "toml", text: `[mcp_servers.${CONNECTOR.name}]\nurl = "${CONNECTOR.url}"\nhttp_headers = { "Resplash-From" = "codex" }` },
    session: "session",
    loads: "The connector and skills load",
    opens: "(the review skill's step 8, or `canvas_open` without the plugin)",
  },
  cursor: {
    label: "Cursor",
    dir: "cursor",
    rulesFile: "resplash.mdc",
    rulesTarget: ".cursor/rules/resplash.mdc",
    wholeFile: true,
    frontmatter: "---\ndescription: How to use Resplash Design in this project\nalwaysApply: true\n---",
    // https://cursor.com/docs/context/mcp: a remote server is a url entry under mcpServers.
    config: { path: "~/.cursor/mcp.json", lang: "json", text: json({ mcpServers: { [CONNECTOR.name]: { url: CONNECTOR.url, headers: from("cursor") } } }) },
    // Cursor's install link carries the server's config, base64-encoded, and asks the person to confirm.
    installLink: `cursor://anysphere.cursor-deeplink/mcp/install?name=${CONNECTOR.name}&config=${Buffer.from(JSON.stringify({ url: CONNECTOR.url, headers: from("cursor") })).toString("base64")}`,
    session: "chat",
    loads: "The connector and the rule load",
    opens: "(step 8 of the review playbook, which the rule points to)",
  },
  vscode: {
    label: "VS Code",
    dir: "vscode",
    rulesFile: "copilot-instructions.md",
    rulesTarget: ".github/copilot-instructions.md",
    // https://code.visualstudio.com/docs/copilot/customization/mcp-servers: --add-mcp takes the server as JSON.
    addConnector: `code --add-mcp '${JSON.stringify({ name: CONNECTOR.name, type: "http", url: CONNECTOR.url, headers: from("vscode") })}'`,
    // Copilot's global config uses the portable mcpServers format; VS Code's own mcp.json uses "servers".
    config: { path: "~/.copilot/mcp-config.json", lang: "json", text: json({ mcpServers: { [CONNECTOR.name]: { type: "http", url: CONNECTOR.url, headers: from("vscode") } } }) },
    installLink: `vscode:mcp/install?${encodeURIComponent(JSON.stringify({ name: CONNECTOR.name, type: "http", url: CONNECTOR.url, headers: from("vscode") }))}`,
    session: "chat",
    loads: "The connector and the instructions load",
    opens: "(step 8 of the review playbook, which the instructions point to)",
  },
  windsurf: {
    label: "Windsurf",
    dir: "windsurf",
    rulesFile: "resplash.md",
    // Devin Desktop (Windsurf's new name) prefers .devin/rules but still reads .windsurf/rules, as older builds do.
    rulesTarget: ".windsurf/rules/resplash.md",
    wholeFile: true,
    frontmatter: "---\ntrigger: always_on\ndescription: How to use Resplash Design in this project\n---",
    rulesLimit: 12000,
    // https://docs.windsurf.com/windsurf/cascade/mcp: a remote server is a serverUrl entry under mcpServers.
    config: { path: "~/.config/devin/mcp_config.json", lang: "json", text: json({ mcpServers: { [CONNECTOR.name]: { serverUrl: CONNECTOR.url, headers: from("windsurf") } } }) },
    session: "chat",
    loads: "The connector and the rule load",
    opens: "(step 8 of the review playbook, which the rule points to)",
  },
  antigravity: {
    label: "Antigravity",
    dir: "antigravity",
    rulesFile: "resplash.md",
    // https://antigravity.google/docs/rules: workspace rules are .agents/rules/*.md, each with a trigger in its frontmatter
    // (a file without one is dropped), read up to 24,000 bytes.
    rulesTarget: ".agents/rules/resplash.md",
    wholeFile: true,
    frontmatter: "---\ntrigger: always_on\ndescription: How to use Resplash Design in this project\n---",
    rulesLimit: 24000,
    // https://antigravity.google/docs/mcp: the app, IDE and CLI share ~/.gemini/config/mcp_config.json; a remote server is serverUrl.
    addConnector: `agy mcp add --type http ${CONNECTOR.name} ${CONNECTOR.url}`,
    config: { path: "~/.gemini/config/mcp_config.json", lang: "json", text: json({ mcpServers: { [CONNECTOR.name]: { serverUrl: CONNECTOR.url } } }) },
    session: "conversation",
    loads: "The connector and the rule load",
    opens: "(step 8 of the review playbook, which the rule points to)",
  },
  claude: {
    label: "Claude Code",
    dir: "cli",
    rulesFile: "claude-block.md",
    setup: false,
    addConnector: `claude mcp add --transport http ${CONNECTOR.name} ${CONNECTOR.url}`,
    session: "session",
    loads: "The connector and skills load",
    opens: "(the review skill's step 8)",
  },
}

const read = (name) => fs.readFileSync(new URL(name, import.meta.url), "utf8")

/** Fills {{slots}}; a slot with no value is a mistake in the source, so it throws. */
export function fill(template, values, where) {
  return template.replace(/\{\{([\w.]+)\}\}/g, (_, key) => {
    const v = key.split(".").reduce((o, k) => (o == null ? undefined : o[k]), values)
    if (typeof v !== "string") throw new Error(`${where}: no value for {{${key}}}`)
    return v
  })
}

/** What goes in the agent's setup prompt, its rules file and its setup instructions. */
export function forAgent(id) {
  const a = AGENTS[id]
  if (!a) throw new Error(`No agent ${id}`)
  const setupUrl = `${BLOB}/${a.dir}/SETUP.md`
  const values = {
    ...a,
    url: CONNECTOR.url,
    raw: RAW,
    markers: MARKERS,
    setupUrl,
    connectorName: CONNECTOR.name,
    connectorMissing: a.addConnector ? "run `" + a.addConnector + "`" : `add the connector as step 1 of ${setupUrl} says`,
    rulesUrl: `${RAW}/${a.dir}/${a.rulesFile}`,
    prompt: `Set up Resplash Design for this project by following ${setupUrl}`,
  }
  const rules = fill(read("rules.md"), values, "rules.md").trimEnd()
  values.rules = `${a.frontmatter ? a.frontmatter + "\n" : ""}${MARKERS.start}\n${rules}\n${MARKERS.end}`
  if (a.setup === false) return { ...values, setup: null }
  values.ending = fill(read("ending.md"), values, "ending.md").trimEnd()
  return { ...values, setup: fill(read(`${id}.SETUP.md`), values, `${id}.SETUP.md`).trimEnd() }
}

/**
 * Every generated file, keyed by its path under plugin/. A whole-file rules file is copied into the
 * person's repo as it is, so it doesn't carry the note about where it's generated from.
 */
export function files() {
  const out = {}
  for (const id of Object.keys(AGENTS)) {
    const a = forAgent(id)
    out[`${a.dir}/${a.rulesFile}`] = a.wholeFile ? `${a.rules}\n` : `${GENERATED}\n${a.rules}\n`
    if (a.setup !== null) out[`${a.dir}/SETUP.md`] = `${GENERATED}\n${a.setup}\n`
  }
  return out
}
