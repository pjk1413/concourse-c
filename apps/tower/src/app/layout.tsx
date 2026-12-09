import '@concourse/ui/tokens.css';
import '@concourse/ui/components.css';
import './tower.css';
import { AuthGate } from '@/components/AuthGate';
import { AuthProvider } from '@/lib/auth/AuthProvider';
import { themeBootScript } from '@/lib/theme';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Tower · Concourse C',
  robots: { index: false, follow: false },
};

export default function TowerLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: constant boot script, no user input */}
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=JetBrains+Mono:wght@500;700&display=swap"
        />
      </head>
      <body>
        <AuthProvider>
          <AuthGate>{children}</AuthGate>
        </AuthProvider>
      </body>
    </html>
  );
}
