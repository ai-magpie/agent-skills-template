# Install and verify developing-skills

`developing-skills` is the authoring guide bundled with this repository. Use this guide when you want it available in another project or in every project on your machine. If you are working inside a clone of this repository, [AGENTS.md](../AGENTS.md) and [CLAUDE.md](../CLAUDE.md) already point your agent to the local copy; you do not need to install anything.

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

2. Install `developing-skills` for the agent you use.

   For Claude Code, user-level:

   ```bash
   npx skills add ai-magpie/agent-skills-template --skill developing-skills -a claude-code -g -y
   ```

   For Codex or DSH, user-level:

   ```bash
   npx skills add ai-magpie/agent-skills-template --skill developing-skills -a codex -g -y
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

The CLI installs the skill files but does not install the npm dependencies declared by the skill. Before using the generator or validator in a CLI-installed copy, run `npm install` once inside the installed `developing-skills` directory. For example, for the Claude Code user-level install above:

```bash
npm install --prefix "$HOME/.claude/skills/developing-skills"
```

### Verify the install

After a global install, list what the CLI recorded for that agent:

```bash
npx skills list -g -a claude-code
# or
npx skills list -g -a codex
```

The exact wording depends on the CLI version and install mode, but `developing-skills` should be listed. This confirms that the CLI recorded the install; it does not prove that a running agent has loaded it. Open a new agent session and ask explicitly:

> Use developing-skills to help me create a skill for ...

If the skill does not appear, see [Troubleshooting](#troubleshooting).

### Update or remove it

For a global install from GitHub:

```bash
npx skills check -g
npx skills update developing-skills -g -y
npx skills remove developing-skills -g -y
```

Omit `-g` for a project-level install. `npx skills check` is read-only; `update` fetches the newest version of the tracked source. If you installed from a local filesystem path, the CLI cannot check that source for updates; re-run `npx skills add` from that path or use a Git source.

## Use a custom directory

When the agent reads a non-standard skills root, such as DSH's `~/.dsh/skills/`, install with the helper bundled in this repository. Run these commands from the cloned repository after `npm install`:

```bash
git clone https://github.com/ai-magpie/agent-skills-template.git
cd agent-skills-template
npm install

npm run install:skills -- --to "$HOME/.dsh/skills" --skill developing-skills
```

`--to` is the skills root: the folder that will directly contain `developing-skills/`, not a project directory. The helper validates the source, refuses to write inside this repository's `skills/`, and refuses to overwrite an existing destination unless `--force` is passed. Use `--all` to copy every skill in the repository.

This route copies files and does not manage a lockfile or future updates. After pulling repository changes, run the copy command again. If you copy the folder by hand, copy `skills/developing-skills/` as a whole to `<your-skills-root>/developing-skills/`. When you want to run its TypeScript helpers in a standalone copy, run `npm install` once inside that copied `developing-skills` directory to install the `yaml` dependency.

## Working inside this repository

You do not need a separate install while working in this repository: [AGENTS.md](../AGENTS.md) and [CLAUDE.md](../CLAUDE.md) point coding agents at the local [`developing-skills`](../skills/developing-skills/SKILL.md). If you want your agent to discover it through its normal skill directory, run a project-level install without `-g`; the installed copies are ignored by Git.

## Troubleshooting

| Symptom                                                | What to try                                                                                                                                      |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `EBADDEVENGINES` or `EBADENGINE`                       | Check `node --version` and `npm --version`; use Node.js 24+ and npm 11+. In this repository, `.nvmrc` selects Node 26 for nvm users.             |
| The skill is not listed after installation             | Confirm the scope (`-g` or project), agent target, and directory. Run `npx skills list -g -a <agent>` from the directory where you installed it. |
| The agent still does not use it                        | Start a new session. Ask for it by name first: "Use developing-skills to ...". Auto-selection depends on the agent and its skill catalog.        |
| `Cannot find package 'yaml'` in a standalone copy      | Run `npm install` once inside the copied `developing-skills` directory.                                                                          |
| `skills update` says a local path cannot be checked    | Reinstall from that path with `npx skills add`, or install from the GitHub repository so the CLI can track updates.                              |
| `developing-skills` is missing from a custom directory | Check that the target is the skills root, not its parent or child. The helper creates `<target>/developing-skills/`.                             |
| Permission or conflict errors during a custom copy     | The helper refuses to overwrite an existing skill folder unless you pass `--force`. Choose another destination or replace it deliberately.       |

## Review before you install

Skills are instructions and scripts that run with the permissions of your agent. Read `SKILL.md` and any bundled scripts before installing a skill you do not already trust. This repository's skill is present in the source tree for review, and the CLI prints a reminder that skills can run with full agent permissions.

## Next

- [Read the skill definition](../skills/developing-skills/SKILL.md)
- [Using developing-skills](using-developing-skills.md)
- [Return to the README](../README.md)
