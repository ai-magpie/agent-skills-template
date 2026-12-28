#!/usr/bin/env node

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { errorMessage, isSkillName } from './lib/skills.ts';

const scriptsDirectory = dirname(fileURLToPath(import.meta.url));
const defaultSkillsRoot = resolve(scriptsDirectory, '..', '..');
const defaultTemplatePath = resolve(scriptsDirectory, '..', 'assets', 'SKILL.template.md');

export interface CreateSkillOptions {
  skillsRoot?: string;
  templatePath?: string;
}

export interface CreatedSkill {
  directory: string;
  file: string;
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
      `skills/${name} already exists; choose another name or edit the existing skill`,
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

  mkdirSync(destination);
  const skillFile = join(destination, 'SKILL.md');
  writeFileSync(skillFile, content);

  return { directory: destination, file: skillFile };
}

function printHelp(): void {
  console.log(`Usage: npm run new:skill -- <name>

Creates skills/<name>/SKILL.md from this skill's assets/SKILL.template.md.
The name must be lowercase kebab-case and the directory must not already exist.`);
}

function isMain(): boolean {
  const entry = process.argv[1];
  return entry !== undefined && import.meta.url === pathToFileURL(resolve(entry)).href;
}

if (isMain()) {
  const args = process.argv.slice(2);
  const [name] = args;

  if (args.includes('--help') || args.includes('-h')) {
    printHelp();
  } else if (name === undefined || args.length > 1) {
    console.error('Expected exactly one skill name.\n');
    printHelp();
    process.exitCode = 1;
  } else {
    try {
      const { directory, file } = createSkill(name);
      console.log(`Created ${relative(process.cwd(), file)}`);
      console.log(`Edit ${relative(process.cwd(), directory)}/ then run: npm run check`);
    } catch (error) {
      console.error(`Error: ${errorMessage(error)}`);
      process.exitCode = 1;
    }
  }
}
