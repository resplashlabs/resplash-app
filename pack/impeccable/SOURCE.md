# impeccable, from Impeccable

This folder is a copy of someone else's work, bundled with Resplash Design under its own licence. The MIT licence of the Resplash plugin doesn't cover it.

- Upstream: [pbakaus/impeccable/plugin/skills/impeccable](https://github.com/pbakaus/impeccable/tree/bc91dceb9443dfa14e8c2f4b1e50cfeb30a8d382/plugin/skills/impeccable), commit bc91dceb9443dfa14e8c2f4b1e50cfeb30a8d382 (2026-12-10, skill 4.13.8, engine 0.1.42)
- By: Paul Bakaus
- Licence: Apache-2.0, Paul Bakaus (the package author; the Apache licence file carries no copyright line). The full text is in LICENSE. The notices it requires are in NOTICE.md.
- Status: Redistribution verified: Apache-2.0 at the pinned commit, with NOTICE.md. One vendored file has no recorded source and is left out.

Resplash changed no upstream file. It added LICENSE, NOTICE.md, THIRD-PARTY-LICENSES.md and this file, and left out:

- 1 file: A vendored build of modern-screenshot with no version or notice recorded upstream, and it matches no npm release, so its terms can't be confirmed. The engine embeds its own copy for live mode, so nothing is lost.

## Upstream credits

- Anthropic's frontend-design skill, which Impeccable started from: https://github.com/anthropics/skills/tree/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/frontend-design, Apache-2.0 (skills/frontend-design/LICENSE.txt, sha256 0d542e0c8804e39aa7f37eb00da5a762149dc682d7829451287e11b938e94594)
- ehmo's platform-design-skills, distilled into reference/ios.md and reference/android.md: https://github.com/ehmo/platform-design-skills/tree/38dad6e1e3c7f0c430a87903b3237f52922e0f4c, MIT (LICENSE, sha256 1126322e2cc8d165adc4c792eeb195717de2bcc7b39be1ce77959d78e87ef685; its copyright line names no holder)

## Obligations

- Give recipients a copy of the Apache License 2.0 (LICENSE in the skill folder).
- Carry Impeccable's NOTICE.md, which also credits ehmo's MIT work and the fonts and consent rules of its browser extension (not bundled). ehmo's MIT licence text goes with the skill as THIRD-PARTY-LICENSES.md, since reference/ios.md and reference/android.md come from that work.
- Keep the attribution notices in the copied files; Resplash changes no upstream file. SOURCE.md says which file was left out.
- No trademark rights: the Impeccable name only credits the work, never Resplash's own features.
