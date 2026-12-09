import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
// Builds the classic-script bundle the Design System artifact loads (window.ConcourseC),
// from the same component sources the apps import. Output: dist/ds/{bundle.js,bundle.css,index.d.ts}
import { build } from 'esbuild';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist/ds');
mkdirSync(out, { recursive: true });
const names = [...readFileSync(join(root, 'src/index.ts'), 'utf8').matchAll(/export \{ (\w+)/g)].map((m) => m[1]);
names.push('Wordmark');
const header = `/* @ds-bundle: ${JSON.stringify({ format: 4, namespace: 'ConcourseC', components: [...new Set(names)].sort().map((name) => ({ name })) })} */`;
const result = await build({
  entryPoints: [join(root, 'src/index.ts')],
  bundle: true,
  format: 'iife',
  globalName: '__cc',
  minify: true,
  write: false,
  jsx: 'automatic',
  plugins: [
    {
      // The artifact page provides React 18 as window.React; map imports onto it.
      name: 'window-react',
      setup(b) {
        b.onResolve({ filter: /^react(\/jsx-runtime)?$/ }, (a) => ({ path: a.path, namespace: 'window-react' }));
        b.onLoad({ filter: /.*/, namespace: 'window-react' }, (a) => ({
          loader: 'js',
          contents:
            a.path === 'react'
              ? 'module.exports = window.React;'
              : `const R = window.React;
                 const jsx = (t, p, k) => { const { children, ...rest } = p || {}; if (k !== undefined) rest.key = k;
                   return Array.isArray(children) ? R.createElement(t, rest, ...children) : children === undefined ? R.createElement(t, rest) : R.createElement(t, rest, children); };
                 module.exports = { jsx, jsxs: jsx, Fragment: R.Fragment };`,
        }));
      },
    },
  ],
  footer: { js: 'window.ConcourseC=Object.assign(window.ConcourseC||{},__cc);' },
});
const js = result.outputFiles[0].text;
if (/<\/script|<!--/i.test(js)) throw new Error('bundle contains </script or <!-- ; cannot be inlined');
writeFileSync(join(out, 'bundle.js'), `${header}\n${js}`);
copyFileSync(join(root, 'src/components.css'), join(out, 'bundle.css'));
console.log(`bundle.js ${js.length} bytes, components: ${names.join(', ')}`);
