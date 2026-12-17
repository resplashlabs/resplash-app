---
name: pack
description: The third-party design skills that ship with Resplash Design under their own licences (Impeccable, Hallmark, Taste Skill and four of MengTo's skills), so no other design skill is needed. Use when someone runs /resplash:pack, asks which design skills Resplash includes, wants one for a build, audit or polish, asks about their licences or credits, or wants references from Mobbin or 21st.dev.
license: MIT
---

# The Resplash pack

`/resplash:pack [skill or task]` puts the design skills Resplash bundles to work. They are other people's work, carried with Resplash Design under their own licences: Resplash checked each licence, left out every file whose terms differ or aren't recorded, and kept the credits with every copy. This file is MIT; each skill in pack/ keeps its own licence (pack/THIRD-PARTY-NOTICES.md).

The pack lives in `pack/` at the plugin's root, two folders up from this skill's folder. The command line next to it lists, finds and copies the skills: `node <plugin root>/cli/resplash.mjs pack`.

## What's in it

| Skill | From | Licence | Reach for it to |
| --- | --- | --- | --- |
| `impeccable` | Impeccable, by Paul Bakaus | Apache-2.0 | design, critique, audit, polish or animate a frontend, with PRODUCT.md and DESIGN.md as project memory |
| `hallmark` | Hallmark, by Nutlope | MIT | build a new page that looks designed: material themes, hero first, a browser lint at several widths |
| `taste-skill` | Taste Skill, by Leonxlnx | MIT | build a company website with a dealt palette, type and hero, real photographs and product UI |
| `no-ai-design-slop` | MengTo's skills | MIT | keep generic generated defaults out while building or revising UI |
| `audit-ai-design-slop` | MengTo's skills | MIT | audit a site, screenshot or design code for AI-design clichés, removal first |
| `design-first-ui-prompting` | MengTo's skills | MIT | write design-first prompts for UI generation |
| `build-awwwards-quality-sites` | MengTo's skills | MIT | art-direct a motion-rich marketing, editorial or portfolio site |

`pack --json` gives the same list with each source's pinned commit and its open notes.

## Use one

1. **Pick.** Use the skill the person names. Otherwise pick by the task with the table, and say which one and why in a line. One design skill shapes a page at a time; don't stack two on the same screen.
2. **Tell the person what it needs**, once, before its first run (below).
3. **Run it in place.** Read `pack/<skill>/SKILL.md` and follow it as that skill. Its relative paths start at its own folder; where it writes `${CLAUDE_SKILL_DIR}` or `<skill-dir>`, use that folder's full path (`pack path <skill>` prints it).
4. **Or keep it in the project**, so it triggers on its own: ask first, because it writes into the repo, then run `pack install <skill> --dest .claude/skills` (another agent: its own skills folder). The copy carries its LICENSE, NOTICE.md and THIRD-PARTY-LICENSES.md where there are any, and SOURCE.md; a skill that reads another's files (the audit reads no-ai-design-slop's) gets that one installed beside it.
5. **Score the result.** Once a pack skill has built or changed a screen, offer `/resplash:review`.

## What each needs at run time

- **Impeccable.** When its engine isn't installed yet, its first command downloads it from Impeccable's GitHub releases and checks it against the checksums the skill ships. Upstream, telemetry is on by default: starting a new design fetches directions from impeccable.style and records, anonymously, which one was picked. Resplash runs it off: put `DO_NOT_TRACK=1` in the environment of every Impeccable command, and tell the person once that its online directions are off and that they can turn them on (run without `DO_NOT_TRACK`, or `"telemetry": true` in `.impeccable/config.json`). Turn it on only when they say so. Impeccable's hooks aren't part of the pack.
- **Taste Skill.** Node 22 or later and Chrome, Edge or Chromium. Library photographs from Commons ship with it (credited in its PHOTO-CREDITS.md); the rest download from their source when used. Either way, the page keeps the one credit line `photos.mjs` writes. Brand icons come from `icons.mjs` when used; a brand mark only names a tool the product really works with.
- **Hallmark.** The theme pictures (`references/themes/<slug>.jpg`) aren't in the pack: judge a theme from its text file. Photographs come from Wikimedia Commons and keep their credits on the page. Its optional image step runs on the person's own Together AI key, set by them in their environment; never ask for it in the conversation.
- **MengTo's skills.** Nothing beyond the agent.

## Credits

- Name each skill by its own name and maker. Never present a pack skill as Resplash's.
- Never remove a LICENSE, NOTICE.md, THIRD-PARTY-LICENSES.md or SOURCE.md from a pack skill or a copy of one. `pack credits` prints every licence and notice when someone asks where a skill comes from.
- Don't edit the bundled copies in the plugin. A project copy may change under its licence; for Impeccable (Apache-2.0), mark each changed file as changed.

## Mobbin and 21st.dev

They aren't in the pack, and Resplash never proxies them. Search them through a connector the person added with their own account and plan. Never ask for a password, key or session cookie, and never scrape them. With no connector, say they can add one in their own Claude or Codex, or paste links. Attach the references they pick with `reference_add`, as `/resplash:review` does.
