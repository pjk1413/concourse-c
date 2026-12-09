import type { AuthClient, TotpEnrolment, TowerSession } from './types';
import { TOWER_ADMIN_ROLE } from './types';

/** localStorage key Playwright (and local stub mode) set before load. */
export const STUB_SCENARIO_KEY = 'tower-auth-scenario';

export type StubScenario = 'signed-out' | 'admin-no-mfa' | 'non-admin' | 'admin-ready' | 'admin-challenge';

const listeners = new Set<() => void>();

function readScenario(): StubScenario {
  if (typeof window === 'undefined') return 'signed-out';
  const raw = window.localStorage.getItem(STUB_SCENARIO_KEY);
  if (raw === 'admin-no-mfa' || raw === 'non-admin' || raw === 'admin-ready' || raw === 'admin-challenge' || raw === 'signed-out') {
    return raw;
  }
  return 'signed-out';
}

function notify() {
  for (const cb of listeners) cb();
}

function sessionFor(scenario: StubScenario): TowerSession | null {
  switch (scenario) {
    case 'signed-out':
      return null;
    case 'admin-no-mfa':
      return {
        accessToken: 'stub-admin-no-mfa',
        email: 'admin@example.com',
        role: TOWER_ADMIN_ROLE,
        aal: 'aal1',
        totpEnrolled: false,
        totpFactorId: null,
      };
    case 'admin-challenge':
      return {
        accessToken: 'stub-admin-challenge',
        email: 'admin@example.com',
        role: TOWER_ADMIN_ROLE,
        aal: 'aal1',
        totpEnrolled: true,
        totpFactorId: 'factor-stub',
      };
    case 'admin-ready':
      return {
        accessToken: 'stub-admin-ready',
        email: 'admin@example.com',
        role: TOWER_ADMIN_ROLE,
        aal: 'aal2',
        totpEnrolled: true,
        totpFactorId: 'factor-stub',
      };
    case 'non-admin':
      return {
        accessToken: 'stub-traveler',
        email: 'traveler@example.com',
        role: 'traveler',
        aal: 'aal1',
        totpEnrolled: false,
        totpFactorId: null,
      };
  }
}

/** In-memory stub for e2e and local UI work without a hosted Supabase project. */
export function createStubAuthClient(): AuthClient {
  let enrolment: TotpEnrolment | null = null;

  return {
    async getSession() {
      return sessionFor(readScenario());
    },
    async signInWithPassword(email, _password) {
      const next: StubScenario = email.includes('admin') ? 'admin-no-mfa' : 'non-admin';
      window.localStorage.setItem(STUB_SCENARIO_KEY, next);
      notify();
    },
    async signOut() {
      window.localStorage.setItem(STUB_SCENARIO_KEY, 'signed-out');
      enrolment = null;
      notify();
    },
    async enrollTotp() {
      enrolment = {
        factorId: 'factor-stub-new',
        qrCode: 'otpauth://totp/Concourse%20C%20Tower:admin@example.com?secret=STUBSECRET&issuer=Concourse%20C%20Tower',
        secret: 'STUBSECRET',
      };
      return enrolment;
    },
    async verifyEnrolment(factorId, code) {
      if (code !== '123456') throw new Error('Invalid authenticator code');
      if (!enrolment || enrolment.factorId !== factorId) throw new Error('No enrolment in progress');
      window.localStorage.setItem(STUB_SCENARIO_KEY, 'admin-ready');
      notify();
    },
    async challengeAndVerify(factorId, code) {
      if (code !== '123456') throw new Error('Invalid authenticator code');
      if (factorId !== 'factor-stub' && factorId !== 'factor-stub-new') throw new Error('Unknown factor');
      window.localStorage.setItem(STUB_SCENARIO_KEY, 'admin-ready');
      notify();
    },
    onAuthStateChange(cb) {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
  };
}
