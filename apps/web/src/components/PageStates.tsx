import { Notice } from '@concourse/ui';
import type { ReactNode } from 'react';

export function LoadingNotice({ title = 'Loading…' }: { title?: string }) {
  return (
    <Notice tone="info" title={title}>
      One moment.
    </Notice>
  );
}

export function EmptyNotice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Notice tone="info" title={title}>
      {children}
    </Notice>
  );
}

export function ErrorNotice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Notice tone="danger" title={title}>
      {children}
    </Notice>
  );
}
