import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import test, { type TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  isSkillName,
  validateSkillDirectory,
  validateSkillsRoot,
} from '../skills/developing-skills/scripts/lib/skills.ts';
import { createSkill } from '../skills/developing-skills/scripts/new-skill.ts';
import { installSkills } from '../skills/developing-skills/scripts/install-skills.ts';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const actualSkillsRoot = join(repoRoot, 'skills');
const actualTemplatePath = join(
  actualSkillsRoot,
  'developing-skills',
  'assets',
  'SKILL.template.md',
);

function tempDir(t: TestContext): string {
  const directory = mkdtempSync(join(tmpdir(), 'agent-skills-test-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  return directory;
}

function addSkill(
  root: string,
  name: string,
  options: { description?: string; body?: string } = {},
): string {
  const description =
    options.description ?? 'Handles a focused task. Use when the user asks for that task.';
  const body = options.body ?? '# Focused task\n\nDo the task and report the result.';
  const directory = join(root, name);
  mkdirSync(directory, { recursive: true });
  writeFileSync(
    join(directory, 'SKILL.md'),
    `---\nname: ${name}\ndescription: ${JSON.stringify(description)}\n---\n\n${body}\n`,
  );
  return directory;
}

test('isSkillName accepts kebab-case and rejects invalid directory names', () => {
  for (const name of ['a', 'reviewing-changes', 'skill-2']) {
    assert.equal(isSkillName(name), true, name);
  }
  for (const name of ['', 'Reviewing', '-leading', 'trailing-', 'two--hyphens', 'with space']) {
    assert.equal(isSkillName(name), false, name);
  }
});

test('a well-formed skill validates', (t) => {
  const root = tempDir(t);
  const directory = addSkill(root, 'focused-task');
  mkdirSync(join(directory, 'references'));
  writeFileSync(join(directory, 'references', 'details.md'), '# Details\n');
  writeFileSync(
    join(directory, 'SKILL.md'),
    `---\nname: focused-task\ndescription: Handles a focused task. Use when asked to do it.\n---\n\n# Focused task\n\nRead [details](references/details.md) when needed.\n\n\`\`\`md\n[not a link](missing.md)\n\`\`\`\n`,
  );

  const result = validateSkillDirectory(directory);
  assert.deepEqual(result.errors, []);
});

test('validation rejects name mismatches, long descriptions, and TODO placeholders', (t) => {
  const root = tempDir(t);
  const directory = addSkill(root, 'actual-name', {
    description: 'TODO: Describe what this skill does and when an agent should use it.',
  });
  writeFileSync(
    join(directory, 'SKILL.md'),
    `---\nname: other-name\ndescription: ${JSON.stringify('x'.repeat(1025))}\n---\n\n# Task\n\nDo it.\n`,
  );
  const missingDescription = validateSkillDirectory(directory).errors;
  assert.ok(missingDescription.some((error) => error.message.includes('must match')));
  assert.ok(missingDescription.some((error) => error.message.includes('at most 1024')));

  const todoDirectory = addSkill(root, 'todo-skill', {
    description: 'TODO: Describe what this skill does and when an agent should use it.',
  });
  assert.ok(
    validateSkillDirectory(todoDirectory).errors.some((error) =>
      error.message.includes('placeholder'),
    ),
  );
});

test('a description may mention TODO when TODO is the subject of the skill', (t) => {
  const root = tempDir(t);
  const directory = addSkill(root, 'finding-todos', {
    description: 'Finds TODO markers in a passage. Use when asked to locate TODO items.',
  });
  assert.deepEqual(validateSkillDirectory(directory).errors, []);
});

test('local links must exist and stay inside the skill directory', (t) => {
  const root = tempDir(t);
  const directory = addSkill(root, 'linked-skill', {
    body: '# Linked skill\n\nRead [missing](references/missing.md) and [outside](../outside.md).',
  });

  const errors = validateSkillDirectory(directory).errors;
  assert.ok(errors.some((error) => error.message.includes('does not exist')));
  assert.ok(errors.some((error) => error.message.includes('outside the skill directory')));
});

test('links that resolve outside through a symlink are rejected', (t) => {
  const root = tempDir(t);
  const directory = addSkill(root, 'symlink-linked');
  mkdirSync(join(directory, 'references'));
  const outside = join(root, 'outside.md');
  writeFileSync(outside, 'outside the skill\n');
  symlinkSync(outside, join(directory, 'references', 'outside.md'));
  writeFileSync(
    join(directory, 'SKILL.md'),
    '---\nname: symlink-linked\ndescription: A test skill with a symlinked reference. Use when asked to test a link.\n---\n\nRead [outside](references/outside.md).\n',
  );

  const errors = validateSkillDirectory(directory).errors;
  assert.ok(errors.some((error) => error.message.includes('through a symlink')));
});

test('YAML alias exhaustion is reported as a validation issue', (t) => {
  const root = tempDir(t);
  const directory = addSkill(root, 'alias-skill');
  const aliases = Array.from({ length: 120 }, () => '*a').join(', ');
  writeFileSync(
    join(directory, 'SKILL.md'),
    `---\nname: alias-skill\ndescription: A test skill for YAML parsing. Use when asked to test YAML.\nmetadata:\n  a: &a value\n  many: [${aliases}]\n---\n\nDo the task.\n`,
  );

  const result = validateSkillDirectory(directory);
  assert.ok(result.errors.some((error) => error.message.includes('invalid YAML frontmatter')));
});

test('the repository has a valid skills root and no nested skill files', () => {
  const result = validateSkillsRoot(actualSkillsRoot);
  assert.deepEqual(result.errors, []);
  assert.ok(result.skills.includes('developing-skills'));
  assert.equal(result.skills.length >= 1, true);
});

test('validateSkillsRoot rejects stray files and nested skills', (t) => {
  const root = tempDir(t);
  addSkill(root, 'outer-skill');
  writeFileSync(join(root, 'notes.md'), 'stray file\n');
  const outer = join(root, 'outer-skill');
  writeFileSync(join(outer, 'child.txt'), 'nested');
  mkdirSync(join(outer, 'nested'));
  writeFileSync(join(outer, 'nested', 'SKILL.md'), 'nested');

  const errors = validateSkillsRoot(root).errors;
  assert.ok(errors.some((error) => error.message.includes('unexpected file')));
  assert.ok(errors.some((error) => error.message.includes('nested SKILL.md')));
});

test('createSkill creates only the new skill directory from the template', (t) => {
  const root = tempDir(t);
  const skillsRoot = join(root, 'skills');
  mkdirSync(skillsRoot);

  const created = createSkill('my-new-skill', {
    skillsRoot,
    templatePath: actualTemplatePath,
  });

  assert.equal(created.file, join(skillsRoot, 'my-new-skill', 'SKILL.md'));
  assert.ok(existsSync(created.file));
  assert.match(readFileSync(created.file, 'utf8'), /\nname: my-new-skill\n/);
  assert.match(readFileSync(created.file, 'utf8'), /^# My New Skill$/m);
  assert.ok(
    validateSkillDirectory(created.directory).errors.some((error) =>
      error.message.includes('placeholder'),
    ),
  );
  assert.throws(
    () =>
      createSkill('my-new-skill', {
        skillsRoot,
        templatePath: actualTemplatePath,
      }),
    /already exists/,
  );
});

test('new-skill CLI accepts an explicit project skills root', (t) => {
  const root = join(tempDir(t), 'project-skills');
  const script = join(repoRoot, 'skills/developing-skills/scripts/new-skill.ts');
  const result = spawnSync(process.execPath, [script, '--root', root, 'cli-skill'], {
    encoding: 'utf8',
  });

  assert.equal(result.status, 0, result.stderr);
  assert.ok(existsSync(join(root, 'cli-skill', 'SKILL.md')));
  assert.match(result.stdout, /check-skills\.ts/);
});

test('new-skill CLI still runs when invoked through a symlinked path', (t) => {
  const script = join(repoRoot, 'skills/developing-skills/scripts/new-skill.ts');
  const link = join(tempDir(t), 'new-skill-link.ts');
  symlinkSync(script, link);

  const result = spawnSync(process.execPath, [link, '--help'], { encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Usage:/);
});

test('installSkills copies one skill to a custom target and protects existing copies', (t) => {
  const target = join(tempDir(t), 'installed-skills');
  const installed = installSkills({
    targetDir: target,
    names: ['developing-skills'],
  });

  assert.equal(installed.length, 1);
  assert.ok(existsSync(join(target, 'developing-skills', 'SKILL.md')));
  assert.ok(existsSync(join(target, 'developing-skills', 'references', 'authoring.md')));
  assert.ok(existsSync(join(target, 'developing-skills', 'scripts', 'check-skills.ts')));
  assert.equal(existsSync(join(target, 'developing-skills', 'README.md')), false);

  assert.throws(
    () => installSkills({ targetDir: target, names: ['developing-skills'] }),
    /refusing to overwrite/,
  );

  writeFileSync(join(target, 'developing-skills', 'stale.txt'), 'stale');
  installSkills({ targetDir: target, names: ['developing-skills'], force: true });
  assert.equal(existsSync(join(target, 'developing-skills', 'stale.txt')), false);
  assert.throws(
    () => installSkills({ targetDir: actualSkillsRoot, names: ['developing-skills'] }),
    /outside the source skills directory/,
  );
});

test('installSkills refuses a target that resolves into the source tree', (t) => {
  const base = tempDir(t);
  const source = join(base, 'skills');
  addSkill(source, 'source-skill');
  const linkedSource = join(base, 'linked-source');
  symlinkSync(source, linkedSource);

  assert.throws(
    () =>
      installSkills({
        skillsRoot: source,
        targetDir: linkedSource,
        names: ['source-skill'],
        force: true,
      }),
    /outside the source skills directory/,
  );
  assert.throws(
    () =>
      installSkills({
        skillsRoot: source,
        targetDir: join(linkedSource, 'nested-target'),
        names: ['source-skill'],
        force: true,
      }),
    /outside the source skills directory/,
  );
  assert.ok(existsSync(join(source, 'source-skill', 'SKILL.md')));
});

test('installSkills requires a target when called without options', () => {
  assert.throws(() => installSkills(), /target directory is required/);
});
