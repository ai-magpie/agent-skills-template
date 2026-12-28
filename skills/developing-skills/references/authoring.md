# Authoring guide

Read this when deciding what a skill should contain or how to write it. The local validator enforces structure; this guide covers the judgment it cannot automate.

## Start with one job

- Give the skill one clear responsibility. If its description needs "and also" for unrelated work, split it.
- Identify who uses the result, the inputs they start with, and what a successful result contains.
- State what the skill does not cover. If a request falls outside that boundary, the agent should say so instead of stretching the workflow.
- Check sibling descriptions before creating a directory. A second trigger should extend or replace an existing skill, not duplicate it.

## Name and description

- Name the directory and the frontmatter `name` identically, using lowercase kebab-case: `reviewing-pull-requests`, `processing-pdfs`. Avoid `helper`, `utils`, or a generic `tool`.
- The description is the discovery surface. Say what the skill does and when an agent should use it in 1-1024 characters. Include words users actually say.
- Good pattern: "Reviews a pull request for correctness, security, and missing tests. Use when asked to review a PR, inspect a diff, or assess whether a change is safe to merge."
- Do not put the workflow in the description. It should help the agent decide whether to load the skill, not replace reading it.
- Keep optional fields minimal. Add `compatibility` only for real environment requirements, and include license metadata only when needed.

## Write the instructions

- Write the body in the imperative. Give the outcome, the critical constraints, and the stopping condition.
- Explain a requirement when the reason helps the agent apply it to an edge case. Avoid unexplained all-caps rules and long lists of imagined failures.
- Put the trigger and quick contract in `SKILL.md`. Move long lookup tables, variants, and deep reference material to `references/` and link them with a relative Markdown link plus a sentence saying when to read them.
- Scripts are for deterministic, repeatable actions. Assets are files the skill consumes, such as templates or fixtures.
- Do not add a `README.md` or empty optional directory to every skill. Add a file only when an agent or user needs it.
- Do not include secrets, machine-specific absolute paths, or facts that will be stale before the skill is installed.

## Keep it portable

- Every local link and required resource must stay inside the skill directory. Do not point at `../../scripts`, a sibling skill, or the repository README: those files are not present when only this skill is installed.
- Use paths relative to the skill directory. Do not rely on the current working directory when running a bundled script; resolve files from the script or skill location.
- If the skill bundles a script with dependencies, declare or explain those dependencies inside the skill directory. A user should not need this repository's root `package.json` to use the skill.
- The installer can copy only selected directories. Do not assume every skill from this repository will be installed together.

## Test before calling it ready

1. In this template repository, run `npm run check` for frontmatter, naming, links, formatting, Markdown structure, and script tests. In a copied installation, use the bundled validator described in the checks reference.
2. Write two prompts that should trigger the skill and one near-miss that should not. Try them in a fresh session.
3. Run one realistic task and inspect the output and the steps the agent took. A triggered skill can still give a wrong answer.
4. For high-impact or surprising skills, compare a run with the skill available against one without it. Do not claim an improvement you did not observe.

The [Agent Skills specification](https://agentskills.io/specification) is the upstream authority for the format. These local rules add this repository's portability and validation requirements.
