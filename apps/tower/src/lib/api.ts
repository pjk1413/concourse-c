/** Base URL of apps/api. Static export: set at build time. */
export const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? 'http://localhost:8080';

/**
 * Admin API client: every Tower request attaches the Supabase access token.
 * Feature screens (010+) call this; the foundation only provides the helper.
 */
export async function adminFetch(path: string, accessToken: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${accessToken}`);
  if (!headers.has('Accept')) headers.set('Accept', 'application/json');
  return fetch(`${API_BASE}${path}`, { ...init, headers });
}
