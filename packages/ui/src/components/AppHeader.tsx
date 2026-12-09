import type * as React from 'react';
import { type Theme, ThemeToggle } from './ThemeToggle';

export interface AppHeaderProps {
  links?: { href: string; label: string; current?: boolean }[];
  right?: React.ReactNode;
  /** When set, a light/dark toggle shows at the right of the bar. */
  theme?: Theme;
  onThemeChange?: (theme: Theme) => void;
}

export function Wordmark() {
  return (
    <a className="cc-wordmark" href="/" aria-label="Concourse C home">
      <span className="cc-wordmark-gate" aria-hidden="true">
        C
      </span>
      Concourse
    </a>
  );
}

export function AppHeader({ links = [], right, theme, onThemeChange }: AppHeaderProps) {
  return (
    <header className="cc-header">
      <Wordmark />
      <nav className="cc-nav" aria-label="Main">
        {links.map((l) => (
          <a key={l.href} href={l.href} aria-current={l.current ? 'page' : undefined}>
            {l.label}
          </a>
        ))}
      </nav>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
        {theme && <ThemeToggle theme={theme} onChange={onThemeChange} />}
        {right}
      </div>
    </header>
  );
}
