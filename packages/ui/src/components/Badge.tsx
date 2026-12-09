import type * as React from 'react';
import { cx } from '../cx';

export interface BadgeProps {
  /** neutral = metadata; amber = editorial (Today's pick); live = verified live price; sky = affiliate / partner; danger = broken. */
  tone?: 'neutral' | 'amber' | 'live' | 'sky' | 'danger';
  dot?: boolean;
  children?: React.ReactNode;
}

export function Badge({ tone = 'neutral', dot, children }: BadgeProps) {
  return (
    <span className={cx('cc-badge', tone !== 'neutral' && `cc-badge-${tone}`)}>
      {dot && <span className="cc-badge-dot" aria-hidden="true" />}
      {children}
    </span>
  );
}
