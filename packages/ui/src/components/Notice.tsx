import type * as React from 'react';
import { cx } from '../cx';

export interface NoticeProps {
  /** info = affiliate disclosure and partner notes. warning = stale data. danger = errors. */
  tone?: 'info' | 'warning' | 'danger';
  title?: string;
  children?: React.ReactNode;
}

export function Notice({ tone = 'info', title, children }: NoticeProps) {
  return (
    <div className={cx('cc-notice', `cc-notice-${tone}`)} role={tone === 'danger' ? 'alert' : 'note'}>
      <div>
        {title && <strong>{title} </strong>}
        {children}
      </div>
    </div>
  );
}
