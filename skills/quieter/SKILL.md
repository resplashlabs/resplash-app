---
name: quieter
description: "Calm a screen down: fewer accents, less weight, more room, saved as a new version with a one-line rationale. Use when someone runs /resplash:quieter or asks to make a Resplash frame quieter, calmer or simpler."
license: MIT
---

# /resplash:quieter

Calm a screen down: fewer accents, less weight, more room. One of the four steering commands for the last 10% of a screen. Each saves a new version of the frame, so the person can compare it with the one before and restore either in the app.

## Steps

1. **Find the frame.** The one the person names, or the frame you last worked on in this session. Get its latest version with `frame_get`, and read `comments_list` for it.
2. **Read the evidence.** `design_brief` (or `design_md_get` outside a design session) and the playbook's red flags ([../playbook/SKILL.md](../playbook/SKILL.md)). Build only with DESIGN.md's tokens and components and the person's copy.
3. **Change it.** Remove before you restyle: drop decoration that doesn't help someone act, reduce the accent to one place, step down weights and sizes that shout, and give the content more space. Keep every piece of the person's copy unless they agree to cut it.
4. **Save it as a new version** with `frame_put`: `frameId`, the new `html`, `steer: "quieter"` and a one-line `rationale` saying what changed and why, e.g. "Accent only on the primary button; card borders instead of shadows". A steer without a rationale is refused. If the frame has states or notes (`frame_get` lists them), send every state again, changed the same way and captured with `frame_capture_script` at the same widths; a steer that drops states is refused. Send `notes` when how something behaves changed; without them, the previous version's notes carry over.
5. **Score it** with `gate_run` and show the new score next to the old one, with the rationale.
6. **Comments.** If the new version answers an open comment, reply in its thread and `comment_resolve` it: it records this version as the fix.

Change only the frame. When the person wants the change in the source too, make it there with the same tokens after they say so.
