import { Origin } from '@concourse/contracts';

/** Repo layer: the only place that knows where origins are stored. */
export interface OriginsRepo {
  listEnabled(): Promise<Origin[]>;
}

export function memoryOriginsRepo(rows: unknown[]): OriginsRepo {
  // Parse at the boundary: bad seed data fails loudly here, not in a handler.
  const origins = rows.map((r) => Origin.parse(r));
  return { listEnabled: async () => origins.filter((o) => o.enabled) };
}

export const DEV_ORIGINS = [
  { iata: 'STL', city: 'St. Louis', timeZone: 'America/Chicago', enabled: true },
  { iata: 'MCI', city: 'Kansas City', timeZone: 'America/Chicago', enabled: true },
  { iata: 'ORD', city: 'Chicago', timeZone: 'America/Chicago', enabled: true },
  { iata: 'DEN', city: 'Denver', timeZone: 'America/Denver', enabled: false },
];
