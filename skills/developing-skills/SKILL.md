---
name: developing-skills
description: Use when creating, editing, reviewing, or validating an Agent Skill or SKILL.md, designing trigger or behavior tests for one, or diagnosing why a skill is not selected or fails to change an agent's behavior. Applies in this template repository and to standalone copies of this skill.
---

# Developing Agent Skills

A skill earns its place by making an agent more reliable at a repeated task. Your job is not to fill in a template: it is to turn a need into a discoverable, portable instruction package and show that it changes behavior.

Use this workflow for new and existing skills. Read a linked reference when the work reaches that step; do not preload all of them.

## Ground rules

- One skill has one job. If its description needs "and also" for unrelated work, split it.
- A distributable skill must work when only its directory is copied. Keep every file it uses inside that directory; do not link to repository-root files or sibling skills.
- In this repository, ordinary skill work changes only `skills/<name>/`. Root scripts and configuration are shared infrastructure: if the task needs them, explain why before editing. Do not add per-skill entries to root files; directory discovery is the registry. Do not commit installed copies such as `.claude/skills/` or `.agents/skills/`.
- Scale rigor to risk. A small personal skill needs less evidence than one that can delete files, send messages, spend money, or expose data.
- Follow the user's scope. A review-only request does not authorize edits.

## Workflow

1. **Frame the need.** State the repeated task, the wording that should trigger the skill, a near-miss that should not, the observable result, and the boundary. Read sibling `SKILL.md` descriptions to avoid overlap. If the task is a one-off, already solved, or better expressed as a project fact, say so instead of adding a skill. Ask only questions whose answers change the design; if the request is already clear, proceed.
2. **Design the behavior and its evidence.** Decide what the skill must get an agent to do differently and how you will observe it. Choose what belongs in `SKILL.md` versus a reference, script, or asset. Use the [authoring guide](references/authoring.md) for scope, description, freedom, and structure decisions.
3. **Scaffold.** From this template repository root, run `npm run new:skill -- <name>`. It creates only `skills/<name>/SKILL.md`. Outside the template repository, the bundled scripts treat the directory containing this `SKILL.md` as the skill and its parent as the skills root; run `node <this skill directory>/scripts/new-skill.ts <name>` and confirm that is where you want the sibling skill.
4. **Write.** Make the description earn the load and the body earn the outcome. Explain non-obvious constraints; keep the main file short and put detail behind clear, relative links. Delete instructions that would not change behavior.
5. **Evaluate and iterate.** Read the [evaluation guide](references/evaluation.md). Test realistic triggers and at least one real task in a fresh context; for an improvement, reproduce the old failure first. Record the prompts, observed evidence, and gaps using the [evaluation plan template](assets/EVAL-PLAN.template.md) or equivalent notes. Fix one cause at a time, then rerun the failing case and the earlier passing cases. If a test cannot be run, say so and leave it unverified.
6. **Validate and prove portability.** Run `npm run check`, then follow the [checks and installation guide](references/checks-and-install.md). Copy only the skill directory to a temporary skills root and confirm every required file still resolves. Do not weaken checks to hide a content problem.
7. **Report.** State the changed paths, validation and evaluation results with evidence, and anything unverified. Only call the skill ready when validation passes and the tested behavior meets its purpose.
