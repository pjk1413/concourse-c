'use client';

import { useAuth } from '@/lib/auth/AuthProvider';
import { MfaChallenge } from './MfaChallenge';
import { MfaEnrolment } from './MfaEnrolment';
import { NotAuthorised } from './NotAuthorised';
import { SignInForm } from './SignInForm';
import { TowerShell } from './TowerShell';

/**
 * Refuse to render any page without aal2 + tower_admin.
 * MFA enrolment / challenge / not-authorised replace the shell entirely.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const { view } = useAuth();

  if (view === 'loading') {
    return (
      <div className="tower-auth">
        <p className="body-s" style={{ color: 'var(--ink-muted)' }}>
          Checking session…
        </p>
      </div>
    );
  }
  if (view === 'sign_in') return <SignInForm />;
  if (view === 'not_authorised') return <NotAuthorised />;
  if (view === 'mfa_enrol') return <MfaEnrolment />;
  if (view === 'mfa_challenge') return <MfaChallenge />;
  return <TowerShell>{children}</TowerShell>;
}
