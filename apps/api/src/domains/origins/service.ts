import type { Origin } from '@concourse/contracts';
import type { OriginsRepo } from './repo';

export interface OriginsService {
  list(): Promise<Origin[]>;
}

export function originsService(repo: OriginsRepo): OriginsService {
  return {
    async list() {
      const rows = await repo.listEnabled();
      return [...rows].sort((a, b) => a.city.localeCompare(b.city));
    },
  };
}
