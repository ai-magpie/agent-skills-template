# Using maintaining-skills

`maintaining-skills` is the maintenance doctor for an Agent Skills repository. It scans for worthwhile upkeep and returns a numbered list for you to choose from. It inspects files and runs only checks confirmed not to write; it changes nothing until you select items.

Use it for periodic upkeep: upstream specification or tooling changes, dependency updates and advisories, CI health, and open issues or pull requests. For creating or changing a specific skill, use [developing-skills](using-developing-skills.md) instead.

## Run a check

After [installing the bundled skills](install.md), start a new agent session and ask:

> Use maintaining-skills to run a maintenance check on this repository.

You can narrow the scan in the same request. For example:

> Use maintaining-skills to check dependencies and open pull requests only.

The report records the repository, branch, commit, worktree state, what was checked, and anything that could not be verified. If a tool, credential, or source is unavailable, or a repository check cannot be confirmed as non-writing, that belongs under "Not checked" rather than in the action list.

## Read the report

The report is a list of independently selectable items, each with an ID such as `SPEC-1`, `DEPS-2`, `CI-3`, `ISSUE-4`, `PR-5`, `SEC-6`, or `DOC-7`. A useful item tells you:

- **Why** it is proposed, with evidence such as a path, command result, URL, or commit;
- **Proposed action**, stated in one sentence;
- **Done when**, with an observable result you can verify;
- **Suggested** priority and the approximate risk or effort.

Checks with nothing to do and checks that could not be run are reported separately. An empty action list is a valid result. The report is a proposal, not a full code review or a commitment to change everything it mentions.

## Choose what happens next

Reply with the IDs you want, for example:

> Execute SPEC-1 and DEPS-2.

You can also ask for more context before choosing:

> Explain DEPS-2 first, and do not change anything yet.

Or stop after the scan:

> No changes for now.

Selecting an ID authorizes the action described for that item. It does not authorize unrelated cleanup. Review and merge are separate actions for a pull request; merging happens only when it is its own selected item. For a public issue or pull request, the report should describe the concrete response or code action it proposes.

## What happens after you choose

For repository changes, the agent works on a branch, follows the repository's review and CI rules, and reports what it changed and verified. For an upstream review, it updates the relevant baseline only after that review is complete. If new evidence changes the scope or cost of an item, it should stop and present the revised choice rather than expanding the work silently.

During the initial scan, if the agent starts editing files or posting to GitHub before you select an ID, stop it and ask for the read-only maintenance report. Do not treat a green check or a passing test as proof that everything in the repository is current.

## What to expect

- The first report may be short: "No action needed" plus what was checked is normal.
- A low-severity or development-only advisory may be proposed with lower priority than a broken check or a failing test.
- A missing tool or permission is an unverified area, not automatically a defect.
- The report is meant to make the next decision smaller, not to trigger a general rewrite.

## Next

- [Install and verify the bundled skills](install.md)
- [Use developing-skills](using-developing-skills.md)
- [Read the maintaining-skills definition](../skills/maintaining-skills/SKILL.md)
- [Maintenance playbook](../skills/maintaining-skills/references/maintenance-playbook.md)
- [Maintenance report template](../skills/maintaining-skills/assets/MAINTENANCE-REPORT.template.md)
- [Return to the README](../README.md)
