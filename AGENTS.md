# Repository instructions

This repository is a template for portable Agent Skills. `skills/` is the product; the repository root holds shared tooling.

- Read [skills/developing-skills/SKILL.md](skills/developing-skills/SKILL.md) before adding, editing, reviewing, or removing a skill.
- For periodic maintenance checks, dependency or upstream-spec reviews, and issue or pull-request triage, use [skills/maintaining-skills/SKILL.md](skills/maintaining-skills/SKILL.md).
- For ordinary skill work, change only `skills/<name>/`. Do not add per-skill entries to root files. If a change needs shared infrastructure, explain why before editing it.
- A distributable skill must work when only its directory is copied. Do not link to repository-root files or sibling skills.
- Run `npm run check` before reporting completion. Do not weaken checks to hide a content error.
- Never push directly to `main`. Create a branch, open a pull request, and let the required `check` workflow pass before merging.
- Helper scripts and tests are TypeScript. Node.js 24+ runs them directly; do not add a build step for this code.
