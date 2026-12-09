import { Notice } from '@concourse/ui';

export default function OriginsPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <h1 className="title" style={{ margin: 0 }}>
        Origins
      </h1>
      <Notice title="Not built yet.">Origins admin is a later Tower spec.</Notice>
    </div>
  );
}
