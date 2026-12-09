'use client';

import { useAuth } from '@/lib/auth/AuthProvider';
import { Button, Field, Notice } from '@concourse/ui';
import { useState } from 'react';

/** Admin with TOTP enrolled but session still aal1. */
export function MfaChallenge() {
  const { session, challengeAndVerify, signOut, error, clearError } = useAuth();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const factorId = session?.totpFactorId;

  return (
    <div className="tower-auth">
      <form
        className="tower-auth-card"
        onSubmit={(e) => {
          e.preventDefault();
          if (!factorId) return;
          clearError();
          setBusy(true);
          void challengeAndVerify(factorId, code).finally(() => setBusy(false));
        }}
      >
        <span className="label" style={{ color: 'var(--ink-muted)' }}>
          Multi-factor authentication
        </span>
        <h1 className="title" style={{ margin: 0 }}>
          Enter authenticator code
        </h1>
        <p className="body-s" style={{ margin: 0, color: 'var(--ink-muted)' }}>
          Your account has MFA. Enter a code from your authenticator to reach Tower.
        </p>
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
          {busy ? 'Verifying…' : 'Verify'}
        </Button>
        <Button variant="ghost" onClick={() => void signOut()}>
          Sign out
        </Button>
      </form>
    </div>
  );
}
