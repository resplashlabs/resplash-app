---
name: quality
description: Design quality for any screen, page or component, built into Resplash Design so no other design skill is needed. Use when someone runs /resplash:quality, asks to design, build, redesign, audit, critique, polish or animate a page or interface, asks for an art direction or a design-first prompt for a UI generator, asks to make a screen look less generated or less like a template, or wants references from Mobbin or 21st.dev.
license: MIT
---

# Resplash Design quality

`/resplash:quality [direct | build | audit | polish | motion] [path, URL or brief]` covers the design work around a screen: setting a direction before anything is built, building without the defaults that make pages look generated, auditing what exists, and the last pass before it ships. It is Resplash's own and comes with the plugin, so one install covers it.

It works with or without the Resplash connector. With the connector, the screen gets a score from `/resplash:review` and the project's design system leads every choice. Without it, this skill still does the work, and gives no score.

With no mode, pick by the request: a new screen or page starts at Direct, a change to an existing one at Build, a question about what's wrong at Audit, and "make it ready" at Polish.

## Rules

- **The system comes first.** When the project has a design system (a connected one, `DESIGN.md`, tokens or a component library), use its tokens and components. Everything below applies inside it, never instead of it.
- **Take away before you add.** Most generated pages are improved by removing things. Try the removal first, and add only what the screen is missing.
- **Nothing invented.** No made-up customers, quotes, numbers, ratings or logos, and no placeholder text or images left in. If the real content doesn't exist yet, ask for it or leave the slot out.
- **Change nothing in an audit until the person says so.** Show the findings first, then wait.
- **Never invent a score.** Only `gate_run` gives scores. Without the connector, describe what you found without numbers.
- **Other people's work keeps its terms.** Don't copy text, code, fonts, photographs or icons from another design skill, template or library into the project unless its licence allows it, and keep its credit with it. Never present someone else's work as Resplash's.
- **One design skill at a time.** If the person also uses another design skill, don't apply two to the same screen.
- Never ask for a password, API key or session cookie, and never send secrets, `.env` files or unrelated source to Resplash.

## 1. Read the project

Before choosing anything, find what's already decided:

1. **The system.** With the connector, call `system_get` (`what: overview`, then `tokens` and `components` as needed); the review skill's step 3 connects one if there's none. Without it, read `DESIGN.md`, the tokens file (`tokens.css`, `globals.css`, a Tailwind config or a tokens JSON) and the component folder.
2. **The product.** Who the screen is for, what they came to do, and what the product does that others don't. Read `PRODUCT.md` or the README if there is one. Ask the person for what's missing, in one short message.
3. **What's real.** The real copy, product screenshots, photographs the team owns or has a licence for, customer names they may use, and numbers they can source. This decides what the page can claim.
4. **Earlier decisions.** With the connector, read `decisions_list` and don't bring back an option the team turned down.

Offer to keep the product notes in `PRODUCT.md` at the repo root so the next session starts from them. Write it only on a yes. `DESIGN.md` is generated from the system: never edit it by hand.

## 2. Direct: decide before you build

For a new screen or page, write a short direction and get a yes before building. Keep it to these lines:

- **Reader and job.** Who lands here and what they need to do or understand.
- **The one thing.** The single point the screen must make clear. Everything else supports it or goes.
- **The idea.** One sentence on how this screen will feel different from a template for the same product type, drawn from the product itself: its material, its users, its numbers, its own interface.
- **Type.** One family, or two that are clearly different. Hierarchy from size and weight, with a few steps that are far enough apart to read as steps.
- **Colour.** Mostly neutral, with one accent for the one key action. From the system's tokens when there is a system.
- **Layout.** What leads (one element, not a row of equals), the order of sections, and how the rhythm changes between them. Say how it works at 375, 768 and 1280 wide.
- **Imagery.** Real product UI or real photographs, each with its source and credit. No stock placeholders or fake logos.
- **Motion.** At most one entrance, where it means something. Everything else just appears.

When the person asks for options, give two or three that differ in the idea or the flow, not only in colour. With the connector, put each up as a frame and call `options_compare` with the question they answer, the assumption each rests on and its tradeoff, as in the review skill's step 5a.

### Prompts for UI generators

When the person wants a prompt for another tool that generates UI, write it as a spec, not a mood: the reader and job, the real content in order, what leads, type and colour from the direction (with token names when there is a system), layout per width, the states to include (empty, error, loading, hover, focus), the motion, and a short list of what to leave out from section 3. Offer variations that change one decision at a time, so the results can be compared.

## 3. Build: leave the defaults out

While you write or change UI, keep these out unless the person asks for one on purpose:

- gradient washes behind sections, and gradient-filled headline text
- a grid of identical rounded cards with the same soft shadow, where nothing leads
- an icon in a pastel circle on every feature, and emoji used as bullets or icons
- a small all-caps label over every heading, and dot-separated meta strings under them
- arrows added to every button and link
- generic headline phrases and words that could describe any product, and exclamation marks
- fade-and-slide-up on every section
- more than two typefaces, and more than one accent colour
- claims you can't source, placeholder text and placeholder images

And build these in from the start:

- **Headings in order:** one `h1`, then each level in turn.
- **Readable text:** 4.5:1 contrast in every theme the product has, nothing under 12px, long text left-aligned.
- **Buttons that name the action**, as a verb and an object ("Send invoice", not "Submit").
- **Errors that say what happened and what to do next.**
- **Every state:** empty, error and loading for anything that shows data; hover and a visible `:focus-visible` style on everything that can be focused.
- **Every width:** nothing scrolls sideways or gets cut off at 375, 768 or 1280.
- **Motion that's safe:** see section 6.

Score every page you built or changed before you say the work is done, without being asked: `pages_score` takes up to 20 at once (the review skill's "Several pages at once" says how for local ones). Report the scores with the work, including any still below 70 and why, and fix every accessibility fault in pages you made, whatever their score.

With a connected system, check each file you changed with `system_check_code` before calling the work done, and record anything the system lacks with `system_gap` instead of making a look-alike.

## 4. Audit: find what to take away

For an existing site, app, screenshot or component:

1. **Score it when you can.** With the connector, follow `/resplash:review` and report its numbers and cuts as they come back.
2. **Look for the rest.** Go through sections 2 and 3 and note what the screen gets wrong. With a score, add only what it doesn't already cover, such as a page that has no one thing or an idea that doesn't fit the product, and label these as your own read.
3. **Give evidence for each finding:** where it is (file and line, selector, or the part of the screenshot), what you saw, and what the screen gains when it changes. Name the gate it bears on: Hierarchy, Type, Originality, Proof, or System.
4. **Order by what lifts the screen most,** removals first. Keep it to the findings that matter; a long list of small notes hides the big one.
5. **Wait.** Ask which to fix. Then make the changes in the source, re-render, and score again with the same frame when the connector is there.

## 5. Polish: the last pass

Before a screen ships, check it in a browser (section 7) and go through:

- every state and width from section 3, captured, not assumed
- focus order and focus styles with the keyboard alone
- contrast in each theme
- spacing, radius and type on the system's scale, with nothing typed out where a token exists
- alignment: edges that should line up do
- copy: real, short, in the product's voice, buttons and errors as in section 3
- images: real, sharp at every width, credited where their licence asks for it
- motion as in section 6

Fix what you find, then offer `/resplash:review` for a score.

## 6. Motion

- Animate `transform` and `opacity` only. Not width, height, margins or `transition: all`.
- Turn motion off under `prefers-reduced-motion` (wrap it in `@media (prefers-reduced-motion: no-preference)`, or use `motion-safe:` classes).
- Use the system's duration and easing tokens. Without a system, keep to two or three durations across the product.
- Motion explains something: where a thing came from, what changed, what's loading. One entrance per page at most, and none on content people came to read.
- For a motion-rich marketing or portfolio site, decide the motion in the direction first (what moves, why, and what it shows), then build it with the same rules.

## 7. Check in a browser

When you can drive a browser (Playwright, Chrome, or the dev server with a headless browser), look at what you built rather than trusting the code:

1. Open the page at 375, 768 and 1280 wide.
2. Put it in each state it has (default, hover and focus on the main action, and empty, error and loading for data).
3. Look for sideways scroll, cut-off text, overlaps and low contrast, and fix them.
4. With the connector, send the set to `frame_put` as `states` (the review skill's step 2) so `gate_run` scores each one. A frame holds up to 12 captures. With more (six states at three widths is 18), split them by width into frames named for the screen and the widths, such as “Invoices, 375 and 768” and “Invoices, 1280”, so every capture is scored and none is dropped.

Without a browser, say so, and check the markup and CSS for the same problems.

## 8. References from the person's own accounts

Mobbin and 21st.dev are optional. Resplash doesn't include them and never proxies them: the person connects them in their own Claude or Codex, with their own account and plan.

- When the person asks for references, or a direction or cut would land better next to how others solved it, look for a design-reference connector in this session (Mobbin, 21st.dev, Refero, or another one they added) and search it for the product type, the screen and the pattern.
- Show a few results with their source. Attach only the ones the person picks, with `reference_add` as in the review skill's step 5b.
- References inform the direction. Don't copy a screen from them.
- A component the person brings in from 21st.dev or anywhere else keeps the terms its author set; tell them to check those before it ships, and restyle it with the system's tokens.
- With no such connector, say which ones work and that they can add them with their own account, or use links they paste. Never ask for their password, key or cookie, and never scrape either site.
