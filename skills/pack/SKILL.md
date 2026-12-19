---
name: pack
description: The 229 third-party design skills that ship with Resplash Design under their own licences (Impeccable, Hallmark, Taste Skill and 226 of MengTo's skills, for interfaces, web design, 3D, illustration, motion and more), so no other design skill is needed. Use when someone runs /resplash:pack, asks which design skills Resplash includes, wants one for a build, audit or polish, asks about their licences or credits, or wants references from Mobbin or 21st.dev.
license: MIT
---

# The Resplash pack

`/resplash:pack [skill or task]` puts the design skills Resplash bundles to work. They are other people's work, carried with Resplash Design under their own licences: Resplash checked each licence, left out every file whose terms differ or aren't recorded, and kept the credits with every copy. This file is MIT; each skill in pack/ keeps its own licence (pack/THIRD-PARTY-NOTICES.md).

The pack lives in `pack/` at the plugin's root, two folders up from this skill's folder. The command line next to it lists, finds and copies the skills: `node <plugin root>/cli/resplash.mjs pack`.

## What's in it

229 skills from four sources. `pack` lists them by area; `pack find <task>` gives the few that fit a job, best first (`--json` for both).

| Source | Licence | What it brings |
| --- | --- | --- |
| Impeccable, by Paul Bakaus | Apache-2.0 | design, critique, audit, polish or animate a frontend, with PRODUCT.md and DESIGN.md as project memory |
| Hallmark, by Nutlope | MIT | a new page that looks designed: material themes, hero first, a browser lint at several widths |
| Taste Skill, by Leonxlnx | MIT | a company website with a dealt palette, type and hero, real photographs and product UI |
| MengTo's skills, by Meng To | MIT | 226 skills by area, below |

MengTo's skills, by area:

| Area | Skills | Reach for them to |
| --- | --- | --- |
| Interface | 9 | keep generated defaults out (`no-ai-design-slop`), audit for AI clichés (`audit-ai-design-slop`), write design-first prompts, liquid and shaded glass controls |
| Web design | 117 | one technique each: scroll storytelling, WebGL and shader heroes, cursor effects, editorial and agency systems, text and image transitions, Awwwards-grade sites (`build-awwwards-quality-sites`) |
| 3D | 51 | three.js scenes, lighting, materials, objects and interaction for the web |
| Illustration | 15 | an illustration style each, as SVG |
| Motion and film | 9 | shot transitions, procedural short films, camera moves |
| Game UI and effects | 8 | HUDs, pixel backgrounds and shaders, raindrop lenses, point clouds |
| Research and references | 9 | inspiration captures, reference-led brand worlds, originality audits, prompts from a page or a video, full-page captures, web animation performance |
| Working method | 2 | score to a target round by round; show progress screenshots |
| 3D in native apps | 2 | three.js inside a Mac app; a scored realism loop |
| Images and motion assets | 4 | picking Unsplash or Aura images; a page or video turned into motion scenes; explainer videos |

What isn't bundled, and why, is in pack.json (`notBundled`): social video production, gameplay, personal likeness, and tools for one account.

## Use one

1. **Pick.** Use the skill the person names. Otherwise run `pack find <the task in a few words>` and take the best fit, and say which one and why in a line. One design skill shapes a page at a time; don't stack two on the same screen.
2. **Tell the person what it needs**, once, before its first run (below).
3. **Run it in place.** Read `pack/<skill>/SKILL.md` and follow it as that skill. Its relative paths start at its own folder; where it writes `${CLAUDE_SKILL_DIR}` or `<skill-dir>`, use that folder's full path (`pack path <skill>` prints it).
4. **Or keep it in the project**, so it triggers on its own: ask first, because it writes into the repo, then run `pack install <skill> --dest .claude/skills` (another agent: its own skills folder). The copy carries its LICENSE, NOTICE.md and THIRD-PARTY-LICENSES.md where there are any, and SOURCE.md; a skill that reads another's files (the audit reads no-ai-design-slop's) gets that one installed beside it.
5. **Score the result.** Once a pack skill has built or changed a screen, offer `/resplash:review`.

## What each needs at run time

- **Impeccable.** When its engine isn't installed yet, its first command downloads it from Impeccable's GitHub releases and checks it against the checksums the skill ships. Upstream, telemetry is on by default: starting a new design fetches directions from impeccable.style and records, anonymously, which one was picked. Resplash runs it off: put `DO_NOT_TRACK=1` in the environment of every Impeccable command, and tell the person once that its online directions are off and that they can turn them on (run without `DO_NOT_TRACK`, or `"telemetry": true` in `.impeccable/config.json`). Turn it on only when they say so. Impeccable's hooks aren't part of the pack.
- **Taste Skill.** Node 22 or later and Chrome, Edge or Chromium. Library photographs from Commons ship with it (credited in its PHOTO-CREDITS.md); the rest download from their source when used. Either way, the page keeps the one credit line `photos.mjs` writes. Brand icons come from `icons.mjs` when used; a brand mark only names a tool the product really works with.
- **Hallmark.** The theme pictures (`references/themes/<slug>.jpg`) aren't in the pack: judge a theme from its text file. Photographs come from Wikimedia Commons and keep their credits on the page. Its optional image step runs on the person's own Together AI key, set by them in their environment; never ask for it in the conversation.
- **MengTo's skills.** Most need nothing beyond the agent. Web and 3D skills build pages that load their libraries (three.js, GSAP, Lenis and the like) from a CDN or the project's packages; say so before adding a dependency. `aura-asset-images` and `unsplash-asset-images` pick photographs from those services, under each service's own licence, with the credit the service asks for. Demo files aren't in the pack: the Resplash references library will serve them.

## Credits

- Name each skill by its own name and maker. Never present a pack skill as Resplash's.
- Never remove a LICENSE, NOTICE.md, THIRD-PARTY-LICENSES.md or SOURCE.md from a pack skill or a copy of one. `pack credits` prints every licence and notice when someone asks where a skill comes from.
- Don't edit the bundled copies in the plugin. A project copy may change under its licence; for Impeccable (Apache-2.0), mark each changed file as changed.

## Mobbin and 21st.dev

They aren't in the pack, and Resplash never proxies them. Search them through a connector the person added with their own account and plan. Never ask for a password, key or session cookie, and never scrape them. With no connector, say they can add one in their own Claude or Codex, or paste links. Attach the references they pick with `reference_add`, as `/resplash:review` does.
