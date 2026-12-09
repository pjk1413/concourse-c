import { z } from 'zod';

/** Three-letter IATA airport code, uppercase. */
export const Iata = z.string().regex(/^[A-Z]{3}$/, 'IATA code must be three uppercase letters, e.g. "STL"');
/** Calendar date in the origin's local time zone: YYYY-MM-DD. */
export const LocalDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');
/** Timestamp, always UTC, ISO-8601 with Z. */
export const UtcTimestamp = z.string().datetime({ offset: false });
/** Lowercase kebab-case registry identifier. */
export const Slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use lowercase kebab-case, e.g. "savannah-ga"');
/** UUID v4 string. */
export const Uuid = z.string().uuid();
/** Board slot among the day's three trips. */
export const Slot = z.union([z.literal(1), z.literal(2), z.literal(3)]);
/** Traveler party size; solo or couple for the pilot. */
export const PartySize = z.union([z.literal(1), z.literal(2)]);
/** Stay length in nights; pilot stays are 2–3 nights. */
export const Nights = z.number().int().min(2).max(3);
/** Whole US dollars. */
export const Usd = z.number().int().nonnegative();
