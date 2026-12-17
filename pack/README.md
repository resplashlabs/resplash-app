# /resplash:pack: third-party design skills

Felix's decision for RES-109: bundle under their licences what we can, and rebuild what we need to. Bundle a skill only where its licence at the pinned commit permits redistribution, carry every licence and notice it asks for, and leave out any file whose own terms differ or aren't recorded. Nothing here is Resplash's: each folder keeps its upstream licence, and the MIT licence of the rest of the plugin doesn't cover it.

Rebuild: Nothing needed a rebuild at these commits: the code and text of every skill may be redistributed. What was left out is fetched from its source when used (Taste Skill's Unsplash photographs and brand icons), or only costs a preview (Hallmark's theme pictures, the demos). Impeccable's unattributed copy of modern-screenshot isn't needed, because its engine embeds one. If a later version stops allowing redistribution, Resplash rebuilds the capability from the use notes here, without copying its text.

Licences were read on 2026-12-11 from each repo at the pinned commit. The decisions live in pack.json; scripts/vendor-pack.mjs in the Resplash monorepo writes the skill folders, the notices and this file from it.

| Skill | Source | Licence | Decision |
| --- | --- | --- | --- |
| no-ai-design-slop | [MengTo's skills](https://github.com/MengTo/Skills) at 05c9baf | MIT, verified | Bundled (4 files) |
| audit-ai-design-slop | [MengTo's skills](https://github.com/MengTo/Skills) at 05c9baf | MIT, verified | Bundled (3 files) |
| design-first-ui-prompting | [MengTo's skills](https://github.com/MengTo/Skills) at 05c9baf | MIT, verified | Bundled (3 files, 3 left out) |
| build-awwwards-quality-sites | [MengTo's skills](https://github.com/MengTo/Skills) at 05c9baf | MIT, verified | Bundled (2 files) |
| impeccable | [Impeccable](https://github.com/pbakaus/impeccable) at bc91dce | Apache-2.0, verified | Bundled (61 files, 1 left out) |
| taste-skill | [Taste Skill](https://github.com/Leonxlnx/taste-skill) at 952435f | MIT, verified | Bundled (630 files, 1001 left out) |
| hallmark | [Hallmark](https://github.com/Nutlope/hallmark) at 04977e1 | MIT, verified | Bundled (137 files, 50 left out) |
| Mobbin | the person's own account | their plan | Not bundled: connect it |
| 21st.dev | the person's own account | their plan | Not bundled: connect it |

## MengTo's skills

- Source: https://github.com/MengTo/Skills, by Meng To
- Pinned: 05c9baf082f31086c43b7d1d4824bba89c2974b4, 2026-12-11, main at the commit (no release tags)
- Licence: MIT (LICENSE, sha256 b2a071ba22fefd803f4e9d1f5c777dd79c62d191695586a1a73fd4d0ebd051c6), Copyright (c) 2026 Meng To
- Status: Redistribution verified: MIT at the pinned commit.
- Decision: bundle

Skills:

- no-ai-design-slop (agent-skills/ui/no-ai-design-slop): A passive quality gate while building or revising UI: removes generic generated defaults and known UI defects.
- audit-ai-design-slop (agent-skills/ui/audit-ai-design-slop): An evidence-backed audit of a site, app, screenshot or design code for AI-design clichés, removal first.
- design-first-ui-prompting (agent-skills/ui/design-first-ui-prompting): Writes design-first, spec-style prompts for UI generation, with variations and iteration.
- build-awwwards-quality-sites (agent-skills/web-design/build-awwwards-quality-sites): Art direction and build of motion-rich marketing, editorial and portfolio sites.

Left out:

- `**/demo/**`: Demo output with a preview screenshot whose images have no recorded source. Not needed to run the skill.

Not bundled:

- The library's other skills (about 280: 3D, games, film, media, Mac and more). They are outside design quality, and some carry their own LICENSE files, including licences for sound files, which were not reviewed.

Obligations:

- Keep the copyright notice and the MIT licence text with every copy (LICENSE in each skill folder).

Open:

- Scope: "MengTo's skills" is a library, not one skill. The four design-quality skills above were chosen; name any others to add.

## Impeccable

- Source: https://github.com/pbakaus/impeccable (https://impeccable.style), by Paul Bakaus
- Pinned: bc91dceb9443dfa14e8c2f4b1e50cfeb30a8d382, 2026-12-10, skill 4.13.8, engine 0.1.42
- Licence: Apache-2.0 (LICENSE, sha256 02bb8c3b4e70190e3986c0404ad2fd8d639b4f534252d82379cc1b502b6d1812), Paul Bakaus (the package author; the Apache licence file carries no copyright line)
- Notice: NOTICE.md (sha256 8c71f64b2cfcfedcb927ae7e3ef2220279f5c516611d3f5487b291add8cc1308)
- Upstream credit: Anthropic's frontend-design skill, which Impeccable started from, https://github.com/anthropics/skills/tree/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/frontend-design, Apache-2.0 (skills/frontend-design/LICENSE.txt, sha256 0d542e0c8804e39aa7f37eb00da5a762149dc682d7829451287e11b938e94594)
- Upstream credit: ehmo's platform-design-skills, distilled into reference/ios.md and reference/android.md, https://github.com/ehmo/platform-design-skills/tree/38dad6e1e3c7f0c430a87903b3237f52922e0f4c, MIT (LICENSE, sha256 1126322e2cc8d165adc4c792eeb195717de2bcc7b39be1ce77959d78e87ef685; its copyright line names no holder)
- Status: Redistribution verified: Apache-2.0 at the pinned commit, with NOTICE.md. One vendored file has no recorded source and is left out.
- Decision: bundle

Skills:

- impeccable (plugin/skills/impeccable): Design, critique, audit, polish and animate a frontend, with PRODUCT.md and DESIGN.md project memory and a rule-based detector.

Left out:

- `scripts/modern-screenshot.umd.js`: A vendored build of modern-screenshot with no version or notice recorded upstream, and it matches no npm release, so its terms can't be confirmed. The engine embeds its own copy for live mode, so nothing is lost.

Not bundled:

- The engine binary. The skill's launcher downloads it from Impeccable's GitHub releases on first use and checks it against engine-checksums.txt; Resplash doesn't redistribute it.
- Impeccable's hooks, browser extension and editor plugins.

Obligations:

- Give recipients a copy of the Apache License 2.0 (LICENSE in the skill folder).
- Carry Impeccable's NOTICE.md, which also credits ehmo's MIT work and the fonts and consent rules of its browser extension (not bundled). ehmo's MIT licence text goes with the skill as THIRD-PARTY-LICENSES.md, since reference/ios.md and reference/android.md come from that work.
- Keep the attribution notices in the copied files; Resplash changes no upstream file. SOURCE.md says which file was left out.
- No trademark rights: the Impeccable name only credits the work, never Resplash's own features.

Open:

- The impeccable.style catalog and account terms were not reviewed. Resplash doesn't bundle or proxy that service.
- Runtime: the first command downloads Impeccable's engine binary. Telemetry is on by default upstream (a new design fetches directions from impeccable.style and records which one was picked); the pack skill runs Impeccable with DO_NOT_TRACK=1 unless the person turns it on.

## Taste Skill

- Source: https://github.com/Leonxlnx/taste-skill (https://tasteskill.dev), by Leonxlnx
- Pinned: 952435f63acece7d2fcb4b4d3c1786c1c43603e0, 2026-11-27, 2.5.1 (v2.5.1 plus 7 commits)
- Licence: MIT (LICENSE, sha256 4575a543ab88dad12ccea7d97e563d0bce5b448b06072e65d3264497dad326df), Copyright (c) 2026 Leonxlnx
- Status: Redistribution verified for the code and text: MIT at the pinned commit. The 29 Commons photographs it ships as files were each checked against their Commons file page and are bundled with their credits; Unsplash photographs and brand logos are left out.
- Decision: bundle

Skills:

- taste-skill (skills/taste-skill): Art-directed company websites: a dealt palette, type pairing and hero layout, real photographs and product UI, checked in a real browser.

Photographs bundled with credits (assets/photos/img, PHOTO-CREDITS.md): Each photograph's author and licence matched its Wikimedia Commons file page (Commons API, 2026-12-11): 29 of 29, under CC0, the Public Domain Mark, CC BY 2.0 and 3.0, and CC BY-SA 2.0, 3.0, 3.0 AT and 4.0.

Left out:

- `assets/layout/img/**`: Unsplash and Wikimedia Commons photographs (layout/img/credits.json). The Unsplash License doesn't clearly allow redistribution inside a bundled library.
- `assets/objects/photo-kit/photos/**`: Unsplash photographs (photo-kit/photos.json).
- `assets/components/fx-photo/meeting-room.jpg`: An Unsplash photograph (fx-photo/meta.json).
- `assets/icons/demo.html`: The demo page for the icon gallery below, which shows its brand logos.
- `assets/icons/demo/**`: Icon gallery for the demo, mostly third-party brand logos. icons.mjs fetches any icon a page needs from its pinned source at use time.
- `assets/moments/_demo/**/*.jpg`: Moments demo photographs from Unsplash and Commons. The demo pages and their scripts stay: the build steps copy a moment's section from them, and the client's own photographs go in their place.
- `assets/moments/_demo/**/*.jpeg`: Moments demo photographs from Unsplash and Commons. The demo pages and their scripts stay: the build steps copy a moment's section from them, and the client's own photographs go in their place.
- `assets/moments/_demo/**/*.png`: Moments demo photographs from Unsplash and Commons. The demo pages and their scripts stay: the build steps copy a moment's section from them, and the client's own photographs go in their place.
- `assets/moments/_demo/**/*.webp`: Moments demo photographs from Unsplash and Commons. The demo pages and their scripts stay: the build steps copy a moment's section from them, and the client's own photographs go in their place.
- `assets/moments/_demo/**/*.avif`: Moments demo photographs from Unsplash and Commons. The demo pages and their scripts stay: the build steps copy a moment's section from them, and the client's own photographs go in their place.
- `assets/scenes/_demo/**/*.jpg`: Scenes demo photographs from Unsplash and Commons. The demo pages and their scripts stay: the build steps copy a moment's section from them, and the client's own photographs go in their place.
- `assets/scenes/_demo/**/*.jpeg`: Scenes demo photographs from Unsplash and Commons. The demo pages and their scripts stay: the build steps copy a moment's section from them, and the client's own photographs go in their place.
- `assets/scenes/_demo/**/*.png`: Scenes demo photographs from Unsplash and Commons. The demo pages and their scripts stay: the build steps copy a moment's section from them, and the client's own photographs go in their place.
- `assets/scenes/_demo/**/*.webp`: Scenes demo photographs from Unsplash and Commons. The demo pages and their scripts stay: the build steps copy a moment's section from them, and the client's own photographs go in their place.
- `assets/scenes/_demo/**/*.avif`: Scenes demo photographs from Unsplash and Commons. The demo pages and their scripts stay: the build steps copy a moment's section from them, and the client's own photographs go in their place.
- files that `assets/ui/icons/icons-credits.json` marks trademark: true: Brand logos: the artwork and marks belong to their owners, and the CC0 dedication of the drawing set can't grant that. icons.mjs fetches them at use time.

Not bundled:

- The repo's examples, sponsor logos and TasteCode app.

Obligations:

- Keep the copyright notice and the MIT licence text with every copy (LICENSE in the skill folder).
- Credit every bundled photograph with its author, licence and Commons page, and say it was resized and converted to WebP (PHOTO-CREDITS.md). The CC BY-SA files stay under CC BY-SA.
- Pages built with library photographs keep the credit line photos.mjs writes.

Open:

- Library photographs from Unsplash are fetched from Lorem Picsum when used, so a build needs the network for them.
- The demo pages are bundled without their photographs, so their pictures don't load until the client's own are put in, as the build steps say.

## Hallmark

- Source: https://github.com/Nutlope/hallmark (https://www.usehallmark.com), by Nutlope
- Pinned: 04977e15f3dfd6ee4b74c887dac3eb52665d6c92, 2026-11-11, 2.0.0 (no release tags)
- Licence: MIT (LICENSE, sha256 06088a8b94598626f27612dea42300154bf7be967c85d9d3eee4490cb056af7d), Copyright (c) 2026 Hallmark contributors
- Status: Redistribution verified: MIT at the pinned commit. Theme preview pictures are left out.
- Decision: bundle

Skills:

- hallmark (skills/hallmark): New pages that look designed: reads the project, deals material themes, builds hero first, then lints the page in a browser at several widths.

Left out:

- `references/themes/*.jpg`: Screenshots of pages built with library photographs (Commons, often CC BY-SA), with no credit for those photographs. The skill reads each theme from its text file without the picture.

Not bundled:

- The site, evals and docs.

Obligations:

- Keep the copyright notice and the MIT licence text with every copy (the skill's own LICENSE).
- Pages built with library photographs keep the credit line the skill writes.

Open:

- The optional image step uses Together AI with the person's own key. Its terms were not reviewed; Resplash doesn't proxy it.

## Mobbin and 21st.dev

- Mobbin: Not bundled and never proxied. People search it through a connector they add with their own account and plan; Resplash keeps only the links they pick (reference_add).
- 21st.dev: Not bundled and never proxied. Same as Mobbin: their own connector, account and plan.
