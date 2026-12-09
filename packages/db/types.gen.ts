/**
 * Generated database types for Concourse C (`packages/db/types.gen.ts`).
 *
 * Prefer regenerating from a running local stack:
 *   pnpm --filter @concourse/db start && pnpm --filter @concourse/db reset
 *   pnpm --filter @concourse/db gen:types
 *
 * This tree was authored from `supabase/migrations/20261209000000_init.sql`
 * because nested-Docker `supabase start` timed out during internal schema migrate.
 * Split under `types/*.gen.ts` so each file stays under the structure 400-line limit.
 * After `supabase gen types`, re-split/commit the same way.
 */
import type { Json } from './types/json';
import type {
  ClickEvents,
  CommissionLedger,
  ContentRevisions,
  PartnerEvents,
  PartnerLinks,
  PermittedPriceObservations,
  ProviderCapabilities,
  SourceRecords,
  WorkerHeartbeats,
} from './types/ops.gen';
import type {
  DailyManifests,
  Destinations,
  Neighborhoods,
  NotificationPreferences,
  Origins,
  Places,
  Profiles,
  Reservations,
  SavedDestinations,
  TripExpenses,
  TripItems,
  Trips,
  UserAirports,
} from './types/public.gen';

export type { Json };

type Empty = Record<string, never>;

export type Database = {
  public: {
    Tables: {
      origins: Origins;
      destinations: Destinations;
      neighborhoods: Neighborhoods;
      places: Places;
      daily_manifests: DailyManifests;
      profiles: Profiles;
      user_airports: UserAirports;
      saved_destinations: SavedDestinations;
      trips: Trips;
      trip_items: TripItems;
      reservations: Reservations;
      trip_expenses: TripExpenses;
      notification_preferences: NotificationPreferences;
    };
    Views: Empty;
    Functions: { is_tower_admin: { Args: Record<string, never>; Returns: boolean } };
    Enums: Empty;
    CompositeTypes: Empty;
  };
  ops: {
    Tables: {
      provider_capabilities: ProviderCapabilities;
      partner_links: PartnerLinks;
      permitted_price_observations: PermittedPriceObservations;
      click_events: ClickEvents;
      partner_events: PartnerEvents;
      commission_ledger: CommissionLedger;
      source_records: SourceRecords;
      content_revisions: ContentRevisions;
      worker_heartbeats: WorkerHeartbeats;
    };
    Views: Empty;
    Functions: Empty;
    Enums: Empty;
    CompositeTypes: Empty;
  };
};
