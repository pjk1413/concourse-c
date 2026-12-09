import { z } from 'zod';

/**
 * Uniform API error envelope used by every route.
 * Never include stack traces or internal exception messages.
 */
export const ApiError = z.object({
  /** Machine-readable error code, e.g. "unauthorized". */
  error: z.string().min(1),
  /** Human-readable explanation. */
  message: z.string().min(1),
  /** Optional hint for how the client can recover. */
  fix: z.string().min(1).optional(),
});
export type ApiError = z.infer<typeof ApiError>;
