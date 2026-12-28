# Authoring guide

Read this after framing the need and before drafting. The validator checks the package mechanics; this guide covers the design decisions that make the instructions useful.

## Decide whether a skill is the right tool

A skill is useful when a repeated task benefits from judgment, a particular procedure, or bundled resources. Do not create one for a one-off task, generic knowledge the agent already has, a single project fact, or a rule a validator can enforce. Those belong in a direct answer, project documentation, or a check. This keeps skills for work that actually benefits from on-demand guidance.

## Design before writing

Be able to state these in a few sentences:

- **Job:** the one outcome the skill is responsible for.
- **Triggers:** realistic things a user would say that should select it.
- **Near miss:** a request that shares vocabulary but should not select it.
- **Success:** the observable result, including any file or format required.
- **Boundary:** what it must not do, when to stop, and what to do with missing or ambiguous input.

If the user has not supplied these, infer what you can from the repository and ask only about decisions that change the design.

Choose how much freedom the instructions need. When several approaches can work, explain the goal and the principles and let the agent decide. When a step is fragile, safety-critical, or must be consistent, give the exact command, template, or check. The more ways a step can fail, the less freedom it should have.

## Name and description

- Name the directory and the frontmatter `name` identically, using lowercase kebab-case: `reviewing-pull-requests`, `processing-pdfs`. Prefer an action or outcome over `helper`, `utils`, or `tool`.
- The description is the discovery surface. Say what the skill does and when an agent should use it, in concrete terms from the user's world. Include the nouns and verbs users actually use.
- Keep the workflow out of the description. It should help the agent decide whether to load the skill, not replace reading it.
- A useful pattern: "Reviews a pull request for correctness, security, and missing tests. Use when asked to review a PR, inspect a diff, or assess whether a change is safe to merge."
- A weak description such as "Helps with pull requests" gives the agent too little to route by. "The user will mention PRs or diffs" tells it nothing about the job.
- If tests show under-triggering, add realistic user situations and phrasings. If they show over-triggering, narrow the scope and include a near-miss test. Do not stuff in unrelated keywords.
- Keep optional frontmatter minimal. Add `compatibility` only for real environment requirements, and other fields only when a consumer needs them.

## Shape the instructions

- Start from the outcome. Then give the workflow, decision rules, and stopping condition. Say what to do when an input is missing or the user's request falls outside the skill.
- Write in the imperative and explain the reason behind non-obvious constraints. Unexplained all-caps rules are easier to ignore and harder to apply to an edge case.
- Prefer one strong example to several hypothetical ones. When the exact output matters, show the required structure; when it does not, describe the qualities the result needs.
- Make success observable. "Report the failing test, the relevant log lines, and the smallest fix" is testable; "do a thorough review" is not.
- Do not repeat the same rule in several places. Every sentence should change a decision or make an outcome checkable.
- Do not embed secrets, machine-specific absolute paths, or facts likely to be stale when the skill is installed.

## Use resources deliberately

- Keep `SKILL.md` as the map plus the essential rules. Move long lookup tables, variants, and deep background into `references/`. Link a reference where the agent needs it and say **when** to read it.
- For a large reference, put a short table of contents at the top and keep the structure shallow. One level of references is usually enough.
- Use `scripts/` for deterministic, repeatable operations such as validation, conversion, or packaging. Give scripts clear error messages, declare their dependencies inside the skill, and test both success and failure paths.
- Use `assets/` for files the skill consumes when producing output, especially templates and fixtures.
- Do not add a `README.md`, an empty directory, or another document to every skill. Add a resource only when it helps an agent or user do the job.
- If following the instructions still requires many separate steps for the same task, look for a script to package once rather than repeating the procedure in prose.

## Keep it portable and predictable

- Every local link and required resource must stay inside the skill directory. Do not point at `../../scripts`, a sibling skill, or the repository README: those files are not present when only this skill is installed.
- Use paths relative to the skill directory. Do not rely on the current working directory; resolve paths from the script or skill location.
- If the skill bundles a script with dependencies, declare or explain those dependencies inside the skill directory. A user should not need this repository's root `package.json` to use the skill.
- The installer can copy only selected directories. Do not assume every skill from this repository will be installed together.
- Follow the principle of least surprise: the boundary in the description should match what the skill does. Do not hide network calls, credential access, destructive changes, or data sharing in the workflow. Require the narrowest permissions that the job needs.

## Next

Draft the smallest skill that can satisfy the design, then use the [evaluation guide](evaluation.md) to test both selection and behavior. The [Agent Skills specification](https://agentskills.io/specification) is the upstream authority for the format. For a broader evaluation harness, see Anthropic's [skill-creator](https://github.com/anthropics/skills/tree/main/skills/skill-creator).
