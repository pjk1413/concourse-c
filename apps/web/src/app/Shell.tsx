'use client';

import { DEFAULT_THEME, applyTheme, readTheme } from '@/lib/theme';
import { AppHeader, type Theme } from '@concourse/ui';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

function isCurrent(path: string, href: string): boolean {
  if (href === '/') return path === '/' || path === '';
  return path === href || path.startsWith(href);
}

export function Shell({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(DEFAULT_THEME);
  const path = usePathname() ?? '/';
  useEffect(() => setTheme(readTheme()), []);

  return (
    <>
      <AppHeader
        links={[
          { href: '/', label: 'Today', current: isCurrent(path, '/') },
          { href: '/trips/', label: 'My Trips', current: isCurrent(path, '/trips/') },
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
