import type { Theme } from '@concourse/ui';

/** Light is the default for every first visit (product decision, Dec 2026). We do not follow the OS setting. */
export const DEFAULT_THEME: Theme = 'light';
export const THEME_KEY = 'cc-theme';

/** Runs before paint (inlined in <head>) so there is no flash of the wrong theme. Keep it tiny and dependency-free. */
export const themeBootScript = `try{var t=localStorage.getItem('${THEME_KEY}');document.documentElement.dataset.theme=(t==='dark'||t==='light')?t:'${DEFAULT_THEME}'}catch(e){document.documentElement.dataset.theme='${DEFAULT_THEME}'}`;

export function readTheme(): Theme {
  if (typeof document === 'undefined') return DEFAULT_THEME;
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // storage can be unavailable (private mode); the theme still applies for this page view
  }
}
