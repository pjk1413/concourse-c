import type * as React from 'react';
import { cx } from '../cx';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** primary = amber, at most one per view. secondary = outlined. ghost = text-only amber. */
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'md' | 'lg';
  block?: boolean;
  /** Render as a link (e.g. outbound partner CTA). */
  href?: string;
}

export function Button({ variant = 'secondary', size = 'md', block, href, className, children, ...rest }: ButtonProps) {
  const cls = cx('cc-btn', `cc-btn-${variant}`, size === 'lg' && 'cc-btn-lg', block && 'cc-btn-block', className);
  if (href) {
    return (
      <a className={cls} href={href}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" className={cls} {...rest}>
      {children}
    </button>
  );
}
