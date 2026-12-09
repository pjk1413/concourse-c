import * as React from 'react';
import { PriceTag, type PriceTagProps } from './PriceTag';
import { SplitFlap } from './SplitFlap';

export interface TripCardProps {
  /** 1, 2 or 3 — shown as gate C1/C2/C3. */
  slot: 1 | 2 | 3;
  origin: string;
  destination: string;
  city: string;
  /** Recommended neighborhood / stay area. */
  area: string;
  nights: number;
  /** One sentence: why go now. */
  why: string;
  price: PriceTagProps;
  saved?: boolean;
  /** Link to the trip detail page. When set, "See trip" is a link (preferred: crawlable, shareable). */
  href?: string;
  onOpen?: () => void;
  onToggleSave?: () => void;
}

export function TripCard({ slot, origin, destination, city, area, nights, why, price, saved, href, onOpen, onToggleSave }: TripCardProps) {
  return (
    <article className="cc-card">
      <div className="cc-card-top">
        <span className="cc-card-gate">Gate C{slot}</span>
        <span className="cc-card-route" aria-label={`${origin} to ${destination}`}>
          <SplitFlap text={origin} />
          <span className="cc-card-arrow" aria-hidden="true">
            →
          </span>
          <SplitFlap text={destination} />
        </span>
      </div>
      <div>
        <h3 className="cc-card-city">{city}</h3>
        <p className="cc-card-area">
          Stay in {area} · {nights} nights
        </p>
      </div>
      <p className="cc-card-why">{why}</p>
      <div className="cc-card-foot">
        <PriceTag {...price} />
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="cc-save"
            aria-pressed={saved ? 'true' : 'false'}
            aria-label={saved ? `Saved ${city}` : `Save ${city}`}
            onClick={onToggleSave}
          >
            {saved ? '★' : '☆'}
          </button>
          {href ? (
            <a className="cc-btn cc-btn-primary" href={href}>
              See trip
            </a>
          ) : (
            <button type="button" className="cc-btn cc-btn-primary" onClick={onOpen}>
              See trip
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
