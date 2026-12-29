# Checks and installation

Read this when you need to verify a skill or explain how a user installs it.

## Local checks

From this template repository root, after one-time `npm install`:

```bash
npm run check
```

This runs the skill validator, TypeScript type checking, the helper test suite, Prettier's formatting check, and Markdown lint. To fix formatting, run `npm run format` and check again. Do not weaken checks to silence a content error.

`npm run check:skills` checks every direct child directory under `skills/`: frontmatter, directory/name agreement, local links, and accidental nested `SKILL.md` files. The validator expects at least one skill under `skills/`.

If this skill is installed outside the template repository, use its bundled validator with the skills source root that contains the skill(s) you want to check:

```bash
node <this skill directory>/scripts/check-skills.ts <skills-root>
```

Use a dedicated source root that contains only skill directories. The validator rejects loose files at that root and does not follow symlinked skill directories, so do not point it at a general user-level skills directory or a link-mode installation. If the installed copy sits alone, you can omit the argument; it defaults to the parent of this skill's directory. In a standalone copy, run `npm install` once inside the copied `developing-skills` directory so the validator can load its `yaml` dependency.

## Prove that a skill is portable

Use the repository's installation helper to copy one skill into a temporary skills root:

```bash
npm run install:skills -- --to /tmp/skills-smoke --skill <name>
```

The target is the directory that directly contains skill folders, not a project root. The helper validates the source first, refuses to write inside the source directory, and refuses to replace an existing skill without `--force`. Use `--all` to copy every skill. It copies the selected directory only, so verify the copied skill still has every file it references.

This helper does not manage a lockfile or later updates. For a supported agent, prefer the official installer below. For a standalone copy, run its bundled installer from that copy: `node <this skill directory>/scripts/install-skills.ts --to <dir> --skill <name>`.

The copied skill needs Node.js 24 or newer. Node runs the TypeScript helpers directly, without a build step.

## Install for users

The repository's root `skills/*/SKILL.md` layout is discovered by [the `skills` CLI](https://github.com/vercel-labs/skills/blob/main/docs/commands.md). Users do not need a `.claude`, `.codex`, or plugin directory in this source repository:

```bash
npx skills add <owner>/<repo> --list
npx skills add <owner>/<repo> --skill <name> -a claude-code -g -y
npx skills add <owner>/<repo> --skill <name> -a codex -g -y
```

Without `-g` the CLI installs into the current project. With `-g` it installs under the selected agent's user-level skills directory. Use `--copy` when independent copies are required instead of the default linking mode. Supported target names and paths are in [the CLI's agent table](https://github.com/vercel-labs/skills/blob/main/docs/agents.md).

DSH reads `.agents/skills`, `~/.agents/skills`, `.dsh/skills`, and `~/.dsh/skills`. The first two are also the paths used by the `codex` target. For a `.dsh` root, use the `install:skills` helper with `--to`.

This install path does not require `.claude-plugin/`, `.codex-plugin/`, `.claude/skills/`, or `.agents/skills/` to be committed in this source repository. Add a native plugin manifest only as a separate, intentional distribution change.
