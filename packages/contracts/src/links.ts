import { z } from 'zod';
import { Slug, UtcTimestamp } from './primitives';

export const PartnerKind = z.enum(['flights', 'hotel', 'package', 'activity', 'car']);

/** A pre-approved outbound destination. The public only ever sees /out/:id, never the target URL. */
export const PartnerLink = z.object({
  id: z.string().min(1),
  destination: Slug,
  partner: z.string().min(1),
  kind: PartnerKind,
  status: z.enum(['active', 'disabled', 'broken']),
  checkedAt: UtcTimestamp.nullable(),
});
export type PartnerLink = z.infer<typeof PartnerLink>;

/** Logged on every /out/:id redirect. No personal data: anonymousKey is a rotating random id. */
export const ClickEvent = z.object({
  eventId: z.string().uuid(),
  linkId: z.string().min(1),
  sourcePage: z.string().min(1),
  at: UtcTimestamp,
  anonymousKey: z.string().min(1),
});
export type ClickEvent = z.infer<typeof ClickEvent>;
