import { Notice } from '@concourse/ui';

/** Shell placeholder. Daily rotation board is spec 021. */
export default function RotationPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <span className="label" style={{ color: 'var(--ink-muted)' }}>
        Daily rotation
      </span>
      <h1 className="title" style={{ margin: 0 }}>
        Tower
      </h1>
      <Notice title="Not built yet.">
        This is the protected shell. The rotation board is spec 021; the review queue is spec 013. Designs: TowerRotation and TowerReview
        (shell only).
      </Notice>
    </div>
  );
}
