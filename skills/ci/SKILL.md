---
name: ci
description: Set up Resplash checks for a repo, so every pull request is checked against the project's connected design system with annotations on the changed lines. Use when someone runs /resplash:ci, or asks to run Resplash in CI, add a design-system check to GitHub Actions, or run `resplash check`.
license: MIT
---

# Resplash checks in CI

`/resplash:ci` sets up `resplash check` for the repo you are in. On every pull request, the lines it changes are checked against the project's connected design system. The checks cover:

- colours that aren't the system's, and tokens typed out as raw values
- sizes off the spacing and radius scales, and fonts outside the system
- a second UI kit
- slot contracts
- motion that animates layout or ignores the system's durations

Results show as annotations on those lines, with a job summary. The checks run on the Resplash server. The repo only gets a small config file and a workflow.

## Steps

1. **Project.** Call `project_list` and ask which project this repo belongs to, if it isn't obvious. Its design system must be connected: if `system_get` says none is, connect the source of truth with `system_source_add` first.
2. **Config.** Write `.resplash.json` at the repo root:

   ```json
   { "projectId": "p_…", "include": [], "exclude": [], "allowKits": [] }
   ```

   Generated code, vendored code and native build folders go in `exclude` as globs (`"ios/**"`). A UI kit the team uses on purpose goes in `allowKits` (`"MUI"`). To make CI wait for a person's sign-off before a linked page changes, add `"requireSignoff": true`. A page counts as linked when its route or file is a confirmed page link with a frame.
3. **Token.** Call `account_token_create` (the person must be signed in to Resplash). Show the token once and ask the person to add it to the repository's secrets as `RESPLASH_TOKEN`: Settings, then Secrets and variables, then Actions. Never write it into a file, a commit or the workflow. Making a new token replaces the old one, so a token already in use for the shadcn CLI needs updating too.
4. **Workflow.** Write `.github/workflows/resplash.yml`:

   ```yaml
   name: Resplash
   on: pull_request
   jobs:
     check:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4
           with:
             fetch-depth: 0
         - uses: resplashlabs/resplash-app@v0.8.0
           with:
             token: ${{ secrets.RESPLASH_TOKEN }}
   ```

   `fetch-depth: 0` lets the Action find the pull request's base and check only the changed lines. Pass `all: "true"` to check every file instead.
5. **DESIGN.md.** Offer to add one. Run `npx github:resplashlabs/resplash-app design-md` (or call `design_md_get` and write its `markdown` to `DESIGN.md`). It holds every token, component and rule of the connected system with the why from its source, so agents and people read the same thing. Tell the person how many tokens say why, and which say "No rationale": the fix is a description at the source (a DTCG `$description`, a Figma variable description, a comment above the CSS custom property, a Storybook docs description), never an edit to the file. Each edit saved to the system in Resplash saves a new DESIGN.md version; once the file is committed, `resplash check` fails until the repo has the newest, so run `design-md` again and commit it.
6. **Run it locally once.** With `RESPLASH_TOKEN` set in the person's shell, run `npx github:resplashlabs/resplash-app check`. Every source file is checked; errors exit 1. Show the result. Then offer to fix the errors, one rule at a time, or to commit the setup as it is.

## Built pages

When the site builds to HTML files, offer a second step after the build: `npx github:resplashlabs/resplash-app score <folder> --min 70`. It exits 1 when a page is below the mark or has an accessibility fault. On a site that already has faults, start with `--allow-faults` at today's count and lower it as they're fixed. No faults found doesn't mean a page is accessible; a person still has to use it with a keyboard and a screen reader.

## Exceptions

`resplash-ignore <rule>: <reason>` on the line, or on the line above, skips that rule there. The reason is required: an ignore without one is an error of its own. Suggest an ignore only where the person agrees the line is a real exception. For something the system lacks, record a gap with `system_gap` instead.
