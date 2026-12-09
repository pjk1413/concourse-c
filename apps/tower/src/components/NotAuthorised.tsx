'use client';

import { useAuth } from '@/lib/auth/AuthProvider';
import { Button, Notice } from '@concourse/ui';

/** Non-admin signed-in accounts see this and no Tower data. */
export function NotAuthorised() {
  const { session, signOut } = useAuth();

  return (
    <div className="tower-auth">
      <div className="tower-auth-card">
        <Notice tone="danger" title="Not authorised">
          {session?.email ? `${session.email} is signed in but is not a Tower admin.` : 'This account cannot use Tower.'} No admin data is
          loaded.
        </Notice>
        <Button variant="primary" onClick={() => void signOut()}>
          Sign out
        </Button>
      </div>
    </div>
  );
}
