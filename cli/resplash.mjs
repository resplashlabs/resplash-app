#!/usr/bin/env node
/**
 * resplash: check code against your connected design system, locally or in CI.
 *
 *   npx github:resplashlabs/resplash-app check                    every tracked source file
 *   npx github:resplashlabs/resplash-app check src/app            files under a path
 *   npx github:resplashlabs/resplash-app check --changed origin/main   only lines changed since a ref
 *   npx github:resplashlabs/resplash-app check --github           annotations and a job summary (GitHub Actions)
 *   npx github:resplashlabs/resplash-app check --json             machine-readable
 *   npx github:resplashlabs/resplash-app design-md                writes DESIGN.md for the connected system
 *   npx github:resplashlabs/resplash-app design-md --check        exits 1 when the committed DESIGN.md is stale
 *   npx github:resplashlabs/resplash-app init --project p_…       writes .resplash.json
 *   npx github:resplashlabs/resplash-app score localhost:3000 localhost:3000/pricing   scores pages: addresses, .html files, folders or a sitemap.xml
 *   npx github:resplashlabs/resplash-app score out --min 80 --json   a folder of built pages; exits 1 when one is below the mark or has an accessibility fault (--allow-faults 3 lets three through)
 *   npx github:resplashlabs/resplash-app claude-md                shows the Resplash block for CLAUDE.md and asks before adding it
 *   npx github:resplashlabs/resplash-app claude-md --yes          adds it without asking (for an agent the person already said yes to)
 *   npx github:resplashlabs/resplash-app claude-md --remove       takes it out again
 *
 * Resplash Design without the app: every connector tool, from any agent or harness (more in cli/design.mjs):
 *
 *   npx github:resplashlabs/resplash-app signin                   signs in with your email, once per computer
 *   npx github:resplashlabs/resplash-app tools                    lists the tools (--json for their schemas)
 *   npx github:resplashlabs/resplash-app open [project]           opens the app on a project in your browser
 *   npx github:resplashlabs/resplash-app call <tool> [json]       calls one, e.g. call gate_run '{"frameId":"f_…"}'
 *   npx github:resplashlabs/resplash-app signout
 *
 * Your computer, for your agents through the Resplash dev MCP (developers, admins and superadmins):
 *
 *   npx github:resplashlabs/resplash-app login                    signs this computer in: approve the code in the team space
 *   npx github:resplashlabs/resplash-app allow <folder…>          lets agents work in a folder, one by one (disallow, folders)
 *   npx github:resplashlabs/resplash-app connect                  keeps the connection and runs what agents ask; Ctrl-C stops
 *   npx github:resplashlabs/resplash-app pause                    stops new commands at once (resume in the team space)
 *   npx github:resplashlabs/resplash-app status | logout
 *
 *   Deleting, pushing, installing and starting a local agent wait for your yes in
 *   the team space. Files stay inside the allowed folders; a shell command runs
 *   as you. More in cli/machine.mjs.
 *
 * From the installed plugin folder, the third-party design skills it bundles (/resplash:pack):
 *
 *   node cli/resplash.mjs pack                         lists them, with their source and licence (--json)
 *   node cli/resplash.mjs pack find <words…>           the skills that fit a task, best first (--json)
 *   node cli/resplash.mjs pack path <skill>            prints a skill's folder, to use it in place
 *   node cli/resplash.mjs pack install <skill…|all>    copies skills into .claude/skills (--dest <dir>, --force),
 *                                                      each with its LICENSE, notices and SOURCE.md
 *   node cli/resplash.mjs pack credits                 prints their licences and notices
 *
 * Reads .resplash.json ({ "projectId": "p_…", "include": [], "exclude": [], "allowKits": [], "designMd": "DESIGN.md", "requireSignoff": false })
 * and the token from RESPLASH_TOKEN (make one with the Resplash connector:
 * account_token_create). The checks run on the Resplash server against the
 * project's connected design system; this script only collects files and
 * prints what comes back. Errors exit 1, warnings don't.
 *
 * `resplash-ignore <rule>: <reason>` on a line, or the line above, skips it.
 * The reason is required. When the repo has a DESIGN.md that Resplash
 * generated (or .resplash.json names one in designMd), `check` also fails
 * when it no longer matches the connected system. With "requireSignoff": true,
 * a change to a linked page fails until its frame is signed off in Resplash.
 *
 * MIT licence; the skills in pack/ keep their own licences. No dependencies; Node 18 or later.
 */
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { globRe } from "./glob.mjs"
import { DESIGN_COMMANDS, designCommand } from "./design.mjs"
import { MACHINE_COMMANDS, machineCommand } from "./machine.mjs"

// The package's own version, so a release that bumps package.json can't leave this behind.
const VERSION = JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url), "utf8")).version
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
  const include = (config.include ?? []).map((g) => globRe(g))
  const exclude = [...DEFAULT_EXCLUDE, ...(config.exclude ?? [])].map((g) => globRe(g))
  const tracked = changed ? [...changed.keys()] : git(["ls-files", "-z", "--cached", "--others", "--exclude-standard", ...paths]).split("\0").filter(Boolean)
  return tracked.filter((f) => {
    if (!SOURCE.test(f)) return false
    if (paths.length && changed && !paths.some((p) => f === p || f.startsWith(p.replace(/\/?$/, "/")))) return false
    if (include.length && !include.some((re) => re.test(f))) return false
    if (exclude.some((re) => re.test(f))) return false
    return fs.existsSync(f) && fs.statSync(f).isFile()
  })
}

async function api(config, token, route, payload, tries = 0) {
  let res
  try {
    res = await fetch(`${config.server || SERVER}/api/${route}`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json", "user-agent": `resplash-cli/${VERSION}` },
      body: JSON.stringify({ projectId: config.projectId, ...payload }),
    })
  } catch (e) {
    die(`Couldn't reach ${config.server || SERVER}: ${e.message}`)
  }
  const body = await res.json().catch(() => ({}))
  if (res.status === 429 && tries < 3) {
    await new Promise((r) => setTimeout(r, 30_000))
    return api(config, token, route, payload, tries + 1)
  }
  if (!res.ok) die(body.error || `The server answered ${res.status}.`)
  return body
}

const send = (config, token, batch) => api(config, token, "check", { files: batch, allowKits: config.allowKits ?? [], requireSignoff: config.requireSignoff === true })

const MARKER = "<!-- Generated by Resplash from the connected design system."
const norm = (s) => s.replace(/\r\n/g, "\n").replace(/[ \t]+$/gm, "").trimEnd()

/** The DESIGN.md this repo keeps in step with the system: the one .resplash.json names, or a DESIGN.md Resplash generated. */
function designMdPath(config) {
  if (typeof config.designMd === "string") return config.designMd
  if (config.designMd === false) return null
  return fs.existsSync("DESIGN.md") && fs.readFileSync("DESIGN.md", "utf8").startsWith(MARKER) ? "DESIGN.md" : null
}

function token() {
  const t = process.env.RESPLASH_TOKEN
  if (!t) die("RESPLASH_TOKEN isn't set. Ask Claude to make a token with the Resplash connector (account_token_create), then add it as an environment variable or a CI secret. Never commit it.")
  return t
}

async function designMd() {
  const config = readConfig(opt("--config") ?? ".resplash.json")
  const out = opt("--out") ?? (typeof config.designMd === "string" ? config.designMd : "DESIGN.md")
  const r = await api(config, token(), "design-md", {})
  const say = `${r.rationale.described} of ${r.rationale.total} tokens say why`
  if (flag("--check")) {
    const fresh = fs.existsSync(out) && norm(fs.readFileSync(out, "utf8")) === norm(r.markdown)
    process.stdout.write(fresh ? `${out} matches ${r.system}. ${say}.\n` : `${out} is ${fs.existsSync(out) ? "stale" : "missing"}. Run \`npx github:resplashlabs/resplash-app design-md\` and commit it.\n`)
    process.exit(fresh ? 0 : 1)
  }
  fs.writeFileSync(out, r.markdown)
  process.stdout.write(`Wrote ${out} for ${r.system}. ${say}${r.rationale.missing.length ? `; the rest say "No rationale" (add a description at the source)` : ""}.\n`)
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
  const tok = token()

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
    const r = await send(config, tok, batch)
    system = r.system
    more += r.more ?? 0
    findings.push(...(r.findings ?? []))
  }
  // On a diff, only findings on the lines this change touched.
  // A page that needs sign-off counts whichever of its lines changed.
  if (changed) findings = findings.filter((f) => f.rule === "needs-signoff" || changed.get(f.file)?.has(f.line))
  // A stale DESIGN.md counts on every run: the system can change without this repo changing.
  const mdPath = designMdPath(config)
  if (mdPath) {
    const r = await api(config, tok, "design-md", {})
    system ??= r.system
    const exists = fs.existsSync(mdPath)
    if (!exists || norm(fs.readFileSync(mdPath, "utf8")) !== norm(r.markdown))
      findings.push({ file: mdPath, line: 1, rule: "design-md-stale", severity: "error", message: exists ? `${mdPath} no longer matches ${r.system}.` : `${mdPath} is missing.`, suggestion: "Run `npx github:resplashlabs/resplash-app design-md` and commit the file" })
  }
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

/** The third-party skills bundled in ../pack (/resplash:pack). Only in the plugin folder, not in the npx package. */
function packData() {
  const dir = fileURLToPath(new URL("../pack/", import.meta.url))
  if (!fs.existsSync(path.join(dir, "pack.json")) || !fs.existsSync(path.join(dir, "pack.lock.json"))) die("The pack isn't in this copy of resplash. Run it from the installed plugin: node <plugin folder>/cli/resplash.mjs pack.")
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, "pack.json"), "utf8"))
  const lock = JSON.parse(fs.readFileSync(path.join(dir, "pack.lock.json"), "utf8"))
  const skills = manifest.sources.flatMap((src) => src.skills.filter((sk) => lock.skills[sk.id]).map((sk) => ({ ...sk, src, folder: path.join(dir, sk.id) })))
  return { dir, manifest, lock, skills }
}

/** The pack's skills ranked for a task: words in the id count most, then the area, then the use line. */
export function packFind(skills, words) {
  const terms = words.join(" ").toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !STOP.has(w))
  if (!terms.length) return []
  const stem = (w) => w.replace(/(ing|ies|es|s|ed)$/, "")
  const hit = (text, t) => text.includes(t) || text.includes(stem(t))
  return skills
    .map((s) => {
      const id = s.id.replace(/-/g, " "), area = (s.area || "").toLowerCase(), use = s.use.toLowerCase()
      const score = terms.reduce((n, t) => n + (hit(id, t) ? 3 : 0) + (hit(area, t) ? 2 : 0) + (hit(use, t) ? 1 : 0), 0)
      return { s, score }
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.s.id.localeCompare(b.s.id))
    .map((x) => x.s)
}
const STOP = new Set(["a", "an", "and", "the", "for", "with", "to", "of", "in", "on", "my", "our", "make", "build", "add", "use", "page", "site"])

function packPick(skills, ids) {
  if (!ids.length) die(`Name a skill (pack lists them, pack find <task> searches them), or all.`)
  if (ids.includes("all")) return skills
  return ids.map((id) => skills.find((s) => s.id === id) ?? die(`No skill "${id}" in the pack. It has: ${skills.map((s) => s.id).join(", ")}.`))
}

function pack() {
  const sub = argv[0] && !argv[0].startsWith("-") ? argv.shift() : "list"
  const { dir, lock, skills } = packData()
  if (sub === "list") {
    if (flag("--json")) {
      const out = skills.map((s) => ({ id: s.id, source: s.src.name, repo: s.src.repo, commit: s.src.commit, licence: s.src.licence.spdx, copyright: s.src.licence.copyright, use: s.use, folder: s.folder, open: s.src.flags ?? [] }))
      process.stdout.write(JSON.stringify(out, null, 2) + "\n")
      return
    }
    const areas = [...new Set(skills.map((s) => s.area || s.src.name))]
    for (const a of areas) {
      process.stdout.write(`\n## ${a}\n\n`)
      for (const s of skills.filter((x) => (x.area || x.src.name) === a)) process.stdout.write(`${s.id}  (${s.src.name}, ${s.src.licence.spdx})\n    ${s.use}\n`)
    }
    process.stdout.write(`\n${skills.length} skills, each under its own licence. \`pack find <task>\` finds the ones for a job; \`pack credits\` prints the licences and notices.\n`)
  } else if (sub === "find") {
    const found = packFind(skills, argv.filter((a) => !a.startsWith("--"))).slice(0, Number(opt("--limit") ?? 8))
    if (flag("--json")) return void process.stdout.write(JSON.stringify(found.map((s) => ({ id: s.id, area: s.area ?? null, source: s.src.name, use: s.use, folder: s.folder })), null, 2) + "\n")
    if (!found.length) die("No pack skill fits those words. `pack` lists them all, by area.")
    for (const s of found) process.stdout.write(`${s.id}  (${s.area ? s.area + ", " : ""}${s.src.name})\n    ${s.use}\n`)
  } else if (sub === "path") {
    for (const s of packPick(skills, argv.filter((a) => !a.startsWith("--")))) process.stdout.write(`${s.folder}\n`)
  } else if (sub === "credits") {
    process.stdout.write(fs.readFileSync(path.join(dir, "THIRD-PARTY-NOTICES.md"), "utf8"))
  } else if (sub === "install") {
    const dest = opt("--dest") ?? path.join(".claude", "skills")
    const force = flag("--force")
    // A skill that reads another's files (pack.json requires) gets that skill installed beside it.
    const picked = packPick(skills, argv.filter((a) => !a.startsWith("--")))
    const all = [...picked]
    for (const s of picked) for (const r of s.requires ?? []) if (!all.some((x) => x.id === r)) {
      all.push(skills.find((x) => x.id === r) ?? die(`${s.id} needs ${r}, which isn't in this pack.`))
      process.stdout.write(`${s.id} reads ${r}'s files, so ${r} is installed too.\n`)
    }
    for (const s of all) {
      const to = path.join(dest, s.id)
      const ours = fs.readFileSync(path.join(s.folder, "SOURCE.md"), "utf8")
      if (fs.existsSync(to) && !force) {
        const theirs = fs.existsSync(path.join(to, "SOURCE.md")) ? fs.readFileSync(path.join(to, "SOURCE.md"), "utf8") : null
        if (theirs === ours) {
          process.stdout.write(`${to} is already this version.\n`)
          continue
        }
        die(`${to} already exists and isn't this version of ${s.id}. Pass --force to replace it.`)
      }
      fs.rmSync(to, { recursive: true, force: true })
      fs.mkdirSync(path.dirname(to), { recursive: true })
      fs.cpSync(s.folder, to, { recursive: true })
      const entry = lock.skills[s.id]
      for (const rel of entry.exec) fs.chmodSync(path.join(to, rel), 0o755)
      process.stdout.write(`Installed ${s.id} to ${to} (${s.src.name}, ${s.src.licence.spdx}). Its LICENSE${s.src.notices?.length ? ", NOTICE.md" : ""}${fs.existsSync(path.join(s.folder, "THIRD-PARTY-LICENSES.md")) ? ", THIRD-PARTY-LICENSES.md" : ""} and SOURCE.md stay with it.\n`)
    }
  } else die(`pack ${sub}? Use pack, pack find <task>, pack path <skill>, pack install <skill…|all> or pack credits.`)
}

/** The Resplash block for CLAUDE.md, generated from plugin/agents (npm run agents) next to this file. */
const BLOCK_START = "<!-- resplash:start -->"
const BLOCK_END = "<!-- resplash:end -->"
const BLOCK_RE = /<!-- resplash:start -->[\s\S]*?<!-- resplash:end -->/

async function claudeMd() {
  const file = opt("--file") ?? "CLAUDE.md"
  const src = fs.readFileSync(new URL("./claude-block.md", import.meta.url), "utf8")
  const block = src.slice(src.indexOf(BLOCK_START), src.indexOf(BLOCK_END) + BLOCK_END.length)
  const prev = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null
  if (flag("--remove")) {
    if (!prev || !BLOCK_RE.test(prev)) return void process.stdout.write(`${file} has no Resplash block. Nothing to remove.\n`)
    const next = prev.replace(BLOCK_RE, "").replace(/\n{3,}/g, "\n\n").replace(/^\n+/, "").replace(/\n*$/, "\n")
    if (next.trim()) fs.writeFileSync(file, next)
    else fs.rmSync(file)
    return void process.stdout.write(`Removed the Resplash block from ${file}${next.trim() ? "" : ", and the file, which held nothing else"}.\n`)
  }
  const next = prev === null ? `${block}\n` : BLOCK_RE.test(prev) ? prev.replace(BLOCK_RE, () => block) : `${prev.replace(/\n*$/, "")}\n\n${block}\n`
  if (next === prev) return void process.stdout.write(`${file} already has the current Resplash block.\n`)
  // Added only on the person's yes: --yes is for an agent that already asked them.
  if (!flag("--yes")) {
    process.stdout.write(`This ${prev === null ? "creates" : "updates"} ${file} with the Resplash block, so Claude Code starts new screens from evidence and ends them with gate.run:\n\n${block}\n\n`)
    if (!process.stdin.isTTY) die("Nothing written. Run it again with --yes once the person agrees.", 1)
    const { createInterface } = await import("node:readline/promises")
    const rl = createInterface({ input: process.stdin, output: process.stdout })
    const answer = await rl.question(`Add it to ${file}? [y/N] `)
    rl.close()
    if (!/^y(es)?$/i.test(answer.trim())) die("Nothing written.", 1)
  }
  fs.writeFileSync(file, next)
  process.stdout.write(`${prev === null ? "Created" : "Updated"} ${file} with the Resplash block. To take it out: npx github:resplashlabs/resplash-app claude-md --remove\n`)
}

if (cmd === "check") await check()
else if (cmd === "design-md") await designMd()
else if (cmd === "init") init()
else if (cmd === "pack") pack()
else if (cmd === "claude-md") await claudeMd()
else if (DESIGN_COMMANDS.includes(cmd)) await designCommand(cmd, argv, { server: SERVER, version: VERSION, opt, flag })
else if (MACHINE_COMMANDS.includes(cmd)) await machineCommand(cmd, argv, { server: SERVER, version: VERSION, opt, flag })
else if (cmd === "version" || flag("--version")) process.stdout.write(`${VERSION}\n`)
else {
  process.stdout.write(fs.readFileSync(new URL(import.meta.url), "utf8").split("*/")[0].replace(/^#!.*\n\/\*\*\n/, "").replace(/^ \* ?/gm, "") + "\n")
  process.exit(cmd === "help" ? 0 : 2)
}
