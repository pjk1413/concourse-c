'use client';
import { DEFAULT_THEME, applyTheme, readTheme } from '@/lib/theme';
import { AppHeader, type Theme } from '@concourse/ui';
import { useEffect, useState } from 'react';

export function Shell({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(DEFAULT_THEME);
  useEffect(() => setTheme(readTheme()), []);
  return (
    <>
      <AppHeader
        links={[
          { href: '/', label: 'Today', current: true },
          { href: '/trips/', label: 'My Trips' },
        ]}
        theme={theme}
        onThemeChange={(t) => {
          applyTheme(t);
          setTheme(t);
        }}
      />
      {children}
    </>
  );
}
