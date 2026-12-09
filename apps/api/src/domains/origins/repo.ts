import { Origin } from '@concourse/contracts';
import type { ServiceClient } from '../../platform/supabase';

/** Repo layer: the only place that knows where origins are stored. */
export interface OriginsRepo {
  listEnabled(): Promise<Origin[]>;
}

type OriginRow = {
  iata: string;
  city: string;
  time_zone: string;
  enabled: boolean;
};

export function memoryOriginsRepo(rows: unknown[]): OriginsRepo {
  // Parse at the boundary: bad seed data fails loudly here, not in a handler.
  const origins = rows.map((r) => Origin.parse(r));
  return { listEnabled: async () => origins.filter((o) => o.enabled) };
}

/** Supabase-backed repo; selected when DATA_SOURCE=supabase. */
export function supabaseOriginsRepo(client: ServiceClient): OriginsRepo {
  return {
    async listEnabled() {
      const { data, error } = await client.from('origins').select('iata, city, time_zone, enabled').eq('enabled', true);
      if (error) {
        throw new Error('origins_storage_failed');
      }
      const rows = (data ?? []) as OriginRow[];
      return rows.map((row) =>
        Origin.parse({
          iata: row.iata,
          city: row.city,
          timeZone: row.time_zone,
          enabled: row.enabled,
        }),
      );
    },
  };
}

export const DEV_ORIGINS = [
  { iata: 'STL', city: 'St. Louis', timeZone: 'America/Chicago', enabled: true },
  { iata: 'MCI', city: 'Kansas City', timeZone: 'America/Chicago', enabled: true },
  { iata: 'ORD', city: 'Chicago', timeZone: 'America/Chicago', enabled: true },
  { iata: 'DEN', city: 'Denver', timeZone: 'America/Denver', enabled: false },
];
