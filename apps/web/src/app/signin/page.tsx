import { EmptyNotice } from '@/components/PageStates';
import { Button, Field } from '@concourse/ui';

/**
 * Sign-in shell only. Real auth (Google / email code) is escalate territory — spec 030.
 * Layout mirrors design 05 so later work fills the form, not the route.
 */
export default function SignInPage() {
  return (
    <main className="page">
      <div className="stack">
        <h1 className="title" style={{ margin: 0 }}>
          Keep it on every device
        </h1>
        <p className="body muted" style={{ margin: 0 }}>
          A free account keeps your saved trips, bookings and budget in one place. No password.
        </p>
      </div>
      <EmptyNotice title="Sign-in isn't connected yet.">
        Auth wires up in a later wave. You can keep browsing Today's three without an account.
      </EmptyNotice>
      <fieldset className="stack signin-fields">
        <legend className="sr-only">Sign in</legend>
        <Field label="Email" type="email" name="email" placeholder="you@example.com" hint="We'll email you a 6-digit code." disabled />
        <Button variant="primary" size="lg" block disabled>
          Email me a code
        </Button>
      </fieldset>
      <p className="body-s muted" style={{ textAlign: 'center' }}>
        <a href="/">Not now, keep browsing</a>
      </p>
    </main>
  );
}
