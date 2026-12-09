import { z } from 'zod';
import { Iata, Slug } from './primitives';

/** A departure airport we publish a daily board for. */
export const Origin = z.object({
  iata: Iata,
  city: z.string().min(1),
  /** IANA time zone; the board's "day" starts at local midnight here. */
  timeZone: z.string().min(1),
  enabled: z.boolean(),
});
export type Origin = z.infer<typeof Origin>;

export const CarNeed = z.enum(['unnecessary', 'optional', 'useful', 'strongly_recommended']);

/** A destination in the registry. Shared across all origins. */
export const Destination = z.object({
  slug: Slug,
  city: z.string().min(1),
  region: z.string().min(1),
  airports: z.array(Iata).min(1),
  timeZone: z.string().min(1),
  carNeed: CarNeed,
  /** True only once the quality gate passes (spec 014). Only ready destinations enter rotation. */
  ready: z.boolean(),
});
export type Destination = z.infer<typeof Destination>;

export const Neighborhood = z.object({
  slug: Slug,
  destination: Slug,
  name: z.string().min(1),
  summary: z.string().min(1).max(280),
  recommended: z.boolean(),
});
export type Neighborhood = z.infer<typeof Neighborhood>;
