import { Origin } from '@concourse/contracts';
import { z } from 'zod';

/** Base URL of apps/api. Static export: set at build time. */
export const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? 'http://localhost:8080';

const OriginsResponse = z.object({ origins: z.array(Origin) });

/** Every API response is parsed with the shared contract before use. */
export async function fetchOrigins(signal?: AbortSignal): Promise<Origin[]> {
  const res = await fetch(`${API_BASE}/v1/origins`, { signal });
  if (!res.ok) throw new Error(`origins: HTTP ${res.status}`);
  return OriginsResponse.parse(await res.json()).origins;
}
