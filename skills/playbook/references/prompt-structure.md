# The prompt, part by part

Write these in order. Each line comes from the brief (`design_brief`); a part you can't fill from evidence is a question for the person, not a guess.

| Part | What it says | Comes from |
| --- | --- | --- |
| Goal | Who the screen is for, what they came to do, and the one action that does it. | The goal in the brief. |
| Layout | The order of the sections and what each one does, at the widths that matter (375 and 1280 at least). | The references' notes: borrow their structure. |
| Type | Which type tokens set the headline, body and labels, and the size steps between them. | DESIGN.md, Type. |
| Colour and material | Surface, text and the one accent, by token name; borders, radius and elevation by token. | DESIGN.md, Colour, Radius. |
| Imagery | What images the screen needs and where they come from: the person's own, or none. Never stock people or invented screenshots. | The person. |
| Copy | Every headline, label and price, word for word. | The copy in the brief. |
| Constraints | The components to use, the states to cover (empty, error, loading for anything with data), and motion tokens. | DESIGN.md, Components and Motion. |
| Negative | What not to do: the red flags that apply to this screen, and any option the team turned down (`decisions_list`). | The playbook, the project's decisions. |

## Example

> **Goal.** Freelance designers comparing plans decide in ten seconds and start with Studio.
> **Layout.** Headline and one line of body, then two plan cards side by side (stacked at 375), Studio marked as the usual choice, then a short FAQ. Structure from the Linear pricing reference: two plans, one clear default.
> **Type.** `--text-display` for the headline, `--text-base` for body, plan prices one step below display.
> **Colour and material.** `--paper` surface, `--ink` text, `--accent` only on the Studio button. Cards with a 1px border and `--radius-md`, no shadow.
> **Imagery.** None.
> **Copy.** "Get paid for every milestone" / "Start with Solo" / "Start with Studio" (as given).
> **Constraints.** The system's Button and Plan card. Hover and focus on both buttons. `--duration-fast` for hover.
> **Negative.** No gradient, no badges like "Most popular", no user counts, no third plan.
