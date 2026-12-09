import * as React from 'react';
import { cx } from '../cx';

export interface SplitFlapProps {
  /** Characters to show. Uppercased. Spaces render as blank tiles. */
  text: string;
  /** Pad (right) to this many tiles so rows line up on a board. */
  length?: number;
  size?: 'md' | 'lg' | 'xl';
  /** Flip each tile in on mount (respects prefers-reduced-motion). */
  animate?: boolean;
  /** Accessible text; defaults to the trimmed text. */
  label?: string;
}

export function SplitFlap({ text, length, size = 'md', animate, label }: SplitFlapProps) {
  const chars = (length ? text.toUpperCase().padEnd(length, ' ').slice(0, length) : text.toUpperCase()).split('');
  return (
    <span className={cx('cc-flap', `cc-flap-${size}`, animate && 'cc-flap-animate')} role="img" aria-label={label ?? text.trim()}>
      {chars.map((c, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: tiles are positional
        <span className="cc-flap-tile" key={i} aria-hidden="true">
          <span style={animate ? { animationDelay: `${i * 45}ms` } : undefined}>{c === ' ' ? ' ' : c}</span>
        </span>
      ))}
    </span>
  );
}
