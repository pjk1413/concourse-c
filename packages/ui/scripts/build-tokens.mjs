// Compiles tokens.json (the single source of truth, shared with the Design System artifact)
// into dist/tokens.css: CSS custom properties per theme plus one class per type style.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tokens = JSON.parse(readFileSync(join(root, 'tokens.json'), 'utf8'));
const [first, ...rest] = tokens.color.themes.map((t) => t.id);

const resolve = (value, theme) => {
  const v = typeof value === 'string' ? value : (value[theme] ?? value[first]);
  const alias = /^\{(.+)\}$/.exec(v);
  return alias ? `var(--${alias[1]})` : v;
};
const themed = [...tokens.color.tokens, ...(tokens.shadow?.tokens ?? [])];

let css = `/* ${tokens.name} — generated from tokens.json. Do not edit by hand: run pnpm --filter @concourse/ui build */\n`;
css += `:root, [data-theme="${first}"] {\n${themed.map((t) => `  --${t.name}: ${resolve(t.value, first)};`).join('\n')}\n  color-scheme: ${first === 'dark' ? 'dark' : 'light'};\n}\n`;
for (const theme of rest) {
  css += `[data-theme="${theme}"] {\n${themed
    .filter((t) => typeof t.value !== 'string' && t.value[theme])
    .map((t) => `  --${t.name}: ${resolve(t.value, theme)};`)
    .join('\n')}\n  color-scheme: ${theme === 'dark' ? 'dark' : 'light'};\n}\n`;
}
const plain = ['spacing', 'radius'].flatMap((k) => tokens[k]?.tokens ?? []);
const fams = Object.entries(tokens.type.families).map(([k, v]) => `  --font-${k}: ${v};`);
css += `:root {\n${plain.map((t) => `  --${t.name}: ${t.value};`).join('\n')}\n${fams.join('\n')}\n}\n`;
for (const group of tokens.type.groups) {
  for (const s of group.styles) {
    const fam = s.family ?? group.family;
    const decl = [
      `font-family: var(--font-${fam})`,
      `font-size: ${s.fontSize}`,
      s.lineHeight && `line-height: ${s.lineHeight}`,
      s.fontWeight && `font-weight: ${s.fontWeight}`,
      s.letterSpacing && `letter-spacing: ${s.letterSpacing}`,
      s.name === 'label' && 'text-transform: uppercase',
      fam === 'mono' && 'font-variant-numeric: tabular-nums',
    ].filter(Boolean);
    css += `.${s.name} { ${decl.join('; ')}; }\n`;
  }
}
mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist/tokens.css'), css);
console.log(`tokens.css: ${themed.length} themed, ${plain.length} scale tokens`);
