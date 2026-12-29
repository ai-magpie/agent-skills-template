import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseDocument } from 'yaml';

export const SKILL_NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const FRONTMATTER_PATTERN = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;
const TEMPLATE_DESCRIPTION = 'TODO: Describe what this skill does and when an agent should use it.';

export interface ValidationIssue {
  file: string;
  message: string;
}

export type SkillFrontmatter = Record<string, unknown>;

export interface ParsedSkill {
  data: SkillFrontmatter | null;
  body: string | null;
  errors: ValidationIssue[];
}

export interface SkillValidationResult {
  data: SkillFrontmatter | null;
  errors: ValidationIssue[];
}

export interface SkillsRootValidationResult {
  skills: string[];
  errors: ValidationIssue[];
}

function issue(file: string, message: string): ValidationIssue {
  return { file, message };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function characterCount(value: string): number {
  return [...value].length;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function isMainModule(moduleUrl: string): boolean {
  const entry = process.argv[1];
  if (entry === undefined) return false;

  try {
    return realpathSync(entry) === realpathSync(fileURLToPath(moduleUrl));
  } catch {
    return false;
  }
}

export function isSkillName(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 64 && SKILL_NAME_PATTERN.test(value);
}

export function parseSkillFrontmatter(source: string, file = 'SKILL.md'): ParsedSkill {
  const match = source.match(FRONTMATTER_PATTERN);
  if (!match) {
    return {
      data: null,
      body: null,
      errors: [
        issue(file, 'missing YAML frontmatter; the file must start with a --- delimited block'),
      ],
    };
  }

  let document;
  try {
    document = parseDocument(match[1] ?? '', { strict: true, uniqueKeys: true });
  } catch (error) {
    return {
      data: null,
      body: null,
      errors: [issue(file, `cannot parse YAML frontmatter: ${errorMessage(error)}`)],
    };
  }

  if (document.errors.length > 0) {
    const firstError = document.errors[0];
    return {
      data: null,
      body: null,
      errors: [
        issue(
          file,
          `invalid YAML frontmatter: ${firstError ? firstError.message.split('\n')[0] : 'unknown error'}`,
        ),
      ],
    };
  }

  let data: unknown;
  try {
    data = document.toJS();
  } catch (error) {
    return {
      data: null,
      body: null,
      errors: [issue(file, `invalid YAML frontmatter: ${errorMessage(error)}`)],
    };
  }

  if (!isPlainObject(data)) {
    return {
      data: null,
      body: null,
      errors: [issue(file, 'YAML frontmatter must be a mapping')],
    };
  }

  return {
    data,
    body: source.slice(match[0].length),
    errors: [],
  };
}

function walkFiles(root: string): string[] {
  const files: string[] = [];

  for (const entry of readdirSync(root, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;

    const path = join(root, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkFiles(path));
    } else if (entry.isFile()) {
      files.push(path);
    }
  }

  return files;
}

function markdownWithoutCode(markdown: string): string {
  return markdown
    .replace(/^[ \t]*(`{3,}|~{3,})[^\n]*\n[\s\S]*?^[ \t]*\1[ \t]*$/gm, '')
    .replace(/`[^`\n]*`/g, '');
}

function validateMarkdownLinks(
  file: string,
  markdown: string,
  skillRoot: string,
): ValidationIssue[] {
  const errors: ValidationIssue[] = [];
  const content = markdownWithoutCode(markdown);
  const linkPattern = /!?\[[^\]\n]*\]\(([^)\n]+)\)/g;
  const realSkillRoot = realpathSync(skillRoot);

  for (const match of content.matchAll(linkPattern)) {
    const rawTarget = match[1];
    if (rawTarget === undefined) continue;

    let target = rawTarget.trim();

    if (target.startsWith('<')) {
      const end = target.indexOf('>');
      if (end !== -1) target = target.slice(1, end);
    } else {
      target = target.split(/\s+/)[0] ?? '';
    }

    if (
      !target ||
      target.startsWith('#') ||
      target.startsWith('//') ||
      /^[a-z][a-z0-9+.-]*:/i.test(target)
    ) {
      continue;
    }

    let pathPart = target.split('#')[0]?.split('?')[0] ?? '';
    if (!pathPart) continue;

    try {
      pathPart = decodeURIComponent(pathPart);
    } catch {
      errors.push(issue(file, `invalid percent-encoding in link: ${target}`));
      continue;
    }

    if (isAbsolute(pathPart) || /^[a-z]:[\\/]/i.test(pathPart)) {
      errors.push(issue(file, `link must be relative for a portable skill: ${target}`));
      continue;
    }

    const resolved = resolve(dirname(file), pathPart);
    const pathFromSkill = relative(skillRoot, resolved);
    const escapesSkill =
      pathFromSkill === '..' || pathFromSkill.startsWith(`..${sep}`) || isAbsolute(pathFromSkill);

    if (escapesSkill) {
      errors.push(
        issue(
          file,
          `link points outside the skill directory; a skill must remain self-contained: ${target}`,
        ),
      );
    } else if (!existsSync(resolved)) {
      errors.push(issue(file, `linked file does not exist: ${target}`));
    } else {
      let resolvedReal: string;
      try {
        resolvedReal = realpathSync(resolved);
      } catch (error) {
        errors.push(issue(file, `cannot resolve linked file: ${target}: ${errorMessage(error)}`));
        continue;
      }
      const realPathFromSkill = relative(realSkillRoot, resolvedReal);
      const escapesSkillThroughSymlink =
        realPathFromSkill === '..' ||
        realPathFromSkill.startsWith(`..${sep}`) ||
        isAbsolute(realPathFromSkill);

      if (escapesSkillThroughSymlink) {
        errors.push(
          issue(file, `link resolves outside the skill directory through a symlink: ${target}`),
        );
      }
    }
  }

  return errors;
}

export function validateSkillDirectory(skillDir: string): SkillValidationResult {
  const root = resolve(skillDir);
  const skillFile = join(root, 'SKILL.md');
  const errors: ValidationIssue[] = [];

  if (!existsSync(skillFile) || !statSync(skillFile).isFile()) {
    return {
      data: null,
      errors: [issue(skillFile, 'missing required SKILL.md')],
    };
  }

  const source = readFileSync(skillFile, 'utf8');
  const parsed = parseSkillFrontmatter(source, skillFile);
  errors.push(...parsed.errors);

  if (!parsed.data) {
    return { data: null, errors };
  }

  const data = parsed.data;
  const directoryName = basename(root);

  if (!isSkillName(directoryName)) {
    errors.push(
      issue(
        root,
        `skill directory name must be 1-64 lowercase letters, digits, or single hyphens: ${directoryName}`,
      ),
    );
  }

  if (!isNonEmptyString(data.name)) {
    errors.push(issue(skillFile, 'name is required and must be a non-empty string'));
  } else {
    if (!isSkillName(data.name)) {
      errors.push(
        issue(skillFile, 'name must be 1-64 lowercase letters, digits, or single hyphens'),
      );
    }
    if (data.name !== directoryName) {
      errors.push(
        issue(skillFile, `name "${data.name}" must match its parent directory "${directoryName}"`),
      );
    }
  }

  if (!isNonEmptyString(data.description)) {
    errors.push(issue(skillFile, 'description is required and must be a non-empty string'));
  } else {
    if (characterCount(data.description) > 1024) {
      errors.push(issue(skillFile, 'description must be at most 1024 characters'));
    }
    if (data.description.trim() === TEMPLATE_DESCRIPTION) {
      errors.push(
        issue(
          skillFile,
          'description still contains the template placeholder; describe the skill and its triggers',
        ),
      );
    }
  }

  if (data.compatibility !== undefined) {
    const compatibility = data.compatibility;
    if (!isNonEmptyString(compatibility)) {
      errors.push(issue(skillFile, 'compatibility must be a non-empty string when set'));
    } else if (characterCount(compatibility) > 500) {
      errors.push(issue(skillFile, 'compatibility must be at most 500 characters'));
    }
  }

  for (const field of ['license', 'allowed-tools'] as const) {
    const value = data[field];
    if (value !== undefined && !isNonEmptyString(value)) {
      errors.push(issue(skillFile, `${field} must be a non-empty string when set`));
    }
  }

  if (data.metadata !== undefined) {
    const metadata = data.metadata;
    if (!isPlainObject(metadata)) {
      errors.push(issue(skillFile, 'metadata must be a mapping'));
    } else {
      for (const [key, value] of Object.entries(metadata)) {
        if (typeof value !== 'string') {
          errors.push(issue(skillFile, `metadata.${key} must be a string`));
        }
      }
    }
  }

  if (parsed.body !== null && parsed.body.trim() === '') {
    errors.push(issue(skillFile, 'SKILL.md must contain instructions after the frontmatter'));
  }

  for (const file of walkFiles(root)) {
    if (basename(file) === 'SKILL.md' && resolve(file) !== resolve(skillFile)) {
      errors.push(
        issue(
          file,
          'nested SKILL.md files are not supported; a skill is one directory with one root SKILL.md',
        ),
      );
    }
  }

  for (const file of walkFiles(root).filter((path) => path.endsWith('.md'))) {
    const markdown =
      resolve(file) === resolve(skillFile) ? (parsed.body ?? '') : readFileSync(file, 'utf8');
    errors.push(...validateMarkdownLinks(file, markdown, root));
  }

  return { data, errors };
}

export function validateSkillsRoot(skillsRoot: string): SkillsRootValidationResult {
  const root = resolve(skillsRoot);
  const errors: ValidationIssue[] = [];
  const skills: string[] = [];
  const names = new Set<string>();

  if (!existsSync(root) || !statSync(root).isDirectory()) {
    return {
      skills,
      errors: [issue(root, 'skills directory does not exist')],
    };
  }

  for (const entry of readdirSync(root, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;

    const path = join(root, entry.name);
    if (!entry.isDirectory()) {
      errors.push(
        issue(path, 'unexpected file at the skills root; each skill must be a directory'),
      );
      continue;
    }

    const result = validateSkillDirectory(path);
    errors.push(...result.errors);
    skills.push(entry.name);

    const name = result.data?.name;
    if (isNonEmptyString(name)) {
      if (names.has(name)) {
        errors.push(issue(path, `duplicate skill name: ${name}`));
      }
      names.add(name);
    }
  }

  if (skills.length === 0) {
    errors.push(issue(root, 'no skills found; add skills/<name>/SKILL.md first'));
  }

  return { skills: skills.sort(), errors };
}

export function formatIssues(issues: readonly ValidationIssue[], cwd = process.cwd()): string {
  return issues
    .map(({ file, message }) => {
      const display = relative(cwd, file);
      return `${display && !display.startsWith('..') ? display : file}: ${message}`;
    })
    .join('\n');
}
