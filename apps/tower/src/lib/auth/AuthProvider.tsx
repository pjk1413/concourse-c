'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createAuthClient } from './client';
import type { AuthClient, GateView, TotpEnrolment, TowerSession } from './types';
import { resolveGate } from './types';

type AuthContextValue = {
  view: GateView;
  session: TowerSession | null;
  error: string | null;
  clearError: () => void;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  enrollTotp: () => Promise<TotpEnrolment>;
  verifyEnrolment: (factorId: string, code: string) => Promise<void>;
  challengeAndVerify: (factorId: string, code: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function errMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return 'Something went wrong';
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const client = useMemo<AuthClient>(() => createAuthClient(), []);
  const [session, setSession] = useState<TowerSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const next = await client.getSession();
      setSession(next);
      setError(null);
    } catch (e) {
      setError(errMessage(e));
      setSession(null);
    } finally {
      setLoading(false);
    }
  }, [client]);

  useEffect(() => {
    void refresh();
    return client.onAuthStateChange(() => {
      void refresh();
    });
  }, [client, refresh]);

  const clearError = useCallback(() => setError(null), []);

  const signIn = useCallback(
    async (email: string, password: string) => {
      setError(null);
      try {
        await client.signInWithPassword(email, password);
        await refresh();
      } catch (e) {
        setError(errMessage(e));
        throw e;
      }
    },
    [client, refresh],
  );

  const signOut = useCallback(async () => {
    setError(null);
    await client.signOut();
    await refresh();
  }, [client, refresh]);

  const enrollTotp = useCallback(() => client.enrollTotp(), [client]);

  const verifyEnrolment = useCallback(
    async (factorId: string, code: string) => {
      setError(null);
      try {
        await client.verifyEnrolment(factorId, code);
        await refresh();
      } catch (e) {
        setError(errMessage(e));
        throw e;
      }
    },
    [client, refresh],
  );

  const challengeAndVerify = useCallback(
    async (factorId: string, code: string) => {
      setError(null);
      try {
        await client.challengeAndVerify(factorId, code);
        await refresh();
      } catch (e) {
        setError(errMessage(e));
        throw e;
      }
    },
    [client, refresh],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      view: loading ? 'loading' : resolveGate(session),
      session,
      error,
      clearError,
      signIn,
      signOut,
      enrollTotp,
      verifyEnrolment,
      challengeAndVerify,
    }),
    [challengeAndVerify, clearError, enrollTotp, error, loading, session, signIn, signOut, verifyEnrolment],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
