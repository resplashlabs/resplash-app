/**
 * The computer link (RES-220): this machine, signed in with Resplash, runs what
 * the person's agents ask of it through the dev MCP, inside the folders the
 * person allowed here, one by one.
 *
 *   resplash login [--name "Felix's PC"] [--no-browser]   signs in: approve the code in the team space
 *   resplash allow <folder…>                              lets agents work in a folder (and below it)
 *   resplash disallow <folder…>                           takes one away again
 *   resplash folders                                      lists the allowed folders
 *   resplash connect                                      keeps the connection and runs commands; Ctrl-C stops
 *   resplash pause                                        stops new commands at once (resume in the team space)
 *   resplash status                                       what this computer is signed in as
 *   resplash logout                                       removes this computer and its token
 *
 * The machine holds the connection: connect polls the server, claims each
 * command once, runs it here and posts the result. Nothing reaches in. Files
 * are read and written only inside the allowed folders (symlinks resolved), and
 * commands start in one. A shell command runs as you and can reach further, so
 * deleting, pushing, installing and starting a local agent wait for your yes in
 * the team space; only a signed-in person can give it there, not this token.
 *
 * Kept in ~/.resplash (the token readable only by you): machine.json, folders.json,
 * and runs/ for local agents' output.
 */
import { spawn, spawnSync } from "node:child_process"
import { randomBytes } from "node:crypto"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

import { globRe } from "./glob.mjs"

const HOME = process.env.RESPLASH_HOME || path.join(os.homedir(), ".resplash")
const CONFIG = path.join(HOME, "machine.json")
const FOLDERS = path.join(HOME, "folders.json")
const RUNS = path.join(HOME, "runs")
const LEDGER = path.join(HOME, "started.json")
const WIN = process.platform === "win32"
const OS = WIN ? "windows" : process.platform === "darwin" ? "mac" : process.platform === "linux" ? "linux" : "other"
const SKIP_DIRS = new Set(["node_modules", ".git", ".next", "dist", "build", "out", "coverage", ".turbo", ".vercel", ".dart_tool", ".venv", "__pycache__", "target"])
const MAX_READ = 5_000_000
const MAX_OUTPUT = 100_000
const MAX_SHELLS = 4
const MAX_LIST = 1000
const MAX_SCAN = 20_000

// ------------------------------------------------------------------ helpers

const say = (s) => process.stdout.write(`${s}\n`)
function fail(message, code = 2) {
  process.stderr.write(`resplash: ${message}\n`)
  process.exit(code)
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const stamp = () => new Date().toLocaleTimeString()

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"))
  } catch {
    return fallback
  }
}
function writePrivate(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 })
  fs.writeFileSync(file, JSON.stringify(value, null, 2) + "\n", { mode: 0o600 })
  if (!WIN) fs.chmodSync(file, 0o600)
}
const config = () => readJson(CONFIG, null)
const folders = () => readJson(FOLDERS, { folders: [] }).folders.filter((f) => typeof f === "string")

async function post(server, route, body, token) {
  const res = await fetch(`${server}/api/dev/${route}`, {
    method: "POST",
    headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}), "user-agent": `resplash-cli/${globalThis.RESPLASH_VERSION ?? "dev"}` },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  })
  const json = await res.json().catch(() => ({}))
  return { status: res.status, body: json }
}

// ------------------------------------------------------------------ paths

const norm = (p) => (WIN ? p.toLowerCase() : p)
/** child is the folder itself or somewhere below it. */
function within(child, parent) {
  const rel = path.relative(norm(parent), norm(child))
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel))
}
/**
 * The real path of p, so a symlink can't lead out of a folder: each link on the way is followed,
 * a dangling one too (writing through it would create its target), and what doesn't exist yet is
 * joined onto the real path of what does.
 */
function realish(p, depth = 0) {
  if (depth > 40) throw new Error(`${p} goes through too many links.`)
  let cur = path.resolve(p)
  const rest = []
  for (;;) {
    try {
      return path.join(fs.realpathSync.native(cur), ...rest.reverse())
    } catch {
      let link = null
      try {
        if (fs.lstatSync(cur).isSymbolicLink()) link = fs.readlinkSync(cur)
      } catch {}
      // A link whose target is missing: carry on from where it points.
      if (link !== null) return realish(path.join(path.resolve(path.dirname(cur), link), ...rest.reverse()), depth + 1)
      const up = path.dirname(cur)
      if (up === cur) return path.resolve(p)
      rest.push(path.basename(cur))
      cur = up
    }
  }
}

/** Resolves a path an agent sent: absolute, or relative to the first allowed folder. Throws outside the allowed folders. */
export function allowedPath(raw, list = folders()) {
  if (!list.length) throw new Error("No folders are allowed on this computer yet. Ask the person to run: resplash allow <folder>")
  if (typeof raw !== "string" || !raw.trim()) throw new Error("Give a path.")
  const expanded = raw.trim().replace(/^~(?=$|[\\/])/, os.homedir())
  const abs = realish(path.isAbsolute(expanded) ? expanded : path.join(list[0], expanded))
  const home = list.find((f) => within(abs, realish(f)))
  if (!home) throw new Error(`${raw} is outside the folders allowed on this computer: ${list.join(", ")}.`)
  return { abs, folder: home }
}

const isBinary = (buf) => buf.subarray(0, 8000).includes(0)

// ------------------------------------------------------------------ what a command does

const running = new Map() // id -> { id, kind, summary, since, child?, log? }

function tail(s, max = MAX_OUTPUT) {
  return s.length > max ? `…${s.slice(-max)}` : s
}

/** Ends everything this computer is running for agents: shell commands and local agents, with what they started. */
function stopRunning(why) {
  let n = 0
  for (const r of running.values()) {
    if (!r.child) continue
    if (r.log) {
      try {
        fs.appendFileSync(r.log, `\n${why}\n`)
      } catch {}
    }
    killTree(r.child)
    n++
  }
  return n
}

function killTree(child) {
  if (!child.pid) return
  try {
    if (WIN) spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore", windowsHide: true })
    else process.kill(-child.pid, "SIGKILL")
  } catch {
    try {
      child.kill("SIGKILL")
    } catch {}
  }
}

/** Where a command lives on the PATH, or null: the first match `where` (Windows) or `which` gives. */
function commandPath(name) {
  const r = spawnSync(WIN ? "where" : "which", [name], { encoding: "utf8", windowsHide: true })
  return r.status === 0 ? (r.stdout.split(/\r?\n/).map((x) => x.trim()).find(Boolean) ?? null) : null
}

function hasCommand(name) {
  const r = spawnSync(WIN ? "where" : "which", [name], { stdio: "ignore", windowsHide: true })
  return r.status === 0
}

function shellFor(kind) {
  if (kind === "cmd") return { file: process.env.ComSpec || "cmd.exe", args: (c) => ["/d", "/s", "/c", c], verbatim: true }
  if (kind === "powershell" || (kind === "default" && WIN)) {
    const ps = WIN ? (hasCommand("pwsh") ? "pwsh" : "powershell.exe") : "pwsh"
    return { file: ps, args: (c) => ["-NoProfile", "-NonInteractive", "-Command", c] }
  }
  if (kind === "bash" || (kind === "default" && fs.existsSync("/bin/bash"))) return { file: WIN ? "bash" : "/bin/bash", args: (c) => ["-lc", c] }
  // On Windows, sh is whichever one is on the PATH (Git for Windows ships one).
  return { file: WIN ? "sh" : "/bin/sh", args: (c) => ["-c", c] }
}

function runShell(cmd) {
  const a = cmd.args
  const cwd = a.cwd ? allowedPath(a.cwd).abs : allowedPath(folders()[0]).abs
  if (!fs.existsSync(cwd) || !fs.statSync(cwd).isDirectory()) throw new Error(`${a.cwd ?? cwd} isn't a folder.`)
  const sh = shellFor(a.shell ?? "default")
  return new Promise((resolve) => {
    const started = Date.now()
    let out = "", err = "", timedOut = false
    const child = spawn(sh.file, sh.args(a.command), { cwd, env: process.env, windowsHide: true, detached: !WIN, windowsVerbatimArguments: sh.verbatim === true, stdio: ["ignore", "pipe", "pipe"] })
    running.set(cmd.id, { id: cmd.id, kind: "shell", summary: cmd.summary, since: new Date().toISOString(), child })
    child.stdout.on("data", (d) => (out = tail(out + d.toString("utf8"), MAX_OUTPUT * 2)))
    child.stderr.on("data", (d) => (err = tail(err + d.toString("utf8"), MAX_OUTPUT * 2)))
    const timer = setTimeout(() => {
      timedOut = true
      killTree(child)
    }, (a.timeout ?? 120) * 1000)
    const done = (code, signal, spawnError) => {
      clearTimeout(timer)
      running.delete(cmd.id)
      resolve({ exitCode: code, ...(signal ? { signal } : {}), timedOut, cwd, shell: path.basename(sh.file), stdout: tail(out), stderr: tail(err) + (spawnError ? `\n${spawnError}` : ""), ms: Date.now() - started })
    }
    child.on("error", (e) => done(null, null, `Couldn't start ${sh.file}: ${e.message}`))
    child.on("close", (code, signal) => done(code, signal))
  })
}

function startAgent(cmd) {
  const a = cmd.args
  const cwd = a.cwd ? allowedPath(a.cwd).abs : allowedPath(folders()[0]).abs
  const bin = a.agent === "codex" ? "codex" : a.agent === "antigravity" ? "agy" : "claude"
  if (!hasCommand(bin)) throw new Error(`${bin} isn't installed on this computer, or isn't on its PATH.`)
  const id = `run_${randomBytes(6).toString("hex")}`
  fs.mkdirSync(RUNS, { recursive: true, mode: 0o700 })
  const logFile = path.join(RUNS, `${id}.log`)
  const fd = fs.openSync(logFile, "a", 0o600)
  let child
  if (bin === "agy") {
    // Antigravity takes the prompt as an argument, not on stdin. It's started directly, never through a
    // shell, so nothing an agent wrote is parsed as a command; a script launcher (agy.cmd) would need a shell.
    const exe = commandPath("agy")
    if (!exe || (WIN && !/\.exe$/i.test(exe))) {
      fs.closeSync(fd)
      throw new Error(`agy on this computer is ${exe ?? "missing"}, not a program Resplash can start without a shell. Install the Antigravity CLI with its installer, which puts agy.exe on the PATH.`)
    }
    child = spawn(exe, ["-p", a.prompt], { cwd, env: process.env, shell: false, windowsHide: true, detached: !WIN, stdio: ["ignore", fd, fd] })
  } else {
    // The prompt goes in on stdin, so nothing an agent wrote is ever parsed by a shell.
    const line = bin === "codex" ? "codex exec -" : "claude -p"
    // Its own process group (on Windows, taskkill /T), so a stop ends the agent and everything it started, not only the shell.
    child = spawn(line, { cwd, env: process.env, shell: true, windowsHide: true, detached: !WIN, stdio: ["pipe", fd, fd] })
    child.stdin.end(a.prompt)
  }
  const rec = { id, kind: "agent", summary: cmd.summary, since: new Date().toISOString(), child, log: logFile, cwd, agent: bin }
  running.set(id, rec)
  child.on("close", (code) => {
    fs.closeSync(fd)
    running.delete(id)
    writePrivate(path.join(RUNS, `${id}.json`), { id, agent: bin, cwd, since: rec.since, ended: new Date().toISOString(), exitCode: code })
  })
  child.on("error", (e) => fs.appendFileSync(logFile, `\nCouldn't start ${bin}: ${e.message}\n`))
  const NOTE = {
    claude: "Claude Code runs headless with the permissions in that folder's .claude settings; it can't ask for more.",
    agy: "Antigravity runs headless with the permissions in its settings (permissions.allow); it can't ask for more, and calls it isn't allowed to make are skipped.",
    codex: "",
  }
  return { run: id, started: true, agent: bin, cwd, note: `${NOTE[bin]} Follow it with machine_agent_status.`.trim() }
}

/** The last max bytes of a file, read from its end, however long it has grown. */
function readTail(file, max) {
  const fd = fs.openSync(file, "r")
  try {
    const size = fs.fstatSync(fd).size
    const len = Math.min(size, max)
    const buf = Buffer.alloc(len)
    fs.readSync(fd, buf, 0, len, size - len)
    return `${size > max ? "…" : ""}${buf.toString("utf8")}`
  } finally {
    fs.closeSync(fd)
  }
}

function runStatus(cmd) {
  const id = String(cmd.args.run ?? "")
  if (!/^run_[0-9a-f]{12}$/.test(id)) throw new Error("No run with that id.")
  const logFile = path.join(RUNS, `${id}.log`)
  if (!fs.existsSync(logFile)) throw new Error("No run with that id on this computer.")
  const live = running.get(id)
  const ended = readJson(path.join(RUNS, `${id}.json`), null)
  return { run: id, running: Boolean(live), ...(ended ? { exitCode: ended.exitCode, ended: ended.ended } : {}), output: readTail(logFile, 20_000) }
}

function listDir(cmd) {
  const { abs } = allowedPath(cmd.args.path)
  if (!fs.statSync(abs).isDirectory()) throw new Error(`${cmd.args.path} isn't a folder.`)
  const all = fs.readdirSync(abs, { withFileTypes: true })
  const entries = all.slice(0, MAX_LIST).map((e) => {
    let size, modified
    try {
      const st = fs.statSync(path.join(abs, e.name))
      size = st.isFile() ? st.size : undefined
      modified = st.mtime.toISOString()
    } catch {}
    return { name: e.name, kind: e.isDirectory() ? "folder" : e.isSymbolicLink() ? "link" : "file", ...(size !== undefined ? { size } : {}), ...(modified ? { modified } : {}) }
  })
  return { path: abs, entries: entries.sort((x, y) => (x.kind === y.kind ? x.name.localeCompare(y.name) : x.kind === "folder" ? -1 : 1)), total: all.length, ...(all.length > MAX_LIST ? { complete: false, note: `Showing ${MAX_LIST} of ${all.length} entries. List a folder inside it, or search, to see the rest.` } : { complete: true }) }
}

function readFile(cmd) {
  const { abs } = allowedPath(cmd.args.path)
  const st = fs.statSync(abs)
  if (!st.isFile()) throw new Error(`${cmd.args.path} isn't a file.`)
  if (st.size > MAX_READ) throw new Error(`${cmd.args.path} is over 5 MB; search it instead.`)
  const buf = fs.readFileSync(abs)
  if (isBinary(buf)) throw new Error(`${cmd.args.path} isn't text.`)
  const lines = buf.toString("utf8").split(/\r?\n/)
  const from = Math.min(cmd.args.offset ?? 0, lines.length)
  const to = Math.min(lines.length, from + (cmd.args.limit ?? 2000))
  const width = String(to).length
  const text = lines.slice(from, to).map((l, i) => `${String(from + i + 1).padStart(width)}\t${l.length > 2000 ? `${l.slice(0, 2000)}…` : l}`).join("\n")
  return { path: abs, lines: lines.length, from: from + 1, to, text }
}

function writeFile(cmd) {
  const { abs } = allowedPath(cmd.args.path)
  fs.mkdirSync(path.dirname(abs), { recursive: true })
  const existed = fs.existsSync(abs)
  if (cmd.args.mode === "create") fs.writeFileSync(abs, cmd.args.content, { flag: "wx" })
  else if (cmd.args.mode === "append") fs.appendFileSync(abs, cmd.args.content)
  else fs.writeFileSync(abs, cmd.args.content)
  return { path: abs, bytes: Buffer.byteLength(cmd.args.content), created: !existed }
}

function editFile(cmd) {
  const { abs } = allowedPath(cmd.args.path)
  const text = fs.readFileSync(abs, "utf8")
  const crlf = text.includes("\r\n")
  const fix = (s) => (crlf && !s.includes("\r\n") ? s.replace(/\n/g, "\r\n") : s)
  const old = fix(cmd.args.old)
  const next = fix(cmd.args.new)
  const count = text.split(old).length - 1
  if (!count) throw new Error(`The text to replace isn't in ${cmd.args.path}. Read it again and copy it exactly.`)
  if (count > 1 && !cmd.args.all) throw new Error(`That text is in ${cmd.args.path} ${count} times. Give more of it so it's unique, or set all.`)
  fs.writeFileSync(abs, cmd.args.all ? text.split(old).join(next) : text.replace(old, () => next))
  return { path: abs, replaced: cmd.args.all ? count : 1 }
}

function search(cmd) {
  const a = cmd.args
  const roots = a.path ? [allowedPath(a.path).abs] : folders().map((f) => realish(f))
  let re
  try {
    re = a.regex ? new RegExp(a.pattern) : null
  } catch (e) {
    throw new Error(`That isn't a valid regular expression: ${e.message}`)
  }
  const match = re ? (l) => re.test(l) : (l) => l.includes(a.pattern)
  const glob = a.glob ? globRe(a.glob, { ignoreCase: WIN }) : null
  const matches = []
  let scanned = 0
  const full = () => matches.length >= 200 || scanned >= MAX_SCAN
  const scanFile = (p, rel) => {
    if (glob && !glob.test(rel)) return
    scanned++
    let buf
    try {
      if (fs.statSync(p).size > 1_000_000) return
      buf = fs.readFileSync(p)
    } catch {
      return
    }
    if (isBinary(buf)) return
    const lines = buf.toString("utf8").split(/\r?\n/)
    for (let i = 0; i < lines.length && matches.length < 200; i++) if (match(lines[i])) matches.push({ file: p, line: i + 1, text: lines[i].slice(0, 300) })
  }
  const walk = (dir, root) => {
    let entries
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true })
    } catch {
      return
    }
    for (const e of entries) {
      if (full()) return
      const p = path.join(dir, e.name)
      if (e.isDirectory()) {
        if (!SKIP_DIRS.has(e.name)) walk(p, root)
      } else if (e.isFile()) scanFile(p, path.relative(root, p).split(path.sep).join("/"))
    }
  }
  for (const r of roots) {
    if (full()) break
    if (fs.statSync(r).isFile()) scanFile(r, path.basename(r))
    else walk(r, r)
  }
  const stopped = matches.length >= 200 ? "Stopped at 200 matches" : scanned >= MAX_SCAN ? `Stopped after ${MAX_SCAN} files, before the end` : null
  return { matches, filesScanned: scanned, complete: !stopped, ...(stopped ? { note: `${stopped}: files not searched may also match. Narrow the path, pattern or glob.` } : {}) }
}

function remove(cmd) {
  const { abs } = allowedPath(cmd.args.path)
  if (folders().some((f) => within(realish(f), abs))) throw new Error("That would delete an allowed folder itself. Delete what's inside it instead, or disallow it here first.")
  if (!fs.existsSync(abs)) throw new Error(`${cmd.args.path} doesn't exist.`)
  fs.rmSync(abs, { recursive: true, force: false })
  return { path: abs, deleted: true }
}

/** Runs one command the server handed over. Anything that needed a yes must arrive with it. */
export async function execute(cmd) {
  if (cmd.needs?.length && cmd.approved !== true) throw new Error("This command needed the person's yes and didn't arrive with it.")
  switch (cmd.kind) {
    case "list":
      return listDir(cmd)
    case "read":
      return readFile(cmd)
    case "write":
      return writeFile(cmd)
    case "edit":
      return editFile(cmd)
    case "search":
      return search(cmd)
    case "delete":
      return remove(cmd)
    case "shell":
      return runShell(cmd)
    case "agent":
      return startAgent(cmd)
    case "run_status":
      return runStatus(cmd)
    default:
      throw new Error(`This version of resplash doesn't know ${cmd.kind}. Update it.`)
  }
}

// ------------------------------------------------------------------ commands

function openBrowser(url) {
  try {
    const [file, args] = WIN ? ["cmd", ["/c", "start", '""', url]] : process.platform === "darwin" ? ["open", [url]] : ["xdg-open", [url]]
    const child = spawn(file, args, { stdio: "ignore", detached: true, windowsHide: true })
    child.on("error", () => {}) // No browser launcher: the link is printed, so the person opens it themselves.
    child.unref()
  } catch {}
}

async function login(argv, server, version, opt, flag) {
  const prev = config()
  if (prev && !flag("--force")) return say(`This computer is already signed in as “${prev.name}” for ${prev.person}. Run resplash logout first, or login --force.`)
  const name = opt("--name") || os.hostname()
  const start = await post(server, "device", { name, os: OS, version }).catch((e) => fail(`Couldn't reach ${server}: ${e.message}`))
  if (start.status !== 200) fail(start.body.error ?? `The server answered ${start.status}.`)
  const d = start.body
  say(`To connect this computer, open:\n\n  ${d.verification_uri_complete}\n\nand check it shows this code:\n\n  ${d.user_code}\n\nSigned in as a developer, admin or superadmin in the Resplash team space. Waiting…`)
  if (!flag("--no-browser")) openBrowser(d.verification_uri_complete)
  const until = Date.now() + d.expires_in * 1000
  let wait = d.interval * 1000
  while (Date.now() < until) {
    await sleep(wait)
    const r = await post(server, "device/token", { device_code: d.device_code }).catch(() => null)
    if (!r) continue
    if (r.body.status === "pending") continue
    if (r.body.status === "slow_down") {
      wait += 2000
      continue
    }
    if (r.body.status === "ok") {
      writePrivate(CONFIG, { server, token: r.body.token, id: r.body.machine.id, name: r.body.machine.name, person: r.body.machine.email, at: new Date().toISOString() })
      return say(`\nSigned in as “${r.body.machine.name}” for ${r.body.machine.email}.\n\nNext:\n  resplash allow <folder>   for each folder your agents may work in\n  resplash connect          and keep it running while they work\n\nThen choose what each agent may do on your computers in the team space, Agents.`)
    }
    fail(r.body.status === "denied" ? "The sign-in was refused in the team space." : r.body.status === "expired" ? "The code expired. Run resplash login again." : (r.body.error ?? `Sign-in didn't finish (${r.body.status}).`), 1)
  }
  fail("The code expired. Run resplash login again.", 1)
}

function allow(argv, add) {
  const list = folders()
  const items = argv.filter((a) => !a.startsWith("--"))
  if (!items.length) fail(`Name a folder: resplash ${add ? "allow" : "disallow"} <folder>`)
  for (const raw of items) {
    const abs = realish(path.resolve(raw))
    if (add) {
      if (!fs.existsSync(abs) || !fs.statSync(abs).isDirectory()) fail(`${raw} isn't a folder.`)
      if (path.parse(abs).root === abs) fail("Allow a project folder, not a whole drive.")
      if (norm(abs) === norm(realish(os.homedir()))) fail("Allow a project folder, not your whole home folder.")
      if (within(realish(HOME), abs)) fail(`Don't allow a folder that holds ${HOME}: it keeps this computer's token.`)
      if (list.some((f) => within(abs, realish(f)))) {
        say(`${abs} is already allowed.`)
        continue
      }
      list.push(abs)
      say(`Allowed ${abs}. Agents can read, write and run commands in it and below it.`)
    } else {
      const i = list.findIndex((f) => norm(realish(f)) === norm(abs))
      if (i < 0) say(`${abs} wasn't allowed.`)
      else {
        list.splice(i, 1)
        say(`Disallowed ${abs}.`)
      }
    }
  }
  writePrivate(FOLDERS, { folders: list })
}

/** The commands this computer has started, kept on disk, so a command handed over again (its first answer lost, or after a restart) never runs twice. */
function ledger() {
  const seen = new Map(Object.entries(readJson(LEDGER, {})))
  const save = () => {
    const keep = [...seen.entries()].filter(([, at]) => Date.now() - at < 24 * 3600_000).slice(-500)
    writePrivate(LEDGER, Object.fromEntries(keep))
  }
  return { has: (id) => seen.has(id), add: (id) => (seen.set(id, Date.now()), save()) }
}

async function connect(version, flag) {
  const c = config() ?? fail("This computer isn't signed in. Run: resplash login")
  if (!folders().length) say("No folders are allowed yet, so agents can't do anything here. Run resplash allow <folder> in another terminal; connect picks it up.")
  say(`Connected as “${c.name}” for ${c.person}. Agents reach this computer while this runs; Ctrl-C stops it.`)
  let lastActive = 0, backoff = 0, wasPaused = false, waitingShown = 0, stoppedAt = null
  /** Removed in the team space: nothing it runs may outlive the connection. */
  const removed = (msg) => {
    const n = stopRunning("Stopped: this computer was removed in the team space.")
    fail(`${msg ?? "This computer was removed. Run resplash login again."}${n ? ` Stopped ${n} running command(s).` : ""}`, 1)
  }
  const started = ledger()
  const live = new Set() // started here and not yet finished
  const outbox = new Map() // id -> result not yet acknowledged by the server
  const queue = []

  /** Sends one result until the server has it. A refusal that won't change (the command is gone) drops it; anything else is tried again. */
  const deliver = async (id) => {
    const res = outbox.get(id)
    if (!res) return
    const r = await post(c.server, "machine", { op: "result", id, ...res }, c.token).catch(() => null)
    if (r?.status === 200 || (r?.status === 400 && /No command|wasn't handed/.test(r.body?.error ?? ""))) outbox.delete(id)
    else if (r?.status === 401) removed(r.body.error)
  }

  const runOne = async (cmd) => {
    live.add(cmd.id)
    started.add(cmd.id)
    say(`${stamp()}  ${cmd.agent?.name ?? "agent"}: ${cmd.summary}`)
    const t0 = Date.now()
    let res
    try {
      res = { ok: true, data: await execute(cmd) }
    } catch (e) {
      res = { ok: false, error: e.message }
    }
    if (!res.ok) say(`${stamp()}    failed: ${res.error}`)
    else if (cmd.kind === "shell") say(`${stamp()}    exit ${res.data.exitCode}${res.data.timedOut ? " (timed out)" : ""} in ${res.data.ms} ms`)
    outbox.set(cmd.id, { ...res, ms: Date.now() - t0 })
    live.delete(cmd.id)
    await deliver(cmd.id)
    lastActive = Date.now()
    pump()
  }
  const pump = () => {
    while (queue.length && (queue[0].kind !== "shell" || [...running.values()].filter((r) => r.kind === "shell").length < MAX_SHELLS)) runOne(queue.shift())
  }
  let stop = false
  process.on("SIGINT", () => {
    if (stop) process.exit(130)
    stop = true
    say("\nStopping. Commands and local agents already running are stopped too.")
    stopRunning("Stopped: resplash connect was closed.")
    setTimeout(() => process.exit(0), 300)
  })
  while (!stop) {
    for (const id of outbox.keys()) await deliver(id)
    const report = { version, folders: folders(), running: [...running.values()].map(({ id, kind, summary, since }) => ({ id, kind, summary, since })), unfinished: [...live, ...outbox.keys(), ...queue.map((q) => q.id)] }
    const r = await post(c.server, "machine", { op: "poll", report }, c.token).catch((e) => ({ status: 0, body: { error: e.message } }))
    if (r.status === 401) removed(r.body.error)
    if (r.status !== 200) {
      backoff = Math.min(30_000, backoff ? backoff * 2 : 2000)
      say(`${stamp()}  Couldn't reach Resplash (${r.body.error ?? r.status}). Trying again in ${Math.round(backoff / 1000)} s.`)
      await sleep(backoff)
      continue
    }
    backoff = 0
    if (r.body.stop && r.body.stop !== stoppedAt) {
      stoppedAt = r.body.stop
      const n = stopRunning("Stopped: Stop everything in the team space.")
      say(`${stamp()}  Stop everything: ${n ? `ended ${n} running command(s) and agent(s)` : "nothing was running"}. Resume in the team space, Machines.`)
    }
    if (r.body.paused !== wasPaused) {
      say(r.body.paused ? `${stamp()}  Paused: no new commands until it's resumed in the team space, Machines.` : `${stamp()}  Resumed.`)
      wasPaused = r.body.paused
    }
    if (r.body.waiting && r.body.waiting !== waitingShown) say(`${stamp()}  ${r.body.waiting} command(s) waiting for your yes in the team space: ${c.server}${r.body.approveAt}`)
    waitingShown = r.body.waiting
    for (const cmd of r.body.commands ?? []) {
      if (live.has(cmd.id) || outbox.has(cmd.id) || queue.some((q) => q.id === cmd.id)) continue
      if (started.has(cmd.id)) {
        // Started here before, but this run of connect has no result for it: connect was restarted while it ran.
        outbox.set(cmd.id, { ok: false, error: "The computer's connection restarted while this ran, so its result is lost. Check its effects before running it again." })
        await deliver(cmd.id)
        continue
      }
      lastActive = Date.now()
      queue.push(cmd)
    }
    pump()
    if (flag("--once") && !live.size && !queue.length && !outbox.size) break
    await sleep(Date.now() - lastActive < 60_000 || live.size || outbox.size ? 1000 : 4000)
  }
}

async function pause() {
  const c = config() ?? fail("This computer isn't signed in.")
  const r = await post(c.server, "machine", { op: "pause" }, c.token).catch((e) => fail(`Couldn't reach Resplash: ${e.message}`))
  if (r.status !== 200) fail(r.body.error ?? `The server answered ${r.status}.`)
  say(`Paused “${c.name}”: it gets no new commands. Resume it in the team space: ${c.server}/admin?view=machines`)
}

async function logout() {
  const c = config()
  if (!c) return say("This computer isn't signed in.")
  const r = await post(c.server, "machine", { op: "logout" }, c.token).catch(() => null)
  fs.rmSync(CONFIG, { force: true })
  say(r?.status === 200 ? `Signed out and removed “${c.name}”. Its token no longer works.` : `Removed the token here. Resplash couldn't be reached, so also remove “${c.name}” in the team space, Machines.`)
}

function status() {
  const c = config()
  if (!c) return say("Not signed in. Run: resplash login")
  const list = folders()
  say(`Signed in as “${c.name}” for ${c.person}, on ${c.server}.\nFolders agents may work in:${list.length ? list.map((f) => `\n  ${f}`).join("") : " none yet (resplash allow <folder>)."}\nPause, resume, approvals and the log: ${c.server}/admin?view=machines`)
}

export async function machineCommand(cmd, argv, { server, version, opt, flag }) {
  globalThis.RESPLASH_VERSION = version
  if (cmd === "login") return login(argv, server, version, opt, flag)
  if (cmd === "allow") return allow(argv, true)
  if (cmd === "disallow") return allow(argv, false)
  if (cmd === "folders") return void say(folders().join("\n") || "No folders allowed yet.")
  if (cmd === "connect") return connect(version, flag)
  if (cmd === "pause") return pause()
  if (cmd === "resume") return void say(`Resume in the team space, where only a signed-in person can: ${(config()?.server ?? server)}/admin?view=machines`)
  if (cmd === "status") return status()
  if (cmd === "logout") return logout()
}

export const MACHINE_COMMANDS = ["login", "allow", "disallow", "folders", "connect", "pause", "resume", "status", "logout"]
