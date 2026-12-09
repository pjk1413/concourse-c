import { type SupabaseClient, createClient } from '@supabase/supabase-js';
import type { Config } from './config';

export type ServiceClient = SupabaseClient;

/** Service-role client for server-side reads/writes. Never expose this key to browsers. */
export function createServiceClient(config: Config): ServiceClient {
  if (!config.SUPABASE_URL || !config.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('DATA_SOURCE=supabase needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  }
  return createClient(config.SUPABASE_URL, config.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
