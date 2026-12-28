# Agent Skills Template

A small, skill-first template for publishing portable [Agent Skills](https://agentskills.io). You add files under `skills/`; shared validation, formatting, and installation plumbing is set up once at the repository root.

## What you get

- A minimal `skills/<name>/SKILL.md` layout that follows the Agent Skills format.
- A bundled [`developing-skills`](skills/developing-skills/SKILL.md) skill: a design, write, evaluate, and refine workflow for turning a repeated task into a discoverable, portable, high-quality skill.
- Local checks for frontmatter, naming, self-contained links, formatting, Markdown structure, helper scripts, and TypeScript types.
- A scaffold command to start a new skill, and installation paths for users.
- No per-skill manifest, README, plugin list, or hand-maintained registry.

## Requirements

- Git
- Node.js 24 or newer and npm 11 or newer
- Network access only for the initial `npm install` and optional `npx skills` installs

## Node toolchain

- `.nvmrc` selects Node 26, the current LTS line, for local work.
- `package.json` declares `node >=24.0.0` and `npm >=11.0.0` in `engines`, repeats those constraints in `devEngines` for npm, and records the npm version in `packageManager`.
- `.npmrc` sets `engine-strict=true`, so npm refuses an incompatible runtime instead of only warning.
- Helper scripts and tests are TypeScript. Node 24+ strips the types and runs `.ts` files directly; there is no build step. `npm run typecheck` runs the compiler without emitting files, and `erasableSyntaxOnly` keeps the source compatible with Node's runtime type stripping.
- CI runs the full check at the declared Node 24.0.0 minimum and on Node 26. The required `check` status aggregates both runs.

## Start from this template

Create a repository from this one, or clone it under a new name:

```bash
git clone https://github.com/ai-magpie/agent-skills-template.git my-skills
cd my-skills
npm install
```

If you use it as your own template, update the repository name and the `homepage`, `bugs`, and `repository` fields in `package.json`, then replace the installation examples below with your repository path. On GitHub, you can also mark the repository as a template for the **Use this template** button.

## Create a skill

```bash
npm run new:skill -- reviewing-changes
```

That creates only `skills/reviewing-changes/SKILL.md`. Replace the description and the TODO body, then run:

```bash
npm run check
```

You can also read [`skills/developing-skills/SKILL.md`](skills/developing-skills/SKILL.md) and let an agent follow it. It covers how to frame the need, write a discoverable description, choose the right freedom, design realistic trigger and behavior tests, and iterate from evidence.

For ordinary skill work, do not edit root files. If a skill needs a new dependency, shared script, or configuration, stop and treat that as an explicit repository infrastructure change. The root files are listed [below](#repository-layout).

## Validate

```bash
npm run check
```

This validates every direct child of `skills/`, type-checks the TypeScript helpers and tests, runs the helper tests, checks Prettier formatting, and lints Markdown. Use `npm run format` before checking if Prettier reports style issues.

The skill validator requires:

- `skills/<name>/SKILL.md`, with a frontmatter `name` that equals `<name>`.
- A non-empty description of at most 1024 characters that states what the skill does and when to use it, with the template's TODO marker replaced.
- Relative links that stay inside the skill directory and resolve to existing files.
- No nested `SKILL.md` files inside a skill.

Behavior still needs a fresh-session check. Try two prompts that should trigger the skill, one that should not, and one real task. Passing the static checks does not prove the instructions work. For the full method, see the skill's [evaluation guide](skills/developing-skills/references/evaluation.md).

## Install a skill for users

The root `skills/*/SKILL.md` layout is directly discoverable by the [`skills` CLI](https://github.com/vercel-labs/skills/blob/main/docs/commands.md). A user can preview or install a skill without cloning this repository or adding `.claude`, `.codex`, or plugin files here:

```bash
npx skills add ai-magpie/agent-skills-template --list
npx skills add ai-magpie/agent-skills-template --skill <name> -a claude-code -g -y
npx skills add ai-magpie/agent-skills-template --skill <name> -a codex -g -y
```

Omit `-g` for a project-level installation. These examples use the `claude-code` and `codex` target paths; see the CLI's [supported-agent table](https://github.com/vercel-labs/skills/blob/main/docs/agents.md) for others. Use `--copy` when the user needs an independent copy instead of the default linking mode. Use `--skill '*'` to select every skill.

DSH reads `.agents/skills` and `~/.agents/skills`, which are the paths used by the `codex` target. To install into a different directory, such as `~/.dsh/skills`, use the helper below.

### Custom destination

If the target agent's directory is unknown to the CLI, or the user explicitly wants another directory, use the bundled copy helper:

```bash
npm run install:skills -- --to "$HOME/.agents/skills" --skill <name>
npm run install:skills -- --to "$HOME/.agents/skills" --all
```

`--to` is the skills root: a skill lands at `<target>/<name>/`. The helper validates the source first, refuses to write inside this repository's `skills/`, and refuses to overwrite existing directories unless `--force` is passed. It copies files only and does not maintain a lockfile or future updates; prefer the `skills` CLI for supported agents.

Tool-specific copies created during local testing are already ignored by Git. Do not commit them.

## Repository layout

```text
skills/
  developing-skills/        # how to work on skills in this repository
    SKILL.md
    references/             # loaded only when needed
    assets/SKILL.template.md
    scripts/                # scaffold, validation, copy-install helpers
.github/workflows/check.yml # CI checks Node 24 and 26
.nvmrc                      # local Node version (26 LTS)
.npmrc                      # enforce package.json engine constraints
AGENTS.md                   # short instructions for coding agents
CLAUDE.md                   # pointer for Claude Code
package.json                # metadata, scripts, and toolchain constraints
tsconfig.json               # type checking only; no build output
tests/                      # Node test-runner coverage for helpers
```

The helper scripts and the template ship inside `developing-skills` so that the skill stays useful when its directory is copied. Its `scripts/` need Node.js 24+; if you copy the skill outside this repository, run `npm install` inside the copied `developing-skills` directory once to install its `yaml` dependency.

The root does not contain skill content, a per-skill registry, or host-specific plugin manifests. Add those only when a real distribution requirement calls for them.

## Contributing and security

`main` is protected: changes go through a pull request and must pass the required `check` workflow. Before sending a change, run `npm run check`. See [SECURITY.md](.github/SECURITY.md) for the private vulnerability reporting process.

## License

MIT. See [LICENSE](LICENSE).
