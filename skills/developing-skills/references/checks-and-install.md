# Checks and installation

Read this when you need to verify a skill or explain how a user installs it.

## Local checks

From this template repository root, after one-time `npm install`:

```bash
npm run check
```

This runs the skill validator, the helper test suite, Prettier's check, and Markdown lint. To fix formatting, run `npm run format` and check again. Do not weaken checks to silence a content error.

`npm run check:skills` checks every direct child directory under `skills/`: frontmatter, directory/name agreement, local links, and accidental nested `SKILL.md` files. The validator requires a real skill in `skills/`; it is not an empty-template check.

If this skill is installed outside the template repository, use its bundled validator instead. It treats the parent of this skill's directory as the skills root:

```bash
node <this skill directory>/scripts/check-skills.ts
```

The copied skill needs its `yaml` dependency before the validator can run: run `npm install` inside the copied `developing-skills` directory once.

## Prove that a skill is portable

Use the repository's installation helper to copy one skill into a temporary skills root:

```bash
npm run install:skills -- --to /tmp/skills-smoke --skill <name>
```

The target is the directory that directly contains skill folders, not a project root. The helper validates the source first, refuses to write inside the source directory, and refuses to replace an existing skill without `--force`. Use `--all` to copy every skill. It copies the selected directory only, so verify the copied skill still has every file it references.

This helper does not manage a lockfile or later updates. For a supported agent, prefer the official installer below. If the skill is installed outside the template repository, call the copy in its directory directly: `node <this skill directory>/scripts/install-skills.ts --to <dir> --skill <name>`.

The copied skill needs Node.js 24 or newer. Node runs the TypeScript helpers directly, without a build step.

## Install for users

The repository's root `skills/*/SKILL.md` layout is discovered by [the `skills` CLI](https://github.com/vercel-labs/skills/blob/main/docs/commands.md). Users do not need a `.claude`, `.codex`, or plugin directory in this source repository:

```bash
npx skills add <owner>/<repo> --list
npx skills add <owner>/<repo> --skill <name> -a claude-code -g -y
npx skills add <owner>/<repo> --skill <name> -a codex -g -y
```

Without `-g` the CLI installs into the current project. With `-g` it installs under the selected agent's user-level skills directory. Use `--copy` when independent copies are required instead of the default linking mode. Supported target names and paths are in [the CLI's agent table](https://github.com/vercel-labs/skills/blob/main/docs/agents.md).

DSH reads `.agents/skills` and `~/.agents/skills`; those are also the paths used by the `codex` target. For a different directory such as `~/.dsh/skills`, use the `install:skills` helper with `--to`.

No `.claude-plugin`, `.codex-plugin`, `.claude/skills`, or `.agents/skills` directory is needed for this installation path. Add a native plugin manifest only as a separate, intentional distribution change.
