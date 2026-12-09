import { Notice } from '@concourse/ui';

export default function JobsPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <h1 className="title" style={{ margin: 0 }}>
        Jobs and worker
      </h1>
      <Notice title="Not built yet.">Worker status is a later Tower spec.</Notice>
    </div>
  );
}
