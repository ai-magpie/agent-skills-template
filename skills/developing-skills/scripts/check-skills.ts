#!/usr/bin/env node

import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { formatIssues, validateSkillsRoot } from './lib/skills.ts';

const scriptsDirectory = dirname(fileURLToPath(import.meta.url));
const defaultSkillsRoot = resolve(scriptsDirectory, '..', '..');

function printHelp(): void {
  console.log(`Usage: npm run check:skills -- [skills-directory]

Validates every direct child of skills/ against the local Agent Skills rules.
Without an argument, validates the skills/ directory belonging to this skill.`);
}

const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  printHelp();
} else if (args.length > 1) {
  console.error('Expected at most one skills directory.\n');
  printHelp();
  process.exitCode = 1;
} else {
  const requestedRoot = args[0];
  const skillsRoot = requestedRoot ? resolve(requestedRoot) : defaultSkillsRoot;
  const result = validateSkillsRoot(skillsRoot);

  if (result.errors.length > 0) {
    console.error(formatIssues(result.errors));
    console.error(`\nFound ${result.errors.length} skill validation error(s).`);
    process.exitCode = 1;
  } else {
    console.log(`Validated ${result.skills.length} skill(s): ${result.skills.join(', ')}`);
  }
}
