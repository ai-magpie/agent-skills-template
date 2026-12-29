#!/usr/bin/env node

import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  renameSync,
  rmSync,
  statSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { errorMessage, formatIssues, isMainModule, validateSkillsRoot } from './lib/skills.ts';

const scriptsDirectory = dirname(fileURLToPath(import.meta.url));
const defaultSkillsRoot = resolve(scriptsDirectory, '..', '..');

export interface InstallSkillsOptions {
  skillsRoot?: string;
  targetDir?: string;
  names?: string[];
  all?: boolean;
  force?: boolean;
}

interface ParsedOptions {
  targetDir?: string;
  names: string[];
  all: boolean;
  force: boolean;
  help: boolean;
}

function expandHome(value: string): string {
  if (value === '~') return homedir();
  if (value.startsWith('~/') || value.startsWith('~\\')) {
    return join(homedir(), value.slice(2));
  }
  return value;
}

function isInside(parent: string, candidate: string): boolean {
  const path = relative(parent, candidate);
  return path === '' || (path !== '..' && !path.startsWith(`..${sep}`) && !isAbsolute(path));
}

function canonicalTargetRoot(value: string): string {
  let current = resolve(expandHome(value));
  const missingSegments: string[] = [];

  while (!existsSync(current)) {
    const parent = dirname(current);
    if (parent === current) return current;
    missingSegments.unshift(basename(current));
    current = parent;
  }

  return join(realpathSync(current), ...missingSegments);
}

export function installSkills({
  skillsRoot = defaultSkillsRoot,
  targetDir,
  names = [],
  all = false,
  force = false,
}: InstallSkillsOptions = {}): string[] {
  if (!targetDir) throw new Error('target directory is required');
  if (all && names.length > 0) {
    throw new Error('use either --all or --skill, not both');
  }

  const sourceRootInput = resolve(skillsRoot);
  const validation = validateSkillsRoot(sourceRootInput);
  if (validation.errors.length > 0) {
    throw new Error(`source skills failed validation:\n${formatIssues(validation.errors)}`);
  }

  const sourceRoot = realpathSync(sourceRootInput);
  const targetRoot = canonicalTargetRoot(targetDir);
  if (isInside(sourceRoot, targetRoot)) {
    throw new Error('target directory must be outside the source skills directory');
  }

  const available = validation.skills;
  const selected = all ? available : [...new Set(names)];
  if (selected.length === 0) {
    throw new Error('select at least one skill with --skill <name> or use --all');
  }

  const unknown = selected.filter((name) => !available.includes(name));
  if (unknown.length > 0) {
    throw new Error(`unknown skill(s): ${unknown.join(', ')}; available: ${available.join(', ')}`);
  }

  if (existsSync(targetRoot) && !statSync(targetRoot).isDirectory()) {
    throw new Error(`target exists and is not a directory: ${targetRoot}`);
  }

  const conflicts = selected
    .map((name) => join(targetRoot, name))
    .filter((destination) => lstatSync(destination, { throwIfNoEntry: false }) !== undefined);
  if (conflicts.length > 0 && !force) {
    throw new Error(
      `refusing to overwrite existing skill directories: ${conflicts.join(', ')}; use --force to replace them`,
    );
  }

  mkdirSync(targetRoot, { recursive: true });

  const installed: string[] = [];
  const stagingRoot = mkdtempSync(join(targetRoot, '.agent-skills-install-'));
  let preserveStagingRoot = false;

  try {
    for (const name of selected) {
      const source = join(sourceRoot, name);
      const staged = join(stagingRoot, name);
      const destination = join(targetRoot, name);
      const previous = join(stagingRoot, `.previous-${name}`);

      cpSync(source, staged, {
        recursive: true,
        force: false,
        errorOnExist: true,
      });

      const hadExisting = lstatSync(destination, { throwIfNoEntry: false }) !== undefined;
      if (hadExisting && !force) {
        throw new Error(
          `refusing to overwrite existing skill directories: ${destination}; use --force to replace them`,
        );
      }

      if (hadExisting) renameSync(destination, previous);
      try {
        renameSync(staged, destination);
      } catch (error) {
        if (hadExisting) {
          try {
            renameSync(previous, destination);
          } catch (restoreError) {
            preserveStagingRoot = true;
            throw new Error(
              `could not restore the previous ${name} skill after a failed replacement; it is at ${previous}: ${errorMessage(restoreError)}`,
            );
          }
        }
        throw error;
      }
      installed.push(destination);
    }
  } finally {
    if (!preserveStagingRoot) rmSync(stagingRoot, { recursive: true, force: true });
  }

  return installed;
}

function printHelp(): void {
  console.log(`Usage: npm run install:skills -- --to <dir> (--skill <name>... | --all)

Options:
  --to <dir>       Skills root to copy into; each skill lands at <dir>/<name>/
  --skill <name>   Install a named skill; repeat for multiple skills
  --all            Install every skill in this repository
  --force          Replace existing <dir>/<name>/ directories

This is the custom-destination helper. For supported agents, prefer:
  npx skills add <owner>/<repo> --skill <name> -a <agent> -g -y`);
}

function readValue(args: string[], index: number, flag: string): string {
  const value = args[index + 1];
  if (value === undefined) throw new Error(`${flag} requires a value`);
  return value;
}

function parseArgs(args: string[]): ParsedOptions {
  const options: ParsedOptions = {
    names: [],
    all: false,
    force: false,
    help: false,
  };

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === undefined) continue;

    if (arg === '--help' || arg === '-h') {
      options.help = true;
    } else if (arg === '--all') {
      options.all = true;
    } else if (arg === '--force') {
      options.force = true;
    } else if (arg === '--to') {
      options.targetDir = readValue(args, index, '--to');
      index += 1;
    } else if (arg.startsWith('--to=')) {
      options.targetDir = arg.slice('--to='.length);
    } else if (arg === '--skill') {
      options.names.push(readValue(args, index, '--skill'));
      index += 1;
    } else if (arg.startsWith('--skill=')) {
      options.names.push(arg.slice('--skill='.length));
    } else {
      throw new Error(`unknown argument: ${arg}`);
    }
  }

  if (options.help) return options;

  if (options.targetDir === undefined || options.targetDir.startsWith('--')) {
    throw new Error('--to requires a directory');
  }
  if (options.names.some((name) => !name || name.startsWith('--'))) {
    throw new Error('--skill requires a skill name');
  }

  return options;
}

if (isMainModule(import.meta.url)) {
  try {
    const options = parseArgs(process.argv.slice(2));
    if (options.help) {
      printHelp();
    } else if (!options.targetDir) {
      throw new Error('--to requires a directory');
    } else {
      const installed = installSkills({
        targetDir: options.targetDir,
        names: options.names,
        all: options.all,
        force: options.force,
      });
      console.log(`Installed ${installed.length} skill(s):`);
      for (const directory of installed) console.log(`  ${directory}`);
    }
  } catch (error) {
    console.error(`Error: ${errorMessage(error)}`);
    printHelp();
    process.exitCode = 1;
  }
}
