// Sensor: every text/background pair the components use must meet WCAG AA in every theme.
import tokens from '../tokens.json';

type Tok = { name: string; value: string | Record<string, string> };
const colors = tokens.color.tokens as Tok[];
const themes = tokens.color.themes.map((t) => t.id);
const first = themes[0] as string;
const get = (name: string, theme: string) => {
  const t = colors.find((c) => c.name === name);
  if (!t) throw new Error(`missing token ${name}`);
  return typeof t.value === 'string' ? t.value : (t.value[theme] ?? (t.value[first] as string));
};
const lum = (hex: string) => {
  const n = hex.replace('#', '').slice(0, 6);
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = Number.parseInt(n.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p) as [number, number];
  return (x + 0.05) / (y + 0.05);
};

// [foreground, background, minimum]
const pairs: Array<[string, string, number]> = [
  ['ink', 'board', 4.5],
  ['ink', 'board-raised', 4.5],
  ['ink', 'board-sunken', 4.5],
  ['ink-muted', 'board', 4.5],
  ['ink-muted', 'board-raised', 4.5],
  ['ink-muted', 'board-sunken', 4.5],
  ['on-amber', 'amber', 4.5],
  ['on-amber', 'amber-strong', 4.5],
  ['amber-text', 'board', 4.5],
  ['amber-text', 'board-raised', 4.5],
  ['amber-text', 'amber-soft', 4.5],
  ['flap-ink', 'flap', 4.5],
  ['live', 'live-soft', 4.5],
  ['live', 'board-raised', 4.5],
  ['sky', 'sky-soft', 4.5],
  ['sky', 'board-raised', 4.5],
  ['ink', 'sky-soft', 4.5],
  ['danger', 'danger-soft', 4.5],
  ['danger', 'board-raised', 4.5],
  ['line-strong', 'board', 3],
  ['line-strong', 'board-raised', 3],
];

describe.each(themes)('theme %s', (theme) => {
  it.each(pairs)('%s on %s ≥ %s:1', (fg, bg, min) => {
    expect(ratio(get(fg, theme), get(bg, theme))).toBeGreaterThanOrEqual(min);
  });
});
