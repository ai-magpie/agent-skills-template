---
name: developing-skills
description: Use when adding, editing, reviewing, or removing an Agent Skill in this repository, or when checking that a skill can be installed on its own. Guides the local template, authoring, validation, and installation workflow.
---

# Developing Agent Skills

`skills/` is the product; the rest of the repository is shared plumbing. Use this workflow whenever a skill is added, changed, reviewed, or removed.

## Boundaries

- One skill is one direct child directory of `skills/` with one root `SKILL.md`. The directory name and frontmatter `name` must match.
- A distributable skill must work when only its directory is copied. Keep every file it uses inside that directory; do not link to repository root files or sibling skills.
- For ordinary skill work, change only `skills/<name>/`. Root package scripts and configuration are shared infrastructure: if the task needs to change them, explain why before editing.
- Do not add per-skill entries to root files. Directory discovery is the registry.
- Do not commit installed copies such as `.claude/skills/` or `.agents/skills/`.

## Workflow

1. **Define the skill.** Write down its one job, triggers, expected output, and exclusions. If the task is unclear, ask before creating files.
2. **Check overlap.** Read sibling `SKILL.md` descriptions first. Extend an existing skill when the job is the same; otherwise create a separate directory.
3. **Scaffold.** From the template repository root, run `npm run new:skill -- <name>`. It creates only `skills/<name>/SKILL.md`. Edit that file.
4. **Write.** Use [the authoring guide](references/authoring.md) for description, progressive disclosure, resources, and test design. Add optional directories only when they carry something real.
5. **Validate.** Run `npm run check`, then fix every reported error. Run `npm run format` when formatting fails. If this skill was copied outside the template repository, its bundled scripts resolve the skills root from the skill's location: run `node <this skill directory>/scripts/check-skills.mjs` instead.
6. **Prove it is portable.** Follow [the installation checks](references/checks-and-install.md). Copy only the skill directory to a temporary skills root and confirm its files still resolve there.
7. **Check behavior.** In a fresh session, try at least two prompts that should trigger this skill and one that should not. Run one realistic task and inspect the result, not just the final answer. If no fresh-session runner is available, say so and mark behavior unverified.

## Report

State the changed paths, the validation command and result, and what behavior was tested. If you skipped a check, say why. Only claim a skill is ready when validation passes and the skill works from its own directory.

Outside this template repository, the bundled scripts treat the directory containing this `SKILL.md` as the skill, and its parent as the skills root. Confirm that this is the root the user wants to edit before creating a sibling skill.
