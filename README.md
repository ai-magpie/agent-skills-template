# Agent Skills Template

A skill-first template for authoring, testing, publishing, and maintaining portable [Agent Skills](https://agentskills.io). Put a skill in `skills/<name>/`; one command validates the repository, and the same folders install with the `skills` CLI.

**Choose your path:**

- Use the bundled authoring guide: [Install developing-skills](#install-developing-skills)
- Run a maintenance check: [Maintain the repository](#maintain-the-repository)
- Use this repository as a starting point: [Start from this template](#start-from-this-template)
- Add or change a skill here: [Create a skill](#create-a-skill)

## Install developing-skills

`developing-skills` is the guide bundled with this repository for turning a repeated task into a discoverable, tested skill. You need Node.js 24 or newer and npm 11 or newer. Preview what is available, then install the skill into the agent you use:

```bash
npx skills add ai-magpie/agent-skills-template --list
```

For Claude Code, user-level:

```bash
npx skills add ai-magpie/agent-skills-template --skill developing-skills -a claude-code -g -y
```

For Codex or DSH, user-level:

```bash
npx skills add ai-magpie/agent-skills-template --skill developing-skills -a codex -g -y
```

- Omit `-g` to install into the current project only.
- DSH has no separate target in the current CLI. Its project roots are `.dsh/skills/` and `.agents/skills/`, and its user roots are `~/.dsh/skills/` and `~/.agents/skills/`. Use the `codex` target for the shared `.agents` directories.
- Use `--copy` if you need independent files rather than the CLI's default install mode.
- To install a skill from another repository created with this template, replace `developing-skills` with the name shown by `--list`.

Only `developing-skills` declares npm dependencies, and the CLI does not install them. Before using its helpers from a CLI-installed copy, run `npm install` once in that directory (see [Install and verify](docs/install.md#install-with-the-skills-cli)). For the user-level paths above:

For Claude Code:

```bash
npm install --prefix "$HOME/.claude/skills/developing-skills"
```

For Codex or DSH:

```bash
npm install --prefix "$HOME/.agents/skills/developing-skills"
```

Start a new agent session after installing and ask:

> Use developing-skills to help me create a skill for ...

If you are working inside this repository, [AGENTS.md](AGENTS.md) and [CLAUDE.md](CLAUDE.md) already point your agent to the local guides; installation is for using them from other projects. For other agents, custom directories such as `~/.dsh/skills`, verification, updates, removal, and troubleshooting, see [Install and verify the bundled skills](docs/install.md).

## Use developing-skills

`developing-skills` follows four phases (its [detailed workflow](skills/developing-skills/SKILL.md) breaks them into smaller steps):

1. Frame and design the need, checking for overlap with existing skills.
2. Write the skill, adding references, scripts, or assets only when they help.
3. Evaluate and iterate using fresh-context triggers, real tasks, and a baseline when useful.
4. Validate the package, prove standalone portability, and report what remains unverified.

See [Using developing-skills](docs/using-developing-skills.md) for prompt examples, what a ready result looks like, and how to act on its findings. The detailed authoring and evaluation guidance lives with the skill: [authoring guide](skills/developing-skills/references/authoring.md), [evaluation guide](skills/developing-skills/references/evaluation.md), and [checks and installation](skills/developing-skills/references/checks-and-install.md).

## Maintain the repository

`maintaining-skills` is the maintenance doctor for Agent Skills repositories. It scans upstream specification or tooling drift, dependency updates and advisories, CI health, and open issues or pull requests. It runs repository checks only after confirming they do not write, returns a numbered list, and changes nothing until you reply with the IDs you choose.

For Claude Code, user-level:

```bash
npx skills add ai-magpie/agent-skills-template --skill maintaining-skills -a claude-code -g -y
```

For Codex or DSH, user-level:

```bash
npx skills add ai-magpie/agent-skills-template --skill maintaining-skills -a codex -g -y
```

Omit `-g` to install into the current project only. Start a new session and ask:

> Use maintaining-skills to run a maintenance check on this repository.

See [Using maintaining-skills](docs/using-maintaining-skills.md) for how to read the report, choose IDs, and control what happens next.

The skill's [upstream baseline](skills/maintaining-skills/references/upstream-baseline.json) records the specification, guidance, and CLI-documentation commits it was last checked against. The [maintenance playbook](skills/maintaining-skills/references/maintenance-playbook.md) describes the scan and its safety checks, and the [report template](skills/maintaining-skills/assets/MAINTENANCE-REPORT.template.md) shows the decision list it produces.

## Start from this template

On GitHub, choose **Use this template** → **Create a new repository**, or clone it under a new name:

```bash
git clone https://github.com/ai-magpie/agent-skills-template.git my-skills
cd my-skills
npm install
```

For your own template, update the package identity (`name`, `description`, `author`, `homepage`, `bugs`, `repository`, and `keywords`) in `package.json`, then replace `ai-magpie/agent-skills-template` in this README, [docs/install.md](docs/install.md), and the issue and security templates.

The repository also requires Git. `.nvmrc` selects Node 26 for version managers that read it, and CI runs the complete check on Node 24.0.0 and Node 26. The helper scripts and tests are TypeScript files that Node runs directly, with no build step.

## Create a skill

```bash
npm run new:skill -- reviewing-changes
```

This creates only `skills/reviewing-changes/SKILL.md`. Replace the placeholders, then run:

```bash
npm run check
```

The check fails until the description placeholder is replaced. For ordinary skill work, change only `skills/<name>/`; do not add per-skill entries to root files. If a skill needs shared code or configuration, explain that change before editing the repository plumbing.

`npm run check` validates every skill, type-checks the helper scripts and tests, runs the tests, and checks Prettier and Markdown lint. Use `npm run format` before checking if formatting fails. The validator requires a `skills/<name>/SKILL.md` with a matching `name`, a complete description, local links that resolve inside the skill, and no nested `SKILL.md` files.

Passing those checks does not prove the instructions work. Follow the [evaluation guide](skills/developing-skills/references/evaluation.md) to test trigger selection, behavior in a fresh context, and standalone installation.

## Repository layout

```text
skills/
  developing-skills/        # authoring guide and helper scripts
    SKILL.md
    references/             # loaded only when needed
    assets/                 # skill and evaluation-plan templates
    scripts/                # scaffold, validation, and custom install helpers
  maintaining-skills/       # maintenance doctor and upstream baseline
    SKILL.md
    references/
    assets/
docs/                       # installation and usage guides
.github/workflows/check.yml # CI checks Node 24.0.0 and 26
.nvmrc                      # local Node version (26 LTS)
.npmrc                      # enforce package engine constraints
AGENTS.md                   # short instructions for coding agents
CLAUDE.md                   # pointer for Claude Code
package.json                # metadata, scripts, and toolchain constraints
tsconfig.json               # type checking only; no build output
tests/                      # test-runner coverage for helpers
```

The helper scripts live inside `developing-skills`; `maintaining-skills` contains its baseline and report template. Both folders are self-contained. The scripts in `developing-skills` need Node.js 24 or newer. If you copy that skill outside this repository, run `npm install` once inside the copied `developing-skills` directory to install its `yaml` dependency.

The root contains no per-skill registry or host-specific plugin manifests. Add those only when a real distribution requirement calls for them.

## Contributing and security

`main` is protected: changes go through a pull request and must pass the required `check` workflow. Before sending a change, run `npm run check`. See [SECURITY.md](.github/SECURITY.md) for the private vulnerability reporting process.

## License

MIT. See [LICENSE](LICENSE).
