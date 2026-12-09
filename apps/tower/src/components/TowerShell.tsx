'use client';

import { useAuth } from '@/lib/auth/AuthProvider';
import { DEFAULT_THEME, applyTheme, readTheme } from '@/lib/theme';
import { Button, type Theme, ThemeToggle } from '@concourse/ui';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const NAV = [
  ['Daily rotation', '/'],
  ['Review queue', '/review/'],
  ['Destinations', '/destinations/'],
  ['Sources', '/sources/'],
  ['Jobs and worker', '/jobs/'],
  ['Partner links', '/links/'],
  ['Origins', '/origins/'],
] as const;

function isCurrent(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/' || pathname === '';
  return pathname === href || pathname.startsWith(href);
}

/** Sidebar shell matching design screens 09/10. Only rendered after aal2 + tower_admin. */
export function TowerShell({ children }: { children: React.ReactNode }) {
  const { session, signOut } = useAuth();
  const pathname = usePathname() ?? '/';
  const [theme, setTheme] = useState<Theme>(DEFAULT_THEME);

  useEffect(() => setTheme(readTheme()), []);

  return (
    <div className="tower">
      <nav aria-label="Tower" className="tower-nav">
        <span className="tower-brand">
          <span className="cc-wordmark-gate" aria-hidden="true">
            C
          </span>
          <span className="body-strong">Tower</span>
        </span>
        {NAV.map(([label, href]) => (
          <a key={href} href={href} className="body-s" aria-current={isCurrent(pathname, href) ? 'page' : undefined}>
            {label}
          </a>
        ))}
        <div className="tower-nav-footer">
          <ThemeToggle
            theme={theme}
            onChange={(t) => {
              applyTheme(t);
              setTheme(t);
            }}
          />
          <p className="mono-s tower-nav-email">{session?.email}</p>
          <Button variant="ghost" onClick={() => void signOut()}>
            Sign out
          </Button>
        </div>
      </nav>
      <main className="tower-main">{children}</main>
    </div>
  );
}
