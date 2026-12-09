import { z } from 'zod';
import { Iata, LocalDate, Nights, Slot, Slug, UtcTimestamp } from './primitives';

/** One of the day's three. Price is NOT part of the manifest: prices refresh separately (spec 024). */
export const ManifestTrip = z.object({
  slot: Slot,
  destination: Slug,
  destinationIata: Iata,
  city: z.string().min(1),
  neighborhood: Slug,
  neighborhoodName: z.string().min(1),
  nights: Nights,
  /** One sentence, <= 110 chars, editor-approved. */
  why: z.string().min(1).max(110),
});
export type ManifestTrip = z.infer<typeof ManifestTrip>;

/**
 * The published daily selection for one origin and local date. Immutable once published:
 * (origin, localDate) is the key; changes create a new version that needs Tower approval.
 */
export const DailyManifest = z
  .object({
    origin: Iata,
    localDate: LocalDate,
    version: z.number().int().positive(),
    publishedAt: UtcTimestamp,
    /** Selection run that produced it, for audit. */
    runId: z.string().min(1),
    trips: z.array(ManifestTrip).length(3),
  })
  .refine((m) => new Set(m.trips.map((t) => t.slot)).size === 3, { message: 'slots must be 1, 2 and 3', path: ['trips'] })
  .refine((m) => new Set(m.trips.map((t) => t.destination)).size === 3, {
    message: 'the three trips must be three different destinations',
    path: ['trips'],
  });
export type DailyManifest = z.infer<typeof DailyManifest>;
