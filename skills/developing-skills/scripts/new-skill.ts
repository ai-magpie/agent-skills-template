#!/usr/bin/env node

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { errorMessage, isMainModule, isSkillName } from './lib/skills.ts';

const scriptsDirectory = dirname(fileURLToPath(import.meta.url));
const defaultSkillsRoot = resolve(scriptsDirectory, '..', '..');
const defaultTemplatePath = resolve(scriptsDirectory, '..', 'assets', 'SKILL.template.md');
const checkScript = resolve(scriptsDirectory, 'check-skills.ts');

export interface CreateSkillOptions {
  skillsRoot?: string;
  templatePath?: string;
}

export interface CreatedSkill {
  directory: string;
  file: string;
}

interface ParsedOptions {
  name?: string;
  skillsRoot?: string;
}

function titleFromName(name: string): string {
  return name
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function createSkill(
  name: string,
  { skillsRoot = defaultSkillsRoot, templatePath = defaultTemplatePath }: CreateSkillOptions = {},
): CreatedSkill {
  if (!isSkillName(name)) {
    throw new Error('skill name must be 1-64 lowercase letters, digits, or single hyphens');
  }

  const destination = join(skillsRoot, name);
  if (existsSync(destination)) {
    throw new Error(
      `a skill directory already exists at ${destination}; choose another name or edit the existing skill`,
    );
  }

  const template = readFileSync(templatePath, 'utf8');
  const templateName = 'name: your-skill-name';
  const templateTitle = '# Your Skill Name';
  if (!template.includes(templateName) || !template.includes(templateTitle)) {
    throw new Error(`skill template is missing its expected markers: ${templatePath}`);
  }

  const content = template
    .replace(templateName, `name: ${name}`)
    .replace(templateTitle, `# ${titleFromName(name)}`);

  mkdirSync(destination, { recursive: true });
  const skillFile = join(destination, 'SKILL.md');
  writeFileSync(skillFile, content);

  return { directory: destination, file: skillFile };
}

function printHelp(): void {
  console.log(`Usage:
  npm run new:skill -- <name>
  node <this skill directory>/scripts/new-skill.ts [--root <skills-root>] <name>

Creates <skills-root>/<name>/SKILL.md from this skill's assets/SKILL.template.md.
The root defaults to the parent of this skill's directory. Use --root to create a
skill in another project's skills directory instead. The name must be lowercase
kebab-case, and the target directory must not already exist.`);
}

function takeValue(args: string[], index: number, flag: string): string {
  const value = args[index + 1];
  if (value === undefined || value.startsWith('--')) throw new Error(`${flag} requires a value`);
  return value;
}

function parseArgs(args: string[]): ParsedOptions {
  const options: ParsedOptions = {};

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === undefined) continue;

    if (arg === '--root') {
      options.skillsRoot = takeValue(args, index, '--root');
      index += 1;
    } else if (arg.startsWith('--root=')) {
      options.skillsRoot = arg.slice('--root='.length);
      if (!options.skillsRoot) throw new Error('--root requires a value');
    } else if (arg.startsWith('-')) {
      throw new Error(`unknown option: ${arg}`);
    } else if (options.name !== undefined) {
      throw new Error('Expected exactly one skill name.');
    } else {
      options.name = arg;
    }
  }

  return options;
}

function quoted(value: string): string {
  return /^[A-Za-z0-9_./:@+-]+$/.test(value) ? value : JSON.stringify(value);
}

function displayPath(value: string): string {
  const pathFromCwd = relative(process.cwd(), value);
  return pathFromCwd && !pathFromCwd.startsWith('..') ? pathFromCwd : value;
}

if (isMainModule(import.meta.url)) {
  const args = process.argv.slice(2);

  if (args.includes('--help') || args.includes('-h')) {
    printHelp();
  } else {
    try {
      const options = parseArgs(args);
      if (options.name === undefined) throw new Error('Expected exactly one skill name.');

      const createOptions = options.skillsRoot ? { skillsRoot: options.skillsRoot } : {};
      const { directory, file } = createSkill(options.name, createOptions);
      const root = resolve(directory, '..');

      console.log(`Created ${displayPath(file)}`);
      console.log(`Edit ${displayPath(directory)}/`);
      console.log('Then validate with `npm run check` in the template repository, or with:');
      console.log(`  node ${quoted(checkScript)} ${quoted(root)}`);
    } catch (error) {
      console.error(`Error: ${errorMessage(error)}`);
      console.error('Run with --help to see usage.');
      process.exitCode = 1;
    }
  }
}
