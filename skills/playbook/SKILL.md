---
name: playbook
description: "What to decide before a screen is generated or redesigned with Resplash, the order to write the prompt in, and the red flags to catch. Read it when someone runs /resplash:design, /resplash:critique, /resplash:polish, /resplash:bolder or /resplash:quieter, or asks you to design, generate or mock up a new screen. It isn't for every code change: routine fixes don't need it, and /resplash:review and gate.run stay the check at the end."
license: MIT
---

# The Resplash playbook

A screen made from nothing looks like every other screen made from nothing. Resplash starts from evidence: the person's DESIGN.md, the references they picked and their real copy decide what gets made, before anything is generated. gate.run (and `/resplash:review`) checks the result at the end; this playbook is what goes in at the start.

## Before you generate

1. **Read the brief.** In a `/resplash:design` session, call `design_brief`: the goal, the copy, the project's current DESIGN.md and the references. Read it again before each new generation, because the person may have edited DESIGN.md in the app since.
2. **Take the system as given.** Use DESIGN.md's tokens by name and its components as they are. When the screen needs something DESIGN.md doesn't have, say so and use the nearest thing; don't invent a look-alike.
3. **Take each reference for its one idea.** Each reference has a note on why the person picked it. Borrow that idea (an order of steps, a way to show a price), not its colours, type or brand. Say which reference each choice came from.
4. **Use the real copy.** Never lorem ipsum, never invented numbers, logos, customers or quotes. Where copy is missing, ask, or leave a visible gap the person will fill.
5. **Decide the one thing the screen is for**, and the one action that does it. Everything else serves that or goes.

## Write the prompt in this order

Goal, layout, type, colour and material, imagery, copy, constraints, negative. [references/prompt-structure.md](references/prompt-structure.md) says what goes in each, with an example. Fill every part from the brief; a part you can't fill from evidence is a question for the person.

## Red flags

Catch these before the person sees them. [references/red-flags.md](references/red-flags.md) has the full list with what to do instead.

- A gradient or glow doing the job a hierarchy should do.
- Three or more identical cards, each with an icon in a tinted tile.
- A headline that could sit on any product's site.
- Claims with no source: user counts, ratings, logos, testimonials.
- More than one primary action, or a vague one ("Get started", "Learn more").
- Colours, sizes or spacing that aren't in DESIGN.md.
- Text that's too small or too faint to read, or long lines centred.
- Motion on layout properties, or with no reduced-motion fallback.

## After

Save the screen with `frame_put`, then end with `gate_run` and show the score and the cuts as `/resplash:review` does. To steer what's there, use the steering commands: each saves a new version with a one-line rationale, so the person can compare and restore in the app.

[references/cheat-sheet.md](references/cheat-sheet.md) lists every command and tool in one page. [references/system-prompt.md](references/system-prompt.md) is the same approach as a system prompt, for agents without this plugin.
