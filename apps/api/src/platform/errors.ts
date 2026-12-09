import type { ApiError } from '@concourse/contracts';
import { ApiError as ApiErrorSchema } from '@concourse/contracts';
import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';

/** Thrown (or returned) by routes and middleware; always serializes to ApiError. */
export class AppError extends Error {
  readonly status: ContentfulStatusCode;
  readonly body: ApiError;

  constructor(status: ContentfulStatusCode, body: ApiError) {
    super(body.message);
    this.name = 'AppError';
    this.status = status;
    this.body = ApiErrorSchema.parse(body);
  }
}

export function unauthorized(message = 'Authentication required', fix?: string): AppError {
  return new AppError(401, { error: 'unauthorized', message, ...(fix ? { fix } : {}) });
}

export function forbidden(message = 'Forbidden', fix?: string): AppError {
  return new AppError(403, { error: 'forbidden', message, ...(fix ? { fix } : {}) });
}

export function rateLimited(message = 'Too many requests', fix = 'Retry after a minute'): AppError {
  return new AppError(429, { error: 'rate_limited', message, fix });
}

export function internalError(message = 'Something went wrong'): AppError {
  return new AppError(500, { error: 'internal', message });
}

/** Map any thrown value to an ApiError response. Never includes stack traces. */
export function toErrorResponse(err: unknown): { status: ContentfulStatusCode; body: ApiError } {
  if (err instanceof AppError) {
    return { status: err.status, body: err.body };
  }
  return { status: 500, body: { error: 'internal', message: 'Something went wrong' } };
}

export function jsonError(c: Context, err: unknown) {
  const { status, body } = toErrorResponse(err);
  return c.json(body, status);
}
