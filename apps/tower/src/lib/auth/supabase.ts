import { type SupabaseClient, createClient } from '@supabase/supabase-js';
import type { AuthClient, TotpEnrolment, TowerSession } from './types';

function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`${name} is required for live Tower auth. Use NEXT_PUBLIC_TOWER_AUTH_MODE=stub for local/e2e.`);
  return v;
}

function roleFromUser(user: { app_metadata?: Record<string, unknown> } | null): string | null {
  const role = user?.app_metadata?.role;
  return typeof role === 'string' ? role : null;
}

async function buildSession(client: SupabaseClient): Promise<TowerSession | null> {
  const { data: sessionData, error: sessionError } = await client.auth.getSession();
  if (sessionError) throw sessionError;
  const session = sessionData.session;
  if (!session?.user) return null;

  const { data: aalData, error: aalError } = await client.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aalError) throw aalError;
  const current = aalData.currentLevel === 'aal2' ? 'aal2' : 'aal1';

  const { data: factorsData, error: factorsError } = await client.auth.mfa.listFactors();
  if (factorsError) throw factorsError;
  const verified = (factorsData.totp ?? []).filter((f) => f.status === 'verified');
  const factor = verified[0] ?? null;

  return {
    accessToken: session.access_token,
    email: session.user.email ?? '',
    role: roleFromUser(session.user),
    aal: current,
    totpEnrolled: verified.length > 0,
    totpFactorId: factor?.id ?? null,
  };
}

/** Live Supabase Auth: email password + TOTP MFA. Never creates accounts or roles here. */
export function createSupabaseAuthClient(): AuthClient {
  const url = requireEnv('NEXT_PUBLIC_SUPABASE_URL');
  const anon = requireEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY');
  const client = createClient(url, anon, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });

  return {
    getSession: () => buildSession(client),
    async signInWithPassword(email, password) {
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw error;
    },
    async signOut() {
      const { error } = await client.auth.signOut();
      if (error) throw error;
    },
    async enrollTotp(): Promise<TotpEnrolment> {
      const { data, error } = await client.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Tower' });
      if (error) throw error;
      return {
        factorId: data.id,
        qrCode: data.totp.qr_code,
        secret: data.totp.secret,
      };
    },
    async verifyEnrolment(factorId, code) {
      const challenge = await client.auth.mfa.challenge({ factorId });
      if (challenge.error) throw challenge.error;
      const { error } = await client.auth.mfa.verify({
        factorId,
        challengeId: challenge.data.id,
        code,
      });
      if (error) throw error;
    },
    async challengeAndVerify(factorId, code) {
      const challenge = await client.auth.mfa.challenge({ factorId });
      if (challenge.error) throw challenge.error;
      const { error } = await client.auth.mfa.verify({
        factorId,
        challengeId: challenge.data.id,
        code,
      });
      if (error) throw error;
    },
    onAuthStateChange(cb) {
      const { data } = client.auth.onAuthStateChange(() => {
        cb();
      });
      return () => data.subscription.unsubscribe();
    },
  };
}
