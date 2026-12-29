# Using developing-skills

`developing-skills` is a working method for creating and improving Agent Skills. It turns a repeated task into a small, discoverable instruction package, then checks that the skill is selected for the right requests and changes what the agent does.

Use it when you have a task that will recur, a skill that is hard to trigger, or a skill whose output is inconsistent. Do not create a skill for a one-off request, a single project fact, or a rule a validator can enforce; the skill will tell you when that is the better choice.

For periodic upkeep, dependency updates, upstream specification changes, or open issues and pull requests, use the [maintaining-skills](../skills/maintaining-skills/SKILL.md) maintenance doctor instead.

## Before you start

If you work in a clone of this repository, [AGENTS.md](../AGENTS.md) already points your agent to the local guides. To use the skill in another project, follow [Install and verify the bundled skills](install.md) first.

## A first request

A useful request names the outcome, the boundary, and what success looks like. You do not need to write a formal specification. For example:

> Use developing-skills to create a skill for triaging failed CI runs. It should read the failure log and recent changes, identify likely causes with evidence, and suggest the next command to try without editing files. It must not attempt fixes.

If you only have a rough idea, start there:

> Use developing-skills to help me shape a skill for keeping API documentation in sync with handler code. I am not sure about the exact workflow yet.

The guide should ask only about decisions it cannot infer; it should not interview you about things already clear in the request or repository.

## Decide where the skill lives

A **skills root** is the directory that directly contains skill folders. Two roots matter:

- The **source root** in this template is `skills/<name>/`. It is the copy you review and publish.
- The **discovery directory** an agent reads is `.claude/skills/` for Claude Code or `.agents/skills/` for Codex and DSH, either in the project or under your user directory. The [install guide](install.md#install-with-the-skills-cli) lists these paths.

The generator defaults to the parent of the installed `developing-skills` directory. For a user-level install, that would create another user-level skill, not one in your project. For a project-only skill, target the agent's discovery directory explicitly. For a user-level Claude Code install:

```bash
node "$HOME/.claude/skills/developing-skills/scripts/new-skill.ts" \
  --root "/path/to/project/.claude/skills" my-skill
```

For Codex or DSH, use `/path/to/project/.agents/skills` with the same command. If this skill is installed elsewhere, use its installed location as the first path. Start a new agent session after writing so the project skills are read.

`--root` is the directory that will directly contain the new skill folder; it is created if missing. If you are building a portable source collection to share, use this template's `skills/` root and `npm run new:skill -- my-skill` inside a clone, then install the result with the CLI. The generator needs the dependencies declared in its own `package.json`; in a standalone install, run `npm install` there once first, or write `SKILL.md` from the template directly. The validator checks every skill directly under the root you give it, not only the new one.

## Prompt patterns

### Create a new skill

> Use developing-skills to create a skill called `reviewing-changes`. It should ... Use it when ... It must not ...

Include real phrases users might say if you have them. A near-miss such as "I want to rewrite a commit message" is useful when the skill is about reviewing code changes.

### Improve an existing skill

Describe the failure instead of prescribing the fix:

> Use developing-skills to improve `skills/release-notes`. When I say "draft release notes for the changes since v1.2.0", it often is not invoked. When it is, it uses the wrong headings and does not tie claims to commits. It must not invent changes.

The agent should reproduce the failure, snapshot the old version when it can, and compare the revised behavior against it.

### Ask for a review only

> Use developing-skills to review `skills/checking-api-docs` for trigger clarity, test coverage, and portability gaps. Do not edit files; report the highest-impact findings with evidence.

A review-only request should not turn into an unasked rewrite.

### Check that a skill is portable before sharing it

> Use developing-skills to check that `skills/release-notes` still works when copied on its own, and tell me what you could not verify.

Use this before sharing a skill with users or after moving its files.

## What the skill should do

The workflow has four phases:

1. **Frame and design.** Name the one job, realistic triggers, a near miss, the observable result, and the boundary. Check sibling skills before adding another.
2. **Write.** Keep `SKILL.md` small. Add references, scripts, or assets only when they improve the outcome, and explain non-obvious constraints.
3. **Evaluate.** Test whether a fresh agent chooses the skill and whether it produces the required result with the skill loaded. Compare with a baseline when it is meaningful. Record what passed, failed, and remains unverified.
4. **Validate and report.** Run the repository checks, copy only the skill directory to a temporary skills root to prove portability, then report the evidence.

The [authoring guide](../skills/developing-skills/references/authoring.md) covers the writing decisions. The [evaluation guide](../skills/developing-skills/references/evaluation.md) explains how to design cases, write assertions, and react to failures. The [evaluation plan template](../skills/developing-skills/assets/EVAL-PLAN.template.md) is a place to record the evidence.

## What a ready result looks like

In a repository that uses this template's layout:

- Ordinary work is limited to `skills/<name>/`. If shared infrastructure must change, the agent explains why first.
- The description says what the skill does and when to use it in a user's vocabulary.
- The instructions define the outcome, workflow, constraints, and stopping condition. Detail that is not always needed lives in a linked reference.
- The skill works when its directory is copied on its own; it does not link to repository root files or sibling skills.
- The repository checks pass, and the report includes observed test evidence. Anything not tested is called out as unverified.
- No new rules were added just to make one example pass.

## How to respond

Treat the first output as a draft you can test. Give a specific failure rather than a quality score:

> The skill was not selected for "check the API docs before release". It chose another skill. The request uses the word "docs" but not "audit", and should still trigger ours.

Or describe a wrong result:

> With the skill loaded, every bullet had a commit hash. But one bullet claimed a performance improvement that the diff does not show.

Then ask the agent to make the smallest change that addresses the observation and rerun the failing case plus the earlier passing cases. The [evaluation guide](../skills/developing-skills/references/evaluation.md) includes a diagnosis table for common failures.

## Scope and side effects

`developing-skills` changes skill files and may run local validation and test commands. It should not edit unrelated files, publish releases, or silently change shared infrastructure; ask it to stop and explain if that is needed. As with any skill, review the changes before sharing them.

## Next

- [Install and verify the bundled skills](install.md)
- [Read the skill definition](../skills/developing-skills/SKILL.md)
- [Authoring guide](../skills/developing-skills/references/authoring.md)
- [Evaluation guide](../skills/developing-skills/references/evaluation.md)
- [Checks and installation](../skills/developing-skills/references/checks-and-install.md)
- [Return to the README](../README.md)
