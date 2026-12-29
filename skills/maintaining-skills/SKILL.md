---
name: maintaining-skills
description: 'Use when asked to run a repository-wide "skill doctor" or maintenance check on an Agent Skills repository: upstream specification or tooling drift, dependency updates and advisories, CI health, open issues and pull requests, or routine upkeep. Returns a prioritized list of choices and makes no changes before you select; not for authoring, editing, or reviewing the content of one skill.'
---

# Maintaining Agent Skills

This is the maintenance doctor for an Agent Skills repository and the counterpart to the repository's skill-development workflow. Development changes a skill; maintenance scans the repository for the next useful, evidence-backed changes.

**The report is the deliverable, and the scan must not change the repository.** Until the user selects specific item IDs from your report, do not edit files, install or update packages, open or merge pull requests, comment on issues, or change repository settings. Before running a repository-defined check, inspect its command and scripts to confirm it does not write; run only checks you have confirmed are non-writing, and report any file a check changes rather than hiding or cleaning it. Selection authorizes the action described for those items, not an open-ended cleanup.

## Workflow

1. **Set the scope.** Work from the repository root. Record the current branch, commit, default branch, and whether the worktree is already dirty. If the user named an area or artifact, limit the scan; otherwise check all areas. Do not treat pre-existing local changes as part of the repository state without checking.
2. **Collect the facts.** Follow the [maintenance playbook](references/maintenance-playbook.md). Read the [upstream baseline](references/upstream-baseline.json) and compare its recorded commits with the sources' current histories. After confirming they are non-writing, check the repository's own declared checks, dependency state, open GitHub work, and CI or service health. Missing `gh`, credentials, network, or a service limit goes under "Not checked"; it is not a repo defect.
3. **Turn evidence into choices.** Keep only observations that can support a concrete action. Deduplicate related signals, such as one advisory seen in npm audit, a Dependabot alert, and an open issue. Give each item an ID, a short actionable title, evidence with a path, link, or command, a proposed action, its risk and effort, and the condition that proves it is done. Use area prefixes such as `SPEC-1`, `DEPS-2`, `CI-3`, `ISSUE-4`, `PR-5`, `SEC-6`, or `DOC-7`.
4. **Rank and report.** Put security problems, failing CI on the default branch, and broken current behavior first. Then place specification or tooling drift, dependency updates, and community follow-ups. Separate "recommended next" from optional backlog. Use the [report template](assets/MAINTENANCE-REPORT.template.md) or an equivalent structure. Report checks that need no action separately; do not turn green results into work.
5. **Stop and ask for a choice.** End with a direct request for the IDs the user wants handled, for example: `Reply with the IDs to execute, such as SPEC-1 and DEPS-2.` Do not begin execution, even for low-risk items, until the user chooses.
6. **Execute only the chosen items.** For each selected ID, perform the action and verification stated in the report; do not bundle unrelated cleanup. If the scope grows or new evidence changes the action, stop and present the revision. For repository changes, work on a branch and follow the repository's review and CI process; never bypass branch protection. For public issues, reviews, comments, merges, or releases, do only the action described in the selected item.
7. **Close the loop.** Report the result with evidence and any remaining unverified parts. When an item that reviewed an upstream source is completed, update that source's commit in the baseline; otherwise the next run will report it again. Re-run the affected checks, and the doctor when practical, to verify.

## Good maintenance looks like

- A check with nothing to do says so and names what it verified.
- A finding includes evidence and a clear next action, not just "outdated" or "needs attention".
- One item is one decision and can be executed without reading the whole report again.
- Routine automated updates do not become duplicate manual work; link the existing pull request, issue, or alert.
- A change made for one item does not silently change a skill's scope, ownership, or release behavior.

## Boundaries

- Do not perform unbounded code review or broad rewriting. If a fix is really skill-development work, hand it to the repository's authoring workflow as a separate item.
- Do not call a package upgrade safe just because a newer version exists. Respect the Node and npm baseline and major-version implications.
- Do not report a missing tool, an inaccessible private source, or an unauthenticated check as a repository defect.
- When the user asks for a specific improvement immediately rather than a scan, act only within that stated scope, but still collect evidence and verify the result.
