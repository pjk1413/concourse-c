import { Notice } from '@concourse/ui';

/** Shell placeholder. Review queue is spec 013. */
export default function ReviewPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <span className="label" style={{ color: 'var(--ink-muted)' }}>
        Review queue
      </span>
      <h1 className="title" style={{ margin: 0 }}>
        Review
      </h1>
      <Notice title="Not built yet.">Research review is spec 013.</Notice>
    </div>
  );
}
