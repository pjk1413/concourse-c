import { describe, expect, it } from 'vitest';
import { type TowerSession, resolveGate } from './types';

function session(partial: Partial<TowerSession>): TowerSession {
  return {
    accessToken: 't',
    email: 'a@example.com',
    role: null,
    aal: 'aal1',
    totpEnrolled: false,
    totpFactorId: null,
    ...partial,
  };
}

describe('resolveGate', () => {
  it('sends signed-out users to sign-in', () => {
    expect(resolveGate(null)).toBe('sign_in');
  });

  it('blocks non-admins with Not authorised', () => {
    expect(resolveGate(session({ role: 'traveler' }))).toBe('not_authorised');
    expect(resolveGate(session({ role: null, aal: 'aal2', totpEnrolled: true }))).toBe('not_authorised');
  });

  it('shows MFA enrolment for admins without TOTP', () => {
    expect(resolveGate(session({ role: 'tower_admin', aal: 'aal1', totpEnrolled: false }))).toBe('mfa_enrol');
  });

  it('challenges admins who enrolled but are still aal1', () => {
    expect(resolveGate(session({ role: 'tower_admin', aal: 'aal1', totpEnrolled: true, totpFactorId: 'f1' }))).toBe('mfa_challenge');
  });

  it('opens the shell only for aal2 tower_admin', () => {
    expect(resolveGate(session({ role: 'tower_admin', aal: 'aal2', totpEnrolled: true, totpFactorId: 'f1' }))).toBe('ready');
  });
});
