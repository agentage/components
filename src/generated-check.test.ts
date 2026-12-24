import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it, vi } from 'vitest';

// Each check spawns node; the props one builds a TypeScript program, so the 5 s default is short.
vi.setConfig({ testTimeout: 60_000 });

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// The changed copy of a generated file goes to a temp dir, never to the tracked file itself,
// so a run killed mid-test leaves the working tree as it was.
const scratch = mkdtempSync(join(tmpdir(), 'generated-check-'));

afterAll(() => rmSync(scratch, { recursive: true, force: true }));

const GENERATORS = [
  {
    name: 'props',
    script: 'scripts/generate-props.mjs',
    file: 'dev/generated/props.ts',
  },
  {
    name: 'pattern sources',
    script: 'scripts/generate-pattern-sources.mjs',
    file: 'dev/generated/pattern-sources.ts',
  },
];

/** `--check` of one generator, on its committed file unless `args` names a copy of it. */
const runCheck = (script: string, args: string[] = ['--check']) =>
  spawnSync(process.execPath, [resolve(root, script), ...args], { cwd: root, encoding: 'utf8' });

describe.each(GENERATORS)('$name generator', ({ script, file }) => {
  const path = resolve(root, file);

  it('passes --check on the committed file and writes nothing', () => {
    const before = readFileSync(path, 'utf8');
    const result = runCheck(script);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain(relative(root, path));
    expect(result.stdout).toContain('up to date');
    expect(readFileSync(path, 'utf8')).toBe(before);
  });

  it('fails --check on a changed copy and names the fix', () => {
    const committed = readFileSync(path, 'utf8');
    const copy = join(scratch, basename(path));
    writeFileSync(copy, `${committed}\n// changed by hand\n`);
    const result = runCheck(script, ['--check', copy]);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(relative(root, copy));
    expect(result.stderr).toContain('npm run props:generate');
    expect(readFileSync(path, 'utf8')).toBe(committed);
  });
});
