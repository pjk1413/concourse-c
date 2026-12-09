import { z } from 'zod';
import { Iata, LocalDate, PartySize, Slug, Usd, UtcTimestamp } from './primitives';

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

/**
 * Inputs for GET /v1/prices.
 * Dates are origin-local calendar days; party is 1 or 2 for the pilot.
 */
export const PriceRequest = z
  .object({
    /** Departure airport IATA. */
    origin: Iata,
    /** Destination registry slug. */
    destination: Slug,
    /** Outbound date (YYYY-MM-DD). */
    departOn: LocalDate,
    /** Return date (YYYY-MM-DD); must be after departOn. */
    returnOn: LocalDate,
    /** Party size (1 or 2). */
    party: PartySize,
  })
  .refine((r) => r.returnOn > r.departOn, {
    message: 'returnOn must be after departOn',
    path: ['returnOn'],
  });
export type PriceRequest = z.infer<typeof PriceRequest>;

/**
 * Per-provider capability flags (ops.provider_capabilities).
 * Default deny: every flag stays false until a contract is approved.
 */
export const ProviderCapability = z.object({
  /** Provider capability id, e.g. "travelpayouts.flights". */
  provider: z.string().min(1),
  /** May run background search jobs. */
  backgroundSearch: z.boolean(),
  /** How many hours a cached observation may be reused. */
  cacheHours: z.number().int().nonnegative(),
  /** May show a live numeric price to travelers. */
  displayPrice: z.boolean(),
  /** May build estimate ranges from permitted observations. */
  derivedRanges: z.boolean(),
  /** May mint deep links with dates/party filled in. */
  deepLinks: z.boolean(),
  /** May reuse partner conversion events for traveler status. */
  eventReuse: z.boolean(),
  /** Who approved the contract that enables these flags. */
  approvedBy: z.string().min(1).nullable(),
  /** When the capability was approved (UTC). */
  approvedAt: UtcTimestamp.nullable(),
  /** Free-form notes about the contract or limits. */
  notes: z.string().nullable(),
});
export type ProviderCapability = z.infer<typeof ProviderCapability>;
