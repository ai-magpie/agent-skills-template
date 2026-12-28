#!/usr/bin/env node

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isSkillName } from './lib/skills.mjs';

const scriptsDirectory = dirname(fileURLToPath(import.meta.url));
const defaultSkillsRoot = resolve(scriptsDirectory, '..', '..');
const defaultTemplatePath = resolve(scriptsDirectory, '..', 'assets', 'SKILL.template.md');

function titleFromName(name) {
  return name
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function createSkill(
  name,
  { skillsRoot = defaultSkillsRoot, templatePath = defaultTemplatePath } = {},
) {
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

function printHelp() {
  console.log(`Usage: npm run new:skill -- <name>

Creates skills/<name>/SKILL.md from this skill's assets/SKILL.template.md.
The name must be lowercase kebab-case and the directory must not already exist.`);
}

function isMain() {
  return process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
}

if (isMain()) {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) {
    printHelp();
  } else if (args.length !== 1) {
    console.error('Expected exactly one skill name.\n');
    printHelp();
    process.exitCode = 1;
  } else {
    try {
      const { directory, file } = createSkill(args[0]);
      console.log(`Created ${relative(process.cwd(), file)}`);
      console.log(`Edit ${relative(process.cwd(), directory)}/ then run: npm run check`);
    } catch (error) {
      console.error(`Error: ${error.message}`);
      process.exitCode = 1;
    }
  }
}
