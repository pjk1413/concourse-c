import * as React from 'react';
import { Badge } from './Badge';

export type PriceState = 'live' | 'estimate' | 'unavailable';

export interface PriceTagProps {
  /**
   * live = an approved quote inside its TTL. estimate = a sourced, dated historical band.
   * unavailable = no permitted price: show "Check prices", never a number.
   */
  state: PriceState;
  /** Whole dollars. For live: the total. For estimate: the low end of the band. */
  amount?: number;
  /** Estimate only: high end of the band. */
  high?: number;
  /** e.g. "Flight + 2 nights, 2 adults" — what the number includes. Required when a number shows. */
  includes?: string;
  /** e.g. "checked 9:42 AM" or "Nov fares, 2 sources". Required when a number shows. */
  freshness?: string;
}

const usd = (n: number) => `$${n.toLocaleString('en-US')}`;

export function PriceTag({ state, amount, high, includes, freshness }: PriceTagProps) {
  if (state === 'unavailable' || amount === undefined) {
    return (
      <div className="cc-price">
        <span className="cc-price-check">Check prices</span>
        <span className="cc-price-meta">Live price on the partner site</span>
      </div>
    );
  }
  return (
    <div className="cc-price">
      {state === 'live' ? (
        <Badge tone="live" dot>
          Live price
        </Badge>
      ) : (
        <Badge>Estimated</Badge>
      )}
      <span className="cc-price-amount">
        {state === 'estimate' && high ? `${usd(amount)}–${usd(high)}` : usd(amount)}
        <small>total</small>
      </span>
      <span className="cc-price-meta">
        {includes}
        {freshness ? ` · ${freshness}` : ''}
      </span>
    </div>
  );
}
