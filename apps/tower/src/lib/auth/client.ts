import { createStubAuthClient } from './stub';
import { createSupabaseAuthClient } from './supabase';
import type { AuthClient } from './types';

/**
 * Stub when `NEXT_PUBLIC_TOWER_AUTH_MODE=stub` (e2e / local without hosted Auth).
 * Otherwise live Supabase. Hosted admin accounts and roles are Patrick-only (Escalate).
 */
export function createAuthClient(): AuthClient {
  if (process.env.NEXT_PUBLIC_TOWER_AUTH_MODE === 'stub') {
    return createStubAuthClient();
  }
  return createSupabaseAuthClient();
}
