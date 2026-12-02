#!/usr/bin/env node
/**
 * resplash: check code against your connected design system, locally or in CI.
 *
 *   npx github:resplashlabs/resplash-app check                    every tracked source file
 *   npx github:resplashlabs/resplash-app check src/app            files under a path
 *   npx github:resplashlabs/resplash-app check --changed origin/main   only lines changed since a ref
 *   npx github:resplashlabs/resplash-app check --github           annotations and a job summary (GitHub Actions)
 *   npx github:resplashlabs/resplash-app check --json             machine-readable
 *   npx github:resplashlabs/resplash-app init --project p_…       writes .resplash.json
 *
 * Reads .resplash.json ({ "projectId": "p_…", "include": [], "exclude": [], "allowKits": [] })
 * and the token from RESPLASH_TOKEN (make one with the Resplash connector:
 * account_token_create). The checks run on the Resplash server against the
 * project's connected design system; this script only collects files and
 * prints what comes back. Errors exit 1, warnings don't.
 *
 * `resplash-ignore <rule>: <reason>` on a line, or the line above, skips it.
 * The reason is required.
 *
 * MIT licence. No dependencies; Node 18 or later.
 */
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

const VERSION = "0.4.0"
const SERVER = process.env.RESPLASH_SERVER || "https://mcp.resplash.site"
const SOURCE = /\.(tsx|jsx|ts|js|mjs|cjs|css|scss|sass|less|vue|svelte|astro|html?|mdx|dart)$/i
const DEFAULT_EXCLUDE = ["**/node_modules/**", "**/.next/**", "**/dist/**", "**/build/**", "**/out/**", "**/coverage/**", "**/.dart_tool/**", "**/*.min.*", "**/*.d.ts", "**/*.generated.*", "**/generated/**", "**/*.g.dart", "**/*.freezed.dart"]
const MAX_FILE = 400_000
const BATCH_FILES = 50
const BATCH_BYTES = 1_500_000

const argv = process.argv.slice(2)
const cmd = argv[0] && !argv[0].startsWith("-") ? argv.shift() : "check"
const flag = (name) => argv.includes(name)
const opt = (name) => {
  const i = argv.indexOf(name)
  if (i < 0) return undefined
  const v = argv[i + 1]
  argv.splice(i, 2)
  return v
}

function die(message, code = 2) {
  process.stderr.write(`resplash: ${message}\n`)
  process.exit(code)
}

function git(args) {
  try {
    return execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] })
  } catch (e) {
    die(`git ${args.join(" ")} failed: ${String(e.stderr || e.message).trim().split("\n")[0]}`)
  }
}

/** A glob as a regex: ** for any folders, * within one name. */
function globRe(glob) {
  let re = ""
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i]
    if (c === "*" && glob[i + 1] === "*") {
      re += glob[i + 2] === "/" ? "(?:.*/)?" : ".*"
      i += glob[i + 2] === "/" ? 2 : 1
    } else if (c === "*") re += "[^/]*"
    else if (c === "?") re += "[^/]"
    else re += c.replace(/[.+^${}()|[\]\\]/g, "\\$&")
  }
  return new RegExp(`^${re}$`)
}

function readConfig(file) {
  if (!fs.existsSync(file)) die(`No ${file}. Run \`npx github:resplashlabs/resplash-app init --project <id>\`, or ask Claude to set up Resplash checks.`)
  let c
  try {
    c = JSON.parse(fs.readFileSync(file, "utf8"))
  } catch (e) {
    die(`${file} isn't valid JSON: ${e.message}`)
  }
  if (typeof c.projectId !== "string" || !/^p_[A-Za-z0-9_-]+$/.test(c.projectId)) die(`${file} needs a projectId (p_…). Ask Claude for your Resplash project's id.`)
  return c
}

/** Lines added or changed per file since a ref: { file: Set<line> }. */
function changedLines(ref) {
  const out = new Map()
  const diff = git(["diff", "--unified=0", "--no-color", "--diff-filter=ACMR", `${ref}...HEAD`])
  let file = null
  for (const line of diff.split("\n")) {
    if (line.startsWith("+++ ")) {
      file = line.startsWith("+++ b/") ? line.slice(6) : null
      if (file && !out.has(file)) out.set(file, new Set())
      continue
    }
    const h = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/.exec(line)
    if (h && file) {
      const start = Number(h[1])
      const count = h[2] === undefined ? 1 : Number(h[2])
      for (let i = 0; i < count; i++) out.get(file).add(start + i)
    }
  }
  return out
}

function collect(config, paths, changed) {
  const include = (config.include ?? []).map(globRe)
  const exclude = [...DEFAULT_EXCLUDE, ...(config.exclude ?? [])].map(globRe)
  const tracked = changed ? [...changed.keys()] : git(["ls-files", "-z", "--cached", "--others", "--exclude-standard", ...paths]).split("\0").filter(Boolean)
  return tracked.filter((f) => {
    if (!SOURCE.test(f)) return false
    if (paths.length && changed && !paths.some((p) => f === p || f.startsWith(p.replace(/\/?$/, "/")))) return false
    if (include.length && !include.some((re) => re.test(f))) return false
    if (exclude.some((re) => re.test(f))) return false
    return fs.existsSync(f) && fs.statSync(f).isFile()
  })
}

async function send(config, token, batch, tries = 0) {
  let res
  try {
    res = await fetch(`${config.server || SERVER}/api/check`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json", "user-agent": `resplash-cli/${VERSION}` },
      body: JSON.stringify({ projectId: config.projectId, files: batch, allowKits: config.allowKits ?? [] }),
    })
  } catch (e) {
    die(`Couldn't reach ${config.server || SERVER}: ${e.message}`)
  }
  const body = await res.json().catch(() => ({}))
  if (res.status === 429 && tries < 3) {
    await new Promise((r) => setTimeout(r, 30_000))
    return send(config, token, batch, tries + 1)
  }
  if (!res.ok) die(body.error || `The server answered ${res.status}.`)
  return body
}

/** Workflow commands: escape the message and the properties as GitHub expects. */
const ghData = (s) => String(s).replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A")
const ghProp = (s) => ghData(s).replace(/:/g, "%3A").replace(/,/g, "%2C")
const mdCell = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\n/g, " ")

async function check() {
  const configFile = opt("--config") ?? ".resplash.json"
  const ref = opt("--changed")
  const github = flag("--github")
  const asJson = flag("--json")
  const paths = argv.filter((a) => !a.startsWith("--"))
  const config = readConfig(configFile)
  const token = process.env.RESPLASH_TOKEN
  if (!token) die("RESPLASH_TOKEN isn't set. Ask Claude to make a token with the Resplash connector (account_token_create), then add it as an environment variable or a CI secret. Never commit it.")

  const changed = ref ? changedLines(ref) : null
  const files = collect(config, paths, changed)
  const skipped = []
  const batches = [[]]
  let bytes = 0
  for (const f of files) {
    const text = fs.readFileSync(f, "utf8")
    if (text.length > MAX_FILE || text.includes("\0")) {
      skipped.push(f)
      continue
    }
    if (batches.at(-1).length >= BATCH_FILES || bytes + text.length > BATCH_BYTES) {
      batches.push([])
      bytes = 0
    }
    batches.at(-1).push({ path: f, text })
    bytes += text.length
  }

  let findings = []
  let system = null
  let more = 0
  for (const batch of batches.filter((b) => b.length)) {
    const r = await send(config, token, batch)
    system = r.system
    more += r.more ?? 0
    findings.push(...(r.findings ?? []))
  }
  // On a diff, only findings on the lines this change touched.
  if (changed) findings = findings.filter((f) => changed.get(f.file)?.has(f.line))
  const errors = findings.filter((f) => f.severity === "error")
  const warnings = findings.filter((f) => f.severity !== "error")

  if (asJson) process.stdout.write(JSON.stringify({ system, files: files.length - skipped.length, skipped, errors: errors.length, warnings: warnings.length, findings, more }, null, 2) + "\n")
  else {
    for (const f of findings) {
      process.stdout.write(`${f.file}:${f.line}  ${f.severity === "error" ? "error" : "warn "}  ${f.rule}  ${f.message}\n${f.suggestion ? `    → ${f.suggestion}\n` : ""}`)
    }
    const scope = ref ? `lines changed since ${ref} in ${files.length - skipped.length} file(s)` : `${files.length - skipped.length} file(s)`
    process.stdout.write(`\nResplash check against ${system ?? "your design system"}: ${errors.length} error(s), ${warnings.length} warning(s) in ${scope}.${more ? ` ${more} more not shown.` : ""}${skipped.length ? ` Skipped ${skipped.length} large or binary file(s).` : ""}\n`)
  }

  if (github) {
    for (const f of findings.slice(0, 200)) {
      const level = f.severity === "error" ? "error" : "warning"
      process.stdout.write(`::${level} file=${ghProp(f.file)},line=${f.line},title=${ghProp(`Resplash ${f.rule}`)}::${ghData(f.message + (f.suggestion ? `\nFix: ${f.suggestion}` : ""))}\n`)
    }
    const summary = process.env.GITHUB_STEP_SUMMARY
    if (summary) {
      const head = errors.length ? `### Resplash check: ${errors.length} error(s), ${warnings.length} warning(s)` : `### Resplash check passed${warnings.length ? ` with ${warnings.length} warning(s)` : ""}`
      const rows = findings.slice(0, 100).map((f) => `| ${mdCell(f.severity)} | \`${mdCell(f.file)}:${f.line}\` | ${mdCell(f.rule)} | ${mdCell(f.message)} | ${mdCell(f.suggestion)} |`)
      const table = rows.length ? `\n\n| | Where | Rule | What | Fix |\n| --- | --- | --- | --- | --- |\n${rows.join("\n")}${findings.length > 100 ? `\n\n${findings.length - 100} more in the log.` : ""}` : ""
      fs.appendFileSync(summary, `${head}\n\nAgainst ${system ?? "the connected design system"}, ${ref ? `on the lines this change touched (since \`${ref.slice(0, 12)}\`)` : "on every source file"}. Skip a line with \`resplash-ignore <rule>: <reason>\`; the reason is required.${table}\n`)
    }
  }
  process.exit(errors.length ? 1 : 0)
}

function init() {
  const project = opt("--project")
  if (!project || !/^p_[A-Za-z0-9_-]+$/.test(project)) die("init needs --project p_… (ask Claude for your Resplash project's id).")
  const file = ".resplash.json"
  const prev = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {}
  fs.writeFileSync(file, JSON.stringify({ ...prev, projectId: project, include: prev.include ?? [], exclude: prev.exclude ?? [], allowKits: prev.allowKits ?? [] }, null, 2) + "\n")
  process.stdout.write(`Wrote ${file} for ${project}. Set RESPLASH_TOKEN, then run \`npx github:resplashlabs/resplash-app check\`.\n`)
}

if (cmd === "check") await check()
else if (cmd === "init") init()
else if (cmd === "version" || flag("--version")) process.stdout.write(`${VERSION}\n`)
else {
  process.stdout.write(fs.readFileSync(new URL(import.meta.url), "utf8").split("*/")[0].replace(/^#!.*\n\/\*\*\n/, "").replace(/^ \* ?/gm, "") + "\n")
  process.exit(cmd === "help" ? 0 : 2)
}
