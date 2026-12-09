import '@concourse/ui/tokens.css';
import '@concourse/ui/components.css';
import './globals.css';
import { themeBootScript } from '@/lib/theme';
import type { Metadata } from 'next';
import { Shell } from './Shell';

export const metadata: Metadata = {
  title: 'Concourse C · Three trips. Your next getaway.',
  description: 'Every morning, three short getaways from your airport, with a place to stay and an honest price.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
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
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
