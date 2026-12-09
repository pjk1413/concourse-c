'use client';

import { useAuth } from '@/lib/auth/AuthProvider';
import { Button, Field, Notice } from '@concourse/ui';
import { useEffect, useState } from 'react';

/** Signed-in tower_admin without MFA sees only this screen — no shell, no data. */
export function MfaEnrolment() {
  const { enrollTotp, verifyEnrolment, signOut, error, clearError } = useAuth();
  const [factorId, setFactorId] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [bootError, setBootError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const enrolment = await enrollTotp();
        if (cancelled) return;
        setFactorId(enrolment.factorId);
        setSecret(enrolment.secret);
        setQrCode(enrolment.qrCode);
      } catch (e) {
        if (!cancelled) setBootError(e instanceof Error ? e.message : 'Could not start MFA enrolment');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [enrollTotp]);

  return (
    <div className="tower-auth">
      <form
        className="tower-auth-card"
        onSubmit={(e) => {
          e.preventDefault();
          if (!factorId) return;
          clearError();
          setBusy(true);
          void verifyEnrolment(factorId, code).finally(() => setBusy(false));
        }}
      >
        <span className="label" style={{ color: 'var(--ink-muted)' }}>
          Multi-factor authentication
        </span>
        <h1 className="title" style={{ margin: 0 }}>
          Set up authenticator
        </h1>
        <p className="body-s" style={{ margin: 0, color: 'var(--ink-muted)' }}>
          Tower requires TOTP MFA before any admin screen. Scan the code in your authenticator app, then enter a 6-digit code.
        </p>
        {bootError && (
          <Notice tone="danger" title="Enrolment unavailable.">
            {bootError}
          </Notice>
        )}
        {qrCode?.startsWith('data:') && <img src={qrCode} alt="Authenticator QR code" width={180} height={180} />}
        {secret && (
          <p className="mono-s" style={{ margin: 0 }}>
            Secret: <span data-testid="mfa-secret">{secret}</span>
          </p>
        )}
        <Field
          label="Authenticator code"
          inputMode="numeric"
          autoComplete="one-time-code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          required
        />
        {error && (
          <Notice tone="danger" title="Could not verify.">
            {error}
          </Notice>
        )}
        <Button type="submit" variant="primary" disabled={busy || !factorId}>
          {busy ? 'Verifying…' : 'Verify and continue'}
        </Button>
        <Button variant="ghost" onClick={() => void signOut()}>
          Sign out
        </Button>
      </form>
    </div>
  );
}
