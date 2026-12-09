import { Notice } from '@concourse/ui';

export default function DestinationsPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <h1 className="title" style={{ margin: 0 }}>
        Destinations
      </h1>
      <Notice title="Not built yet.">Registry admin is a later Tower spec.</Notice>
    </div>
  );
}
