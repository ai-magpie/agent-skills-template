---
name: developing-skills
description: Use when creating, editing, reviewing, or validating one Agent Skill or SKILL.md, designing trigger or behavior tests for it, or diagnosing why that skill is not selected or fails to change an agent's behavior. Not for repository-wide maintenance such as dependency updates, CI health, or issue and pull request triage.
---

# Developing Agent Skills

A skill earns its place by making an agent more reliable at a repeated task. Your job is not to fill in a template: it is to turn a need into a discoverable, portable instruction package and show that it changes behavior.

Use this workflow for both new and existing skills. Read the relevant reference when the work reaches that step; do not preload all of them.

## Ground rules

- One skill has one job. If its description needs "and also" for unrelated work, split it.
- A distributable skill must work when only its directory is copied. Keep every file it uses inside that directory; do not link to repository-root files or sibling skills.
- In this repository, ordinary skill work changes only `skills/<name>/`. Root scripts and configuration are shared infrastructure: if the task needs them, explain why before editing. Do not add per-skill entries to root files; directory discovery is the registry. Do not commit installed copies such as `.claude/skills/` or `.agents/skills/`.
- Scale rigor to risk. A small personal skill needs less evidence than one that can delete files, send messages, spend money, or expose data.
- Follow the user's scope. A review-only request does not authorize edits.

## Workflow

1. **Frame the need.** State the repeated task, the wording that should trigger the skill, a near-miss that should not, the observable result, and the boundary. Read sibling `SKILL.md` descriptions to avoid overlap. If the task is a one-off, already solved, or better expressed as a project fact, say so instead of adding a skill. Ask only questions whose answers change the design; if the request is already clear, proceed.
2. **Design the behavior and its evidence.** Decide what the skill must get an agent to do differently and how you will observe it. Choose what belongs in `SKILL.md` versus a reference, script, or asset. Use the [authoring guide](references/authoring.md) for scope, description, freedom, and structure decisions.
3. **Scaffold a new skill, or edit the existing one in place.** Decide which skills root will hold the source before creating files. For a new skill in this template repository, run `npm run new:skill -- <name>`. For an existing skill, edit its directory directly; the generator refuses to overwrite an existing skill. For a skill that the agent should discover directly in another project, target its project discovery directory: `node <this skill directory>/scripts/new-skill.ts --root <project>/.claude/skills <name>` for Claude Code, or `<project>/.agents/skills` for Codex or DSH. A portable source collection can instead live under `<project>/skills/` and be installed later. Without `--root`, the generator uses the parent of the installed copy; for a user-level install that is the user-level skills root, not the current project. The generator needs its dependencies; in a standalone copy, run `npm install` in its directory once, or write `SKILL.md` directly from the template.
4. **Write.** Make the description earn the load and the body earn the outcome. Explain non-obvious constraints; keep the main file short and put detail behind clear, relative links. Delete instructions that would not change behavior.
5. **Evaluate and iterate.** Read the [evaluation guide](references/evaluation.md). Test realistic triggers and at least one real task in a fresh context; repeat load-bearing cases in independent fresh contexts. For an improvement, reproduce the old failure first. Record the prompts, observed evidence, and gaps using the [evaluation plan template](assets/EVAL-PLAN.template.md) or equivalent notes. Fix one cause at a time, then rerun the failing case and the earlier passing cases. If a test cannot be run, say so and leave it unverified.
6. **Validate and prove portability.** In this template repository, run `npm run check`. In another project, run the bundled validator against the skills root you used: `node <this skill directory>/scripts/check-skills.ts <skills-root>`. Then follow the [checks and installation guide](references/checks-and-install.md), copy only the skill directory to a temporary skills root, and confirm every required file still resolves. Do not weaken checks to hide a content problem.
7. **Report.** State the changed paths, validation and evaluation results with evidence, and anything unverified. Only call a skill ready when validation passes and the tested cases meet their acceptance criteria.
