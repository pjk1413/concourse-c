import { z } from 'zod';
import { Usd, UtcTimestamp } from './primitives';

/**
 * The pricing contract. Exactly three states; the API decides, the UI renders.
 * - live: an approved quote inside its TTL.
 * - estimate: a sourced, dated band built from permitted observations. Never a made-up range.
 * - unavailable: no permitted price. UI shows "Check prices", never a number.
 */
const Provenance = z.object({
  /** Provider capability id, e.g. "travelpayouts.flights". */
  source: z.string().min(1),
  /** What the number includes, in plain words: "Flight + 2 nights, 2 adults". */
  includes: z.string().min(1),
  checkedAt: UtcTimestamp,
});

export const LivePrice = Provenance.extend({
  state: z.literal('live'),
  total: Usd,
  expiresAt: UtcTimestamp,
});
export const EstimatePrice = Provenance.extend({
  state: z.literal('estimate'),
  low: Usd,
  high: Usd,
  /** e.g. "Nov fares, 2 sources" */
  basis: z.string().min(1),
}).refine((p) => p.low <= p.high, { message: 'estimate.low must be <= estimate.high', path: ['low'] });
export const UnavailablePrice = z.object({ state: z.literal('unavailable') });

export const PriceQuote = z.union([LivePrice, EstimatePrice, UnavailablePrice]);
export type PriceQuote = z.infer<typeof PriceQuote>;

/** A live quote past expiresAt must be shown as unavailable (or re-checked), never as live. */
export function effectivePrice(q: PriceQuote, now: Date): PriceQuote {
  if (q.state === 'live' && new Date(q.expiresAt).getTime() <= now.getTime()) return { state: 'unavailable' };
  return q;
}
