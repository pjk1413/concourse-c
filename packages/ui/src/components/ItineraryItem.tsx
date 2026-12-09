import * as React from 'react';
import { Badge } from './Badge';

export type ItemStatus = 'saved' | 'clicked' | 'booked' | 'partner-confirmed' | 'canceled';

export interface ItineraryItemProps {
  time?: string;
  title: string;
  detail?: string;
  status: ItemStatus;
  /** Whole dollars, planned or recorded. */
  amount?: number;
}

const label: Record<ItemStatus, [string, 'neutral' | 'amber' | 'live' | 'sky' | 'danger']> = {
  saved: ['Idea', 'neutral'],
  clicked: ['Opened partner', 'sky'],
  booked: ['You booked', 'amber'],
  'partner-confirmed': ['Partner confirmed', 'live'],
  canceled: ['Canceled', 'danger'],
};

export function ItineraryItem({ time, title, detail, status, amount }: ItineraryItemProps) {
  const [text, tone] = label[status];
  return (
    <div className="cc-item">
      <span className="cc-item-time">{time ?? '—'}</span>
      <div>
        <p className="cc-item-title">{title}</p>
        {detail && <p className="cc-item-detail">{detail}</p>}
        <div style={{ marginTop: 6 }}>
          <Badge tone={tone}>{text}</Badge>
        </div>
      </div>
      <span className="cc-item-amount">{amount !== undefined ? `$${amount.toLocaleString('en-US')}` : ''}</span>
    </div>
  );
}
