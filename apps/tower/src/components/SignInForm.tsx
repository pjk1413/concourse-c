'use client';

import { useAuth } from '@/lib/auth/AuthProvider';
import { DEFAULT_THEME, applyTheme, readTheme } from '@/lib/theme';
import { Button, Field, Notice, type Theme, ThemeToggle } from '@concourse/ui';
import { useEffect, useState } from 'react';

export function SignInForm() {
  const { signIn, error, clearError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [theme, setTheme] = useState<Theme>(DEFAULT_THEME);

  useEffect(() => setTheme(readTheme()), []);

  return (
    <div className="tower-auth">
      <div className="tower-auth-theme">
        <ThemeToggle
          theme={theme}
          onChange={(t) => {
            applyTheme(t);
            setTheme(t);
          }}
        />
      </div>
      <form
        className="tower-auth-card"
        onSubmit={(e) => {
          e.preventDefault();
          clearError();
          setBusy(true);
          void signIn(email, password).finally(() => setBusy(false));
        }}
      >
        <div className="tower-brand tower-auth-brand">
          <span className="cc-wordmark-gate" aria-hidden="true">
            C
          </span>
          <span className="body-strong">Tower</span>
        </div>
        <h1 className="title" style={{ margin: 0 }}>
          Sign in
        </h1>
        <p className="body-s" style={{ margin: 0, color: 'var(--ink-muted)' }}>
          Administrators need email, password, and authenticator MFA.
        </p>
        <Field label="Email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Field
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && (
          <Notice tone="danger" title="Sign-in failed.">
            {error}
          </Notice>
        )}
        <Button type="submit" variant="primary" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </div>
  );
}
