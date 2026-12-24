import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';

// Each check spawns node; the props one builds a TypeScript program, so the 5 s default is short.
vi.setConfig({ testTimeout: 60_000 });

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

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

const runCheck = (script: string) =>
  spawnSync(process.execPath, [resolve(root, script), '--check'], {
    cwd: root,
    encoding: 'utf8',
  });

describe.each(GENERATORS)('$name generator', ({ script, file }) => {
  const path = resolve(root, file);

  it('passes --check on the committed file and writes nothing', () => {
    const before = readFileSync(path, 'utf8');
    const result = runCheck(script);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('up to date');
    expect(readFileSync(path, 'utf8')).toBe(before);
  });

  it('fails --check on a changed copy and names the fix', () => {
    const committed = readFileSync(path, 'utf8');
    let result: ReturnType<typeof runCheck> | undefined;
    try {
      writeFileSync(path, `${committed}\n// changed by hand\n`);
      result = runCheck(script);
    } finally {
      writeFileSync(path, committed);
    }
    expect(result?.status).toBe(1);
    expect(result?.stderr).toContain(relative(root, path));
    expect(result?.stderr).toContain('npm run props:generate');
    expect(readFileSync(path, 'utf8')).toBe(committed);
  });
});
