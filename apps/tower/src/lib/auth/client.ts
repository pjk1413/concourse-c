import { createStubAuthClient } from './stub';
import { createSupabaseAuthClient } from './supabase';
import type { AuthClient } from './types';

/**
 * Live Supabase only when URL + anon key are set and mode is not explicitly `stub`.
 * Otherwise stub — CI static export and local/e2e have no hosted Auth secrets.
 * Hosted admin accounts and roles remain Patrick-only (Escalate).
 */
export function useLiveAuth(): boolean {
  if (process.env.NEXT_PUBLIC_TOWER_AUTH_MODE === 'stub') return false;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(url && anon);
}

export function createAuthClient(): AuthClient {
  if (!useLiveAuth()) return createStubAuthClient();
  return createSupabaseAuthClient();
}
