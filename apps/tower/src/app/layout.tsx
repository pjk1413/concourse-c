import '@concourse/ui/tokens.css';
import '@concourse/ui/components.css';
import './tower.css';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Tower · Concourse C', robots: { index: false, follow: false } };

const NAV = [
  ['Daily rotation', '/'],
  ['Review queue', '/review/'],
  ['Destinations', '/destinations/'],
  ['Sources', '/sources/'],
  ['Jobs and worker', '/jobs/'],
  ['Partner links', '/links/'],
  ['Origins', '/origins/'],
] as const;

/** Tower shell. Auth (Supabase, tower_admin role + MFA) arrives in spec 005-tower-shell. */
export default function TowerLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=JetBrains+Mono:wght@500;700&display=swap"
        />
      </head>
      <body>
        <div className="tower">
          <nav aria-label="Tower" className="tower-nav">
            <span className="tower-brand">
              <span className="cc-wordmark-gate" aria-hidden="true">
                C
              </span>
              <span className="body-strong">Tower</span>
            </span>
            {NAV.map(([label, href]) => (
              <a key={href} href={href} className="body-s">
                {label}
              </a>
            ))}
          </nav>
          <main className="tower-main">{children}</main>
        </div>
      </body>
    </html>
  );
}
