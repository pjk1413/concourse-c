import * as React from 'react';
import { Badge } from './Badge';
import { Button } from './Button';

export interface ReviewRowProps {
  /** e.g. "Neighborhood", "Restaurant", "Daily trio". */
  kind: string;
  subject: string;
  /** Source and retrieval, e.g. "visitdenver.com · fetched 06:12 UTC". */
  source: string;
  confidence: number;
  before?: string;
  after?: string;
  onApprove?: () => void;
  onReject?: () => void;
}

export function ReviewRow({ kind, subject, source, confidence, before, after, onApprove, onReject }: ReviewRowProps) {
  return (
    <div className="cc-review">
      <div>
        <Badge tone="amber">{kind}</Badge>
        <p className="cc-review-title" style={{ marginTop: 8 }}>
          {subject}
        </p>
        <p className="cc-review-meta">
          {source} · confidence {Math.round(confidence * 100)}%
        </p>
      </div>
      <div className="cc-review-actions">
        <Button variant="secondary" onClick={onReject}>
          Reject
        </Button>
        <Button variant="primary" onClick={onApprove}>
          Approve
        </Button>
      </div>
      {(before || after) && (
        <div className="cc-review-diff">
          {before && <del>{before}</del>}
          {before && after && <br />}
          {after && <ins>{after}</ins>}
        </div>
      )}
    </div>
  );
}
