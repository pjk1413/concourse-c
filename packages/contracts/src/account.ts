import { z } from 'zod';
import { Iata, LocalDate, PartySize, Slug, Usd, UtcTimestamp, Uuid } from './primitives';

/**
 * A traveler's planned trip (My Trips).
 * Private to the owning user; never seen by the worker.
 */
export const TravelerTrip = z
  .object({
    /** Stable trip id. */
    id: Uuid,
    /** Owning auth.users id. */
    userId: Uuid,
    /** Destination registry slug. */
    destination: Slug,
    /** Departure airport, when set. */
    origin: Iata.nullable(),
    /** Trip start date (YYYY-MM-DD). */
    startDate: LocalDate,
    /** Trip end date (YYYY-MM-DD); must be after startDate. */
    endDate: LocalDate,
    /** Party size for pricing and partner links. */
    partySize: PartySize,
    /** Preferred neighborhood slug, when chosen. */
    neighborhood: Slug.nullable(),
    /** Free-form traveler notes. */
    notes: z.string().nullable(),
    /** When the trip was created (UTC). */
    createdAt: UtcTimestamp,
  })
  .refine((t) => t.endDate > t.startDate, {
    message: 'endDate must be after startDate',
    path: ['endDate'],
  });
export type TravelerTrip = z.infer<typeof TravelerTrip>;

/** Kind of itinerary line on a traveler trip. */
export const TripItemKind = z.enum(['flight', 'hotel', 'activity', 'car', 'meal', 'note']);

/**
 * Lifecycle of a trip item.
 * Never inferred from a click: booked is traveler-reported; partner_confirmed comes from partner events.
 */
export const TripItemStatus = z.enum(['saved', 'clicked', 'booked', 'partner_confirmed', 'canceled']);

/** One itinerary line on a TravelerTrip. */
export const TripItem = z.object({
  /** Stable trip-item id. */
  id: Uuid,
  /** Parent trip id. */
  tripId: Uuid,
  /** Owning auth.users id (denormalized for RLS). */
  userId: Uuid,
  /** Itinerary line kind. */
  kind: TripItemKind,
  /** Display title. */
  title: z.string().min(1),
  /** When the item starts, if known (UTC). */
  startsAt: UtcTimestamp.nullable(),
  /** Lifecycle status; exactly saved | clicked | booked | partner_confirmed | canceled. */
  status: TripItemStatus,
  /** Planned spend in whole USD, when set. */
  plannedUsd: Usd.nullable(),
  /** When the item was created (UTC). */
  createdAt: UtcTimestamp,
});
export type TripItem = z.infer<typeof TripItem>;

/**
 * A reservation the traveler recorded against a trip item.
 * Confirmation references are encrypted opaque blobs — never plaintext.
 */
export const Reservation = z.object({
  /** Stable reservation id. */
  id: Uuid,
  /** Trip item this reservation belongs to. */
  tripItemId: Uuid,
  /** Owning auth.users id. */
  userId: Uuid,
  /** Partner or supplier display name. */
  providerName: z.string().min(1),
  /**
   * Opaque encrypted confirmation reference (e.g. base64 ciphertext).
   * Never store or accept a plaintext confirmation code in this field.
   */
  confirmationRefEnc: z.string().min(1).nullable(),
  /** Amount the traveler recorded, in whole USD. */
  recordedUsd: Usd.nullable(),
  /** When the reservation row was created (UTC). */
  createdAt: UtcTimestamp,
});
export type Reservation = z.infer<typeof Reservation>;
