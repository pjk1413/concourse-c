import { Slug } from '@concourse/contracts';
import { z } from 'zod';
import { API_BASE } from './api';

/**
 * Build-time slug list for `/trip/[slug]/`.
 * Prefers GET /v1/destinations when available (later waves); otherwise a small
 * static list so the route exists for a11y and layout work.
 */
export const FALLBACK_DESTINATION_SLUGS = ['savannah-ga', 'denver-co', 'new-orleans-la'] as const;

const DestinationsResponse = z.object({
  destinations: z.array(z.object({ slug: Slug })),
});

export async function fetchDestinationSlugs(signal?: AbortSignal): Promise<string[]> {
  try {
    const res = await fetch(`${API_BASE}/v1/destinations`, { signal });
    if (!res.ok) return [...FALLBACK_DESTINATION_SLUGS];
    const parsed = DestinationsResponse.safeParse(await res.json());
    if (!parsed.success || parsed.data.destinations.length === 0) {
      return [...FALLBACK_DESTINATION_SLUGS];
    }
    return parsed.data.destinations.map((d) => d.slug);
  } catch {
    return [...FALLBACK_DESTINATION_SLUGS];
  }
}
