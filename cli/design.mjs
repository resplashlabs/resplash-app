/**
 * Resplash Design from the command line (RES-246): every connector tool, headless, from any agent or harness.
 *
 *   resplash signin                     signs in with your email, as an OAuth app (like Claude does); once per computer
 *   resplash signout                    forgets the sign-in here, and revokes it
 *   resplash tools                      lists the tools (--json for their full input schemas)
 *   resplash open [project] [--frame f_…] [--browser]  opens the app on a project: in the browser for a person at a
 *                                     terminal; for an agent, a link to show, which opens beside the chat in apps
 *                                     with a built-in browser (--browser opens the browser anyway). The project's id or name; the newest
 *                                       without one), on one frame with --frame (its review, when a change waits)
 *   resplash call <tool> [json]         calls one: `resplash call gate_run '{"frameId":"f_…"}'`
 *                    [--arg key=value…] or arguments one by one; a value that reads as JSON is JSON
 *                    [-]                 or the JSON on stdin
 *   resplash score <pages…> [--min 80] [--allow-faults 0] [--project p_…] [--json]
 *                                       scores addresses (localhost too), .html files, folders and sitemaps, with no
 *                                       pasting. Works without a sign-in; signed in, it uses the project's design system
 *
 * The sign-in is a browser round trip on this computer: Resplash's sign-in page, a code or a link by email, then back to a
 * one-time address on 127.0.0.1. The tokens are kept in ~/.config/resplash/design.json (or %APPDATA%\resplash on
 * Windows; RESPLASH_CONFIG_DIR overrides it), readable by you only. They act in your account's home workspace, the
 * same projects as the app. Nothing here can approve anything for you that the app would ask you about.
 */
import { createHash, randomBytes, randomUUID } from "node:crypto"
import { spawn } from "node:child_process"
import fs from "node:fs"
import http from "node:http"
import os from "node:os"
import path from "node:path"

import { onePage, sitemapUrls } from "./page.mjs"

export const DESIGN_COMMANDS = ["signin", "signout", "tools", "call", "open", "score"]

const configDir = () => process.env.RESPLASH_CONFIG_DIR || (process.platform === "win32" ? path.join(process.env.APPDATA || os.homedir(), "resplash") : path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), ".config"), "resplash"))
const credsFile = () => path.join(configDir(), "design.json")
const b64url = (buf) => buf.toString("base64url")

function readCreds() {
  try {
    return JSON.parse(fs.readFileSync(credsFile(), "utf8"))
  } catch {
    return null
  }
}
function saveCreds(c) {
  fs.mkdirSync(configDir(), { recursive: true, mode: 0o700 })
  fs.writeFileSync(credsFile(), JSON.stringify(c, null, 2), { mode: 0o600 })
  try {
    fs.chmodSync(credsFile(), 0o600) // the mode above only applies when the file is new
  } catch {}
}

async function endpoints(server) {
  const base = server.replace(/\/$/, "")
  try {
    const r = await fetch(`${base}/.well-known/oauth-authorization-server`)
    if (r.ok) return { ...(await r.json()), resource: `${base}/mcp`, server: base }
  } catch {}
  return { authorization_endpoint: `${base}/oauth/authorize`, token_endpoint: `${base}/oauth/token`, registration_endpoint: `${base}/oauth/register`, revocation_endpoint: `${base}/oauth/revoke`, resource: `${base}/mcp`, server: base }
}

async function form(url, body, ua) {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", "user-agent": ua }, body: new URLSearchParams(body).toString() })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(j.error_description || j.error || `The server answered ${r.status}.`)
  return j
}

function openBrowser(url) {
  // Not cmd /c start: cmd would cut the address at its first "&".
  const [cmd, args] = process.platform === "darwin" ? ["open", [url]] : process.platform === "win32" ? ["rundll32", ["url.dll,FileProtocolHandler", url]] : ["xdg-open", [url]]
  try {
    const p = spawn(cmd, args, { stdio: "ignore", detached: true })
    p.on("error", () => {})
    p.unref()
  } catch {}
}

const esc = (t) => String(t).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`)
/** What the browser shows after signing in. It's served from this computer, so it carries its own copy of the token values (packages/tokens/tokens.css). */
const PAGE = (title, line) => `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(title)}</title><style>
:root{color-scheme:light dark;--surface-0:oklch(96.8% 0.005 150);--surface-1:oklch(98.8% 0.005 150);--line:oklch(90.8% 0.008 150);--fg-1:oklch(20% 0.011 150);--fg-2:oklch(38% 0.011 150);--slash:oklch(84.8% 0.18 124)} /* token-lint-ignore: copied values, tested against tokens.css */
@media (prefers-color-scheme:dark){:root{--surface-0:oklch(16.5% 0.008 150);--surface-1:oklch(19% 0.008 150);--line:oklch(26% 0.008 150);--fg-1:oklch(96.5% 0.005 150);--fg-2:oklch(79.5% 0.005 150)}} /* token-lint-ignore: as above */
body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:16px;box-sizing:border-box;background:var(--surface-0);color:var(--fg-1);font:14px/1.5 Inter,system-ui,sans-serif}
main{width:100%;max-width:400px;box-sizing:border-box;padding:32px;background:var(--surface-1);border:1px solid var(--line);border-radius:12px}
i{display:block;width:4px;height:20px;border-radius:2px;margin:0 0 32px 4px;background:var(--slash);transform:rotate(21deg)}
h1{margin:0 0 8px;font-size:20px;line-height:1.3;font-weight:600}p{margin:0;color:var(--fg-2)}
</style><main><i></i><h1>${esc(title)}</h1><p>${esc(line)}</p></main></html>`

async function signin(ctx) {
  const ep = await endpoints(ctx.server)
  const ua = `resplash-cli/${ctx.version}`
  const state = b64url(randomBytes(16)), verifier = b64url(randomBytes(32))
  const challenge = b64url(createHash("sha256").update(verifier).digest())
  let done
  const result = new Promise((resolve) => (done = resolve))
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, "http://127.0.0.1")
    if (u.pathname !== "/callback") return void res.writeHead(404).end()
    const ok = u.searchParams.get("state") === state && u.searchParams.get("code")
    res.writeHead(ok ? 200 : 400, { "content-type": "text/html; charset=utf-8" })
    res.end(ok ? PAGE("You're signed in", "Return to the terminal. You can close this page.") : PAGE("Sign-in didn't work", u.searchParams.get("error_description") || "Run resplash signin again."))
    done(ok ? { code: u.searchParams.get("code") } : { error: u.searchParams.get("error_description") || u.searchParams.get("error") || "The sign-in didn't come back." })
  })
  await new Promise((r) => server.listen(0, "127.0.0.1", r))
  const redirect = `http://127.0.0.1:${server.address().port}/callback`
  try {
    const reg = await fetch(ep.registration_endpoint, { method: "POST", headers: { "content-type": "application/json", "user-agent": ua }, body: JSON.stringify({ client_name: "Resplash command line", redirect_uris: [redirect] }) })
    const client = await reg.json().catch(() => ({}))
    if (!reg.ok) throw new Error(client.error_description || `Registering with Resplash failed (${reg.status}).`)
    const q = new URLSearchParams({ response_type: "code", client_id: client.client_id, redirect_uri: redirect, code_challenge: challenge, code_challenge_method: "S256", state, resource: ep.resource })
    const url = `${ep.authorization_endpoint}?${q}`
    process.stdout.write(`Sign in to Resplash in your browser. If it didn't open, open this address on this computer:\n\n  ${url}\n\nWaiting (up to 10 minutes)…\n`)
    if (!ctx.flag("--no-open")) openBrowser(url)
    const timer = setTimeout(() => done({ error: "Timed out after 10 minutes. Run resplash signin again." }), 600_000)
    const r = await result
    clearTimeout(timer)
    if (r.error) throw new Error(r.error)
    const t = await form(ep.token_endpoint, { grant_type: "authorization_code", code: r.code, redirect_uri: redirect, client_id: client.client_id, code_verifier: verifier, resource: ep.resource }, ua)
    saveCreds({ server: ep.server, client_id: client.client_id, token_endpoint: ep.token_endpoint, revocation_endpoint: ep.revocation_endpoint, resource: ep.resource, access_token: t.access_token, refresh_token: t.refresh_token, expires_at: Date.now() + (t.expires_in ?? 3600) * 1000 })
    const me = await mcp(ctx, "tools/call", { name: "account_status", arguments: {} }).catch(() => null)
    const email = me?.structuredContent?.account?.email ?? me?.structuredContent?.email
    process.stdout.write(`Signed in${email ? ` as ${email}` : ""}. Try: resplash call project_list\n`)
  } finally {
    server.close()
  }
}

async function signout(ctx) {
  const c = readCreds()
  if (!c) return void process.stdout.write("Not signed in here.\n")
  if (c.revocation_endpoint) await form(c.revocation_endpoint, { token: c.refresh_token, client_id: c.client_id }, `resplash-cli/${ctx.version}`).catch(() => {})
  fs.rmSync(credsFile(), { force: true })
  process.stdout.write("Signed out on this computer.\n")
}

async function accessToken(ctx) {
  const c = readCreds()
  if (!c) throw new Error("Not signed in. Run: resplash signin")
  if (c.expires_at - 60_000 > Date.now()) return c
  const t = await form(c.token_endpoint, { grant_type: "refresh_token", refresh_token: c.refresh_token, client_id: c.client_id, resource: c.resource }, `resplash-cli/${ctx.version}`).catch((e) => {
    throw new Error(`The sign-in expired or was disconnected (${e.message}). Run: resplash signin`)
  })
  const next = { ...c, access_token: t.access_token, refresh_token: t.refresh_token ?? c.refresh_token, expires_at: Date.now() + (t.expires_in ?? 3600) * 1000 }
  saveCreds(next)
  return next
}

let rpcId = 1
async function mcp(ctx, method, params, { anonymous = false } = {}) {
  const c = anonymous ? { resource: `${ctx.server}/mcp` } : await accessToken(ctx)
  const r = await fetch(c.resource, {
    method: "POST",
    headers: { ...(anonymous ? {} : { authorization: `Bearer ${c.access_token}` }), "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": "2025-06-18", "user-agent": `resplash-cli/${ctx.version}` },
    body: JSON.stringify({ jsonrpc: "2.0", id: rpcId++, method, params }),
  })
  if (r.status === 401) throw new Error("The sign-in expired or was disconnected. Run: resplash signin")
  const text = await r.text()
  const body = JSON.parse(text.startsWith("event:") || text.startsWith("data:") ? text.split("\n").filter((l) => l.startsWith("data:")).map((l) => l.slice(5)).join("") : text)
  if (body.error) throw new Error(body.error.message || "The server refused the call.")
  return body.result
}

/** A value that reads as JSON is JSON (numbers, true, objects); anything else is a string. */
const value = (v) => {
  try {
    return JSON.parse(v)
  } catch {
    return v
  }
}

async function callTool(ctx, argv) {
  const name = argv.shift()
  if (!name || name.startsWith("-")) throw new Error("Which tool? resplash call <tool> [json]. See them with resplash tools.")
  let args = {}
  const pairs = []
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--arg") pairs.push(argv[++i] ?? "")
    else if (argv[i] === "-") args = JSON.parse(fs.readFileSync(0, "utf8") || "{}")
    else if (!argv[i].startsWith("--")) args = JSON.parse(argv[i])
  }
  for (const p of pairs) {
    const at = p.indexOf("=")
    if (at < 1) throw new Error(`--arg takes key=value, not "${p}".`)
    args[p.slice(0, at)] = value(p.slice(at + 1))
  }
  const r = await mcp(ctx, "tools/call", { name, arguments: args })
  const out = r.structuredContent ?? (r.content ?? []).map((c) => c.text).join("\n")
  process.stdout.write((typeof out === "string" ? out : JSON.stringify(out, null, 2)) + "\n")
  if (r.isError) process.exitCode = 1
}

// Which agent app this runs in, from the environment it sets, so we can see where Resplash opens (RES-246).
// Only these names are ever sent; anything else is "other".
export function harnessOf(env = process.env) {
  const has = (prefix) => Object.keys(env).some((k) => k.startsWith(prefix))
  if (env.CLAUDECODE) return "claude-code"
  if (has("CODEX_")) return "codex"
  if (has("ANTIGRAVITY")) return "antigravity"
  if (has("CURSOR_") || env.TERM_PROGRAM === "cursor") return "cursor"
  if (env.TERM_PROGRAM === "vscode") return "vscode"
  return "terminal"
}

/**
 * The app on a project: the canvas the connector serves, signed in to this account's workspace. A person at a
 * terminal gets it in their browser. An agent (no terminal attached) gets the link to show instead: in Codex,
 * Claude Code on desktop, Antigravity and Cursor, a link clicked in the chat opens in the browser beside it, so
 * the canvas lands in a tab there rather than in another app (RES-246). --browser opens the browser anyway.
 */
async function openApp(ctx, argv) {
  const frame = ctx.opt("--frame")
  const which = argv.find((a) => !a.startsWith("-"))
  let args
  if (which) args = /^p_[0-9a-z]+$/.test(which) ? { projectId: which } : { name: which }
  else {
    const list = (await mcp(ctx, "tools/call", { name: "project_list", arguments: {} })).structuredContent?.projects ?? []
    const newest = [...list].sort((a, b) => String(b.updatedAt ?? b.createdAt ?? "").localeCompare(String(a.updatedAt ?? a.createdAt ?? "")))[0]
    if (!newest) throw new Error("No projects yet. Make one with: resplash call project_create --arg name=…")
    args = { projectId: newest.id }
  }
  if (frame) args.frameId = frame
  const agent = !process.stdout.isTTY
  args.via = agent ? "cli-agent" : "cli"
  args.harness = harnessOf()
  const r = await mcp(ctx, "tools/call", { name: "canvas_open", arguments: args })
  if (r.isError) throw new Error((r.content ?? []).map((c) => c.text).join(" ") || "Couldn't open that project.")
  const { url, project, expiresInMinutes } = r.structuredContent
  process.stdout.write(`${project.name}: ${url}\n(The link works once, within ${expiresInMinutes} minutes.)\n`)
  if (ctx.flag("--no-open")) return
  if (agent && !ctx.flag("--browser")) {
    process.stdout.write("Show this link to the person as a clickable link: in Codex, Claude Code on desktop, Antigravity and Cursor it opens in the browser beside the chat. Elsewhere, run this again with --browser to open their browser.\n")
    return
  }
  openBrowser(url)
}

const PAGES_AT_ONCE = 20, SEND_BYTES = 3_500_000

/** The .html files under a folder, without the usual build and dependency folders. */
function htmlFiles(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (e.name.startsWith(".") || e.name === "node_modules") continue
    const p = path.join(dir, e.name)
    if (e.isDirectory()) htmlFiles(p, out)
    else if (/\.html?$/i.test(e.name)) out.push(p)
  }
  return out
}

const getText = async (url, ua) => {
  const r = await fetch(url, { headers: { "user-agent": ua }, signal: AbortSignal.timeout(20_000) })
  if (!r.ok) throw new Error(`answered ${r.status}`)
  return { url: r.url, text: await r.text() }
}

/** A page from this computer or an address, with its stylesheets inside it. */
async function pageOf(target, ua) {
  if (/^https?:/i.test(target)) {
    const got = await getText(target, ua)
    return onePage(got.text, got.url, async (u) => (await getText(u, ua)).text)
  }
  // "/assets/site.css" in a built page starts at the site's root, which is the page's folder or one above it.
  const file = path.resolve(target), root = path.resolve(".")
  const read = (u) => {
    if (/^https?:/i.test(u) && !u.startsWith("http://page.invalid/")) return getText(u, ua).then((g) => g.text)
    const rel = decodeURIComponent(new URL(u).pathname).slice(1)
    for (let dir = path.dirname(file); ; dir = path.dirname(dir)) {
      const p = path.join(dir, rel)
      if (p.startsWith(dir + path.sep) && fs.existsSync(p)) return fs.readFileSync(p, "utf8")
      if (dir === root || dir === path.dirname(dir) || !dir.startsWith(root)) throw new Error("not found")
    }
  }
  return onePage(fs.readFileSync(file, "utf8"), "http://page.invalid/", async (u) => read(u))
}

/**
 * Scores pages without a paste: addresses (localhost too), .html files, folders and sitemaps. They're read here, on this
 * computer, so pages behind a local server work. Exits 1 when a page is below the pass mark or couldn't be read.
 */
async function scorePages(ctx, argv) {
  const ua = `resplash-cli/${ctx.version}`
  const project = ctx.opt("--project") ?? projectHere()
  const min = Number(ctx.opt("--min") ?? NaN), allowed = Number(ctx.opt("--allow-faults") ?? 0)
  const asked = argv.filter((a) => !a.startsWith("--"))
  if (!asked.length) throw new Error("Which pages? resplash score <addresses, .html files, folders or a sitemap.xml>")
  const targets = []
  for (const a of asked) {
    if (/\.xml(\?.*)?$/i.test(a)) targets.push(...sitemapUrls(/^https?:/i.test(a) ? (await getText(a, ua)).text : fs.readFileSync(a, "utf8")))
    else if (/^https?:/i.test(a)) targets.push(a)
    else if (/^(localhost|127\.0\.0\.1)(:|\/|$)/.test(a)) targets.push(`http://${a}`)
    else if (fs.existsSync(a)) targets.push(...(fs.statSync(a).isDirectory() ? htmlFiles(a) : [a]))
    else if (/^[\w-]+(\.[\w-]+)+(\/|$)/.test(a)) targets.push(`https://${a}`)
    else throw new Error(`Nothing at ${a}.`)
  }
  if (!targets.length) throw new Error("No pages there.")
  const signedIn = Boolean(readCreds())
  if (project && !signedIn) process.stderr.write("Not signed in, so these are scored without your project's design system. Run: resplash signin\n")
  const anonymous = !signedIn, anonId = `anon_${randomUUID()}`
  const pages = [], failed = []
  let batch = [], size = 0, threshold = 70
  const send = async () => {
    if (!batch.length) return
    const r = await mcp(ctx, "tools/call", { name: "pages_score", arguments: { anonId, ...(project && signedIn ? { projectId: project } : {}), pages: batch } }, { anonymous })
    const out = r.structuredContent ?? {}
    if (r.isError || out.error) throw new Error(out.error?.message ?? (r.content ?? []).map((c) => c.text).join(" ") ?? "Scoring failed.")
    threshold = out.threshold ?? threshold
    for (const p of out.pages) (p.error ? failed : pages).push(p)
    batch = []
    size = 0
  }
  for (const [i, t] of targets.entries()) {
    if (process.stderr.isTTY) process.stderr.write(`\rReading ${i + 1} of ${targets.length}   `)
    let page
    try {
      page = await pageOf(t, ua)
    } catch (e) {
      failed.push({ name: t, error: e.cause?.code === "ECONNREFUSED" ? "Nothing is running at that address." : e.message })
      continue
    }
    const bytes = Buffer.byteLength(page.html)
    if (batch.length === PAGES_AT_ONCE || size + bytes > SEND_BYTES) await send()
    batch.push({ name: t, html: page.html })
    size += bytes
  }
  await send()
  if (process.stderr.isTTY) process.stderr.write("\r\x1b[K")
  const pass = Number.isFinite(min) ? min : threshold
  pages.sort((a, b) => a.score - b.score)
  const below = pages.filter((p) => p.score < pass)
  // Grouped again here: a long list went out in several calls.
  const shared = new Map()
  for (const p of pages) for (const c of p.unseen ? [] : p.cuts) shared.set(c.id, { ...c, on: [...(shared.get(c.id)?.on ?? []), p.name] })
  const common = [...shared.values()].filter((c) => c.on.length > 1).sort((a, b) => b.on.length * b.points - a.on.length * a.points)
  const faults = pages.reduce((n, p) => n + (p.accessibility?.faults ?? 0), 0)
  if (below.length || failed.length || faults > allowed) process.exitCode = 1
  if (ctx.flag("--json")) return void process.stdout.write(JSON.stringify({ threshold: pass, below: below.length, accessibilityFaults: faults, shared: common.map(({ title, gate, howTo, on }) => ({ title, gate, howTo, pages: on })), pages, failed }, null, 2) + "\n")
  const lines = []
  for (const p of pages) {
    lines.push(`${String(p.score).padStart(3)}  ${p.score < pass ? "below" : "pass "}  ${p.name}`)
    if (p.unseen) lines.push("            This page draws itself in the browser, so there was nothing to read. Capture it with frame_capture_script and send that HTML.")
    else if (p.score < pass) for (const c of p.cuts.slice(0, 3)) lines.push(`            +${c.points}  ${c.title}`)
    for (const f of (p.accessibility?.findings ?? []).filter((x) => x.kind === "fault")) lines.push(`            fault  ${f.title}${f.count > 1 ? ` (${f.count})` : ""}, WCAG ${f.wcag}`, ...f.places.slice(0, 1).map((x) => `                   ${x}`))
  }
  for (const f of failed) lines.push(`  –  not read  ${f.name}: ${f.error}`)
  if (common.length) lines.push("", "On several pages, so probably one fix in the layout:", ...common.slice(0, 6).flatMap((c) => [`  ${c.title} (${c.on.length} pages)`, ...(c.howTo ? [`    ${c.howTo}`] : [])]))
  lines.push("", `${pages.length - below.length} of ${pages.length} pass at ${pass}.${failed.length ? ` ${failed.length} couldn't be read.` : ""}${faults ? ` ${faults} accessibility ${faults === 1 ? "fault" : "faults"} to fix.` : " No accessibility faults found, which automatic checks can only say about part of a page."}`)
  process.stdout.write(lines.join("\n") + "\n")
}

const projectHere = () => {
  try {
    return JSON.parse(fs.readFileSync(".resplash.json", "utf8")).projectId ?? null
  } catch {
    return null
  }
}

async function listTools(ctx) {
  const r = await mcp(ctx, "tools/list", {})
  if (ctx.flag("--json")) return void process.stdout.write(JSON.stringify(r.tools, null, 2) + "\n")
  const w = Math.max(...r.tools.map((t) => t.name.length))
  for (const t of r.tools) process.stdout.write(`${t.name.padEnd(w)}  ${t.title ?? ""}${t.annotations?.readOnlyHint ? "" : "  (changes things)"}\n`)
}

export async function designCommand(cmd, argv, ctx) {
  try {
    if (cmd === "signin") await signin(ctx)
    else if (cmd === "signout") await signout(ctx)
    else if (cmd === "tools") await listTools(ctx)
    else if (cmd === "call") await callTool(ctx, argv)
    else if (cmd === "open") await openApp(ctx, argv)
    else if (cmd === "score") await scorePages(ctx, argv)
  } catch (e) {
    process.stderr.write(`resplash: ${e.message}\n`)
    process.exit(1)
  }
}
