#!/usr/bin/env node

import { cpSync, existsSync, mkdirSync, rmSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { formatIssues, validateSkillsRoot } from './lib/skills.mjs';

const scriptsDirectory = dirname(fileURLToPath(import.meta.url));
const defaultSkillsRoot = resolve(scriptsDirectory, '..', '..');

function expandHome(value) {
  if (value === '~') return homedir();
  if (value.startsWith('~/') || value.startsWith('~\\')) {
    return join(homedir(), value.slice(2));
  }
  return value;
}

function isInside(parent, candidate) {
  const path = relative(parent, candidate);
  return path === '' || (path !== '..' && !path.startsWith(`..${sep}`) && !isAbsolute(path));
}

export function installSkills({
  skillsRoot = defaultSkillsRoot,
  targetDir,
  names = [],
  all = false,
  force = false,
} = {}) {
  if (!targetDir) throw new Error('target directory is required');
  if (all && names.length > 0) {
    throw new Error('use either --all or --skill, not both');
  }

  const sourceRoot = resolve(skillsRoot);
  const targetRoot = resolve(expandHome(targetDir));
  const validation = validateSkillsRoot(sourceRoot);
  if (validation.errors.length > 0) {
    throw new Error(`source skills failed validation:\n${formatIssues(validation.errors)}`);
  }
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
    .filter((destination) => existsSync(destination));
  if (conflicts.length > 0 && !force) {
    throw new Error(
      `refusing to overwrite existing skill directories: ${conflicts.join(', ')}; use --force to replace them`,
    );
  }

  mkdirSync(targetRoot, { recursive: true });

  const installed = [];
  for (const name of selected) {
    const source = join(sourceRoot, name);
    const destination = join(targetRoot, name);
    if (existsSync(destination)) rmSync(destination, { recursive: true, force: true });
    cpSync(source, destination, {
      recursive: true,
      force: false,
      errorOnExist: true,
    });
    installed.push(destination);
  }

  return installed;
}

function printHelp() {
  console.log(`Usage: npm run install:skills -- --to <dir> (--skill <name>... | --all)

Options:
  --to <dir>       Skills root to copy into; each skill lands at <dir>/<name>/
  --skill <name>   Install a named skill; repeat for multiple skills
  --all            Install every skill in this repository
  --force          Replace existing <dir>/<name>/ directories

This is the custom-destination helper. For supported agents, prefer:
  npx skills add <owner>/<repo> --skill <name> -a <agent> -g -y`);
}

function parseArgs(args) {
  const options = {
    targetDir: undefined,
    names: [],
    all: false,
    force: false,
    help: false,
  };

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === '--help' || arg === '-h') {
      options.help = true;
    } else if (arg === '--all') {
      options.all = true;
    } else if (arg === '--force') {
      options.force = true;
    } else if (arg === '--to') {
      options.targetDir = args[index + 1];
      index += 1;
    } else if (arg.startsWith('--to=')) {
      options.targetDir = arg.slice('--to='.length);
    } else if (arg === '--skill') {
      options.names.push(args[index + 1]);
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

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const options = parseArgs(process.argv.slice(2));
    if (options.help) {
      printHelp();
    } else {
      const installed = installSkills(options);
      console.log(`Installed ${installed.length} skill(s):`);
      for (const directory of installed) console.log(`  ${directory}`);
    }
  } catch (error) {
    console.error(`Error: ${error.message}`);
    printHelp();
    process.exitCode = 1;
  }
}
