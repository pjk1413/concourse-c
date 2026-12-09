import { EmptyNotice } from '@/components/PageStates';

/** My Trips shell. Signed-in lists land in spec 031. */
export default function TripsPage() {
  return (
    <main className="page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 'var(--space-3)' }}>
        <h1 className="title" style={{ margin: 0 }}>
          My Trips
        </h1>
      </div>
      <EmptyNotice title="No trips here yet.">
        Browse Today's three without an account. Sign in later to keep saved trips on every device.
      </EmptyNotice>
      <p className="body-s muted">
        <a href="/signin/">Sign in</a> when you're ready — browsing never requires it.
      </p>
    </main>
  );
}
