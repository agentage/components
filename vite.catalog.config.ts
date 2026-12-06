import { dirname, relative, resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import dts from 'vite-plugin-dts';
import pkg from './package.json' with { type: 'json' };

// Builds the docs pages (dev/) as `@agentage/components/catalog` into dist/catalog, after the
// library build. Imports of src/ stay external and point at the library's own dist modules, so a
// page and the main entry share one copy of every component and context.
const root = __dirname;
const srcDir = resolve(root, 'src');
const distDir = resolve(root, 'dist');

const external = [
  /^react($|\/)/,
  /^react-dom($|\/)/,
  ...Object.keys(pkg.dependencies).map((dep) => new RegExp(`^${dep}($|/)`)),
];

const LIB = '@@library/';

const libraryDist = (): Plugin => ({
  name: 'library-dist',
  enforce: 'pre',
  async resolveId(source, importer, options) {
    if (!importer || !source.startsWith('.')) return null;
    const resolved = await this.resolve(source, importer, { ...options, skipSelf: true });
    if (!resolved || !resolved.id.startsWith(`${srcDir}/`)) return null;
    const rel = relative(srcDir, resolved.id).replace(/\.tsx?$/, '.js');
    return { id: `${LIB}${rel}`, external: true };
  },
  renderChunk(code, chunk) {
    const up = '../'.repeat(chunk.fileName.split('/').length);
    return { code: code.replaceAll(LIB, up), map: null };
  },
});

// `../src` in a declaration becomes the matching file of dist, relative to the declaration.
const toDist = (filePath: string, content: string): string =>
  content
    .replace(/from '((?:\.\.\/)+)src(?:\/([^']+))?'/g, (_m, _up, sub) => {
      const target = resolve(distDir, sub ? `${sub}.js` : 'index.js');
      const rel = relative(dirname(filePath), target);
      return `from '${rel.startsWith('.') ? rel : `./${rel}`}'`;
    })
    .replace(/from '(\.{1,2}\/[^']+?)(?<!\.js)'/g, "from '$1.js'")
    .replace(/\/\/# sourceMappingURL=.*$/m, '');

export default defineConfig({
  plugins: [
    libraryDist(),
    react(),
    dts({
      include: [
        'dev/catalog.ts',
        'dev/routed.tsx',
        'dev/registry.tsx',
        'dev/lib/router.tsx',
        'dev/lib/redirects.ts',
        'dev/components/header-links.tsx',
      ],
      tsconfigPath: 'tsconfig.dev.json',
      entryRoot: resolve(root, 'dev'),
      outDir: 'dist/catalog',
      beforeWriteFile: (filePath, content) => ({
        filePath,
        content: filePath.endsWith('.d.ts') ? toDist(filePath, content) : content,
      }),
    }),
  ],
  build: {
    lib: { entry: { catalog: resolve(root, 'dev/catalog.ts') }, formats: ['es'] },
    outDir: 'dist/catalog',
    emptyOutDir: true,
    rollupOptions: {
      external,
      output: {
        preserveModules: true,
        preserveModulesRoot: resolve(root, 'dev'),
        entryFileNames: '[name].js',
      },
    },
  },
});
