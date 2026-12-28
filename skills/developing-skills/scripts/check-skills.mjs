#!/usr/bin/env node

import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { formatIssues, validateSkillsRoot } from './lib/skills.mjs';

const scriptsDirectory = dirname(fileURLToPath(import.meta.url));
const defaultSkillsRoot = resolve(scriptsDirectory, '..', '..');

function printHelp() {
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
  const skillsRoot = args[0] ? resolve(args[0]) : defaultSkillsRoot;
  const result = validateSkillsRoot(skillsRoot);

  if (result.errors.length > 0) {
    console.error(formatIssues(result.errors));
    console.error(`\nFound ${result.errors.length} skill validation error(s).`);
    process.exitCode = 1;
  } else {
    console.log(`Validated ${result.skills.length} skill(s): ${result.skills.join(', ')}`);
  }
}
