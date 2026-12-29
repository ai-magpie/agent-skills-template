# Install and verify the bundled skills

This repository bundles two skills: `developing-skills` for authoring and improving skills, and `maintaining-skills` for periodic maintenance checks. The installation commands below are ready to copy and use user-level scope (`-g`); omit `-g` for a project-level install.

Use this guide when you want either skill available in another project or in every project on your machine. If you are working inside a clone of this repository, [AGENTS.md](../AGENTS.md) and [CLAUDE.md](../CLAUDE.md) already point your agent to the local copies; you do not need to install anything.

## Before you start

- Node.js 24.0.0 or newer and npm 11 or newer. The `skills` CLI needs Node and npm; the bundled helper scripts run TypeScript directly on Node 24+ and need no build step.
- An agent that supports Agent Skills, such as Claude Code, Codex, or DSH.
- Network access for `npx` to fetch the CLI package and the repository.
- Git if you plan to clone this repository or use the custom-directory route below.

## Install with the skills CLI

This is the recommended route for agent-supported install locations.

1. Preview what the repository offers:

   ```bash
   npx skills add ai-magpie/agent-skills-template --list
   ```

2. Install the skill you want. Each command below is ready to copy.

   `developing-skills` for Claude Code:

   ```bash
   npx skills add ai-magpie/agent-skills-template --skill developing-skills -a claude-code -g -y
   ```

   `developing-skills` for Codex or DSH:

   ```bash
   npx skills add ai-magpie/agent-skills-template --skill developing-skills -a codex -g -y
   ```

   `maintaining-skills` for Claude Code:

   ```bash
   npx skills add ai-magpie/agent-skills-template --skill maintaining-skills -a claude-code -g -y
   ```

   `maintaining-skills` for Codex or DSH:

   ```bash
   npx skills add ai-magpie/agent-skills-template --skill maintaining-skills -a codex -g -y
   ```

   Omit `-g` to install into the current project only. `-y` skips confirmation prompts after you have selected the skill, target, and scope.

The common install locations are:

| Agent       | Agent flag (`-a` / `--agent`)    | User-level directory | Project directory |
| ----------- | -------------------------------- | -------------------- | ----------------- |
| Claude Code | `claude-code`                    | `~/.claude/skills/`  | `.claude/skills/` |
| Codex       | `codex`                          | `~/.agents/skills/`  | `.agents/skills/` |
| DSH         | use `codex` for this shared path | `~/.agents/skills/`  | `.agents/skills/` |

DSH has no separate target in the current CLI. Its project roots are `.dsh/skills/` and `.agents/skills/`, and its user roots are `~/.dsh/skills/` and `~/.agents/skills/`. The `codex` target covers both `.agents/skills/` locations. For a `.dsh` root, use the [custom-directory route](#use-a-custom-directory).

The [skills CLI documentation](https://github.com/vercel-labs/skills/blob/main/docs/commands.md) lists the other supported targets, scope rules, and options. Use `--copy` when you need independent files instead of the CLI's default install mode.

Only `developing-skills` declares npm dependencies; `maintaining-skills` has none. The CLI installs skill files but does not install npm dependencies declared by a skill. Before using the generator or validator in a CLI-installed `developing-skills` copy, run `npm install` once inside its installed directory. For the user-level paths above:

For Claude Code:

```bash
npm install --prefix "$HOME/.claude/skills/developing-skills"
```

For Codex or DSH:

```bash
npm install --prefix "$HOME/.agents/skills/developing-skills"
```

### Verify the install

After a global install, list what the CLI recorded for that agent:

```bash
npx skills list -g -a claude-code
# or
npx skills list -g -a codex
```

The exact wording depends on the CLI version and install mode, but the skill you installed should be listed. This confirms that the CLI recorded the install; it does not prove that a running agent has loaded it. Open a new agent session and ask explicitly:

> Use developing-skills to help me create a skill for ...

Or, for a maintenance check:

> Use maintaining-skills to run a maintenance check on this repository.

If the skill does not appear, see [Troubleshooting](#troubleshooting).

### Update or remove a skill

For a global install from GitHub, check and update:

```bash
npx skills check -g
npx skills update developing-skills -g -y
npx skills update maintaining-skills -g -y
```

To remove a global installation:

```bash
npx skills remove developing-skills -g -y
npx skills remove maintaining-skills -g -y
```

Removal deletes the installed copy. `npx skills check` is read-only; `update` fetches the newest version of the tracked source. If you installed from a local filesystem path, the CLI cannot check that source for updates; re-run `npx skills add` from that path or use a Git source. Omit `-g` for a project-level install.

## Use a custom directory

When the agent reads a non-standard skills root, such as DSH's `~/.dsh/skills/`, install with the helper bundled in this repository. Run these commands from the cloned repository after `npm install`:

```bash
git clone https://github.com/ai-magpie/agent-skills-template.git
cd agent-skills-template
npm install

npm run install:skills -- --to "$HOME/.dsh/skills" --skill developing-skills
npm run install:skills -- --to "$HOME/.dsh/skills" --skill maintaining-skills
```

`--to` is the skills root: the folder that will directly contain the selected skill folder, not a project directory. The helper validates the source, refuses to write inside this repository's `skills/`, and refuses to overwrite an existing destination unless `--force` is passed. Use `--all` to copy every skill in the repository.

This route copies files and does not manage a lockfile or future updates. After pulling repository changes, rerun the copy commands with `--force`. This replaces the existing skill directories and discards local edits inside them, so save those edits first:

```bash
npm run install:skills -- --to "$HOME/.dsh/skills" --skill developing-skills --force
npm run install:skills -- --to "$HOME/.dsh/skills" --skill maintaining-skills --force
```

To copy by hand, copy `skills/<name>/` as a whole to `<your-skills-root>/<name>/`. Only `developing-skills` has helper scripts; run `npm install` once inside that copied directory to install its `yaml` dependency.

## Working inside this repository

You do not need a separate install while working in this repository: [AGENTS.md](../AGENTS.md) and [CLAUDE.md](../CLAUDE.md) point coding agents at the local [`developing-skills`](../skills/developing-skills/SKILL.md) and [`maintaining-skills`](../skills/maintaining-skills/SKILL.md). If you want your agent to discover them through its normal skill directory, run a project-level install without `-g`; the installed copies are ignored by Git.

## Troubleshooting

| Symptom                                               | What to try                                                                                                                                 |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `EBADDEVENGINES` or `EBADENGINE`                      | Check `node --version` and `npm --version`; use Node.js 24+ and npm 11+. In this repository, `.nvmrc` selects Node 26 for nvm users.        |
| The skill is not listed after installation            | Confirm the scope (`-g` or project), agent target, and directory. Run `npx skills list -g -a claude-code` or `npx skills list -g -a codex`. |
| The agent still does not use it                       | Start a new session. Ask for the skill by name first. Auto-selection depends on the agent and its skill catalog.                            |
| `Cannot find package 'yaml'` in a standalone copy     | Run `npm install` once inside the copied `developing-skills` directory.                                                                     |
| `skills update` says a local path cannot be checked   | Reinstall from that path with `npx skills add`, or install from the GitHub repository so the CLI can track updates.                         |
| The selected skill is missing from a custom directory | Check that the target is the skills root, not its parent or child. The helper creates `<target>/<skill-name>/`.                             |
| Permission or conflict errors during a custom copy    | The helper refuses to overwrite an existing skill folder unless you pass `--force`. Choose another destination or replace it deliberately.  |

## Review before you install

Skills are instructions and scripts that run with the permissions of your agent. Read `SKILL.md` and any bundled scripts before installing a skill you do not already trust. Both skills are present in the source tree for review, and the CLI prints a reminder that skills can run with full agent permissions.

## Next

- [Read the skill definition](../skills/developing-skills/SKILL.md)
- [Read the maintenance skill definition](../skills/maintaining-skills/SKILL.md)
- [Using developing-skills](using-developing-skills.md)
- [Using maintaining-skills](using-maintaining-skills.md)
- [Return to the README](../README.md)
