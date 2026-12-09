/** Authenticator assurance level from the Supabase JWT (`aal` claim). */
export type Aal = 'aal1' | 'aal2';

/** Session snapshot the Tower gate needs. Never trust the UI alone — API re-checks. */
export type TowerSession = {
  accessToken: string;
  email: string;
  /** From `app_metadata.role`. Only `tower_admin` may enter the shell. */
  role: string | null;
  aal: Aal;
  /** True when at least one verified TOTP factor exists. */
  totpEnrolled: boolean;
  /** Factor id used for challenge when enrolled but still aal1. */
  totpFactorId: string | null;
};

export type TotpEnrolment = {
  factorId: string;
  /** otpauth URI or data URL for a QR code. */
  qrCode: string;
  secret: string;
};

export type AuthClient = {
  getSession: () => Promise<TowerSession | null>;
  signInWithPassword: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  enrollTotp: () => Promise<TotpEnrolment>;
  verifyEnrolment: (factorId: string, code: string) => Promise<void>;
  challengeAndVerify: (factorId: string, code: string) => Promise<void>;
  onAuthStateChange: (cb: () => void) => () => void;
};

/** Views the AuthGate may render. */
export type GateView = 'loading' | 'sign_in' | 'not_authorised' | 'mfa_enrol' | 'mfa_challenge' | 'ready';

export const TOWER_ADMIN_ROLE = 'tower_admin';

/**
 * Pure gate: refuse every page until aal2 + tower_admin.
 * Admin without MFA → enrolment only. Non-admin → Not authorised (no data).
 */
export function resolveGate(session: TowerSession | null): Exclude<GateView, 'loading'> {
  if (!session) return 'sign_in';
  if (session.role !== TOWER_ADMIN_ROLE) return 'not_authorised';
  if (session.aal === 'aal2') return 'ready';
  if (!session.totpEnrolled) return 'mfa_enrol';
  return 'mfa_challenge';
}
