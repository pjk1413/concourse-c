import * as React from 'react';

export interface PartnerLinkProps {
  kind: 'Flights' | 'Hotel' | 'Flight + hotel' | 'Activity' | 'Car';
  partner: string;
  /** What carries over, e.g. "Dates and 2 adults filled in". */
  note?: string;
  /** Always a server-controlled /out/:linkId URL, never a raw partner URL. */
  href: string;
}

export function PartnerLink({ kind, partner, note, href }: PartnerLinkProps) {
  return (
    <a className="cc-partner" href={href} rel="noreferrer sponsored noopener" target="_blank">
      <span>
        <span className="cc-partner-kind">{kind}</span>
        <br />
        <span className="cc-partner-name">{partner}</span>
        {note && (
          <>
            <br />
            <span className="cc-partner-note">{note}</span>
          </>
        )}
      </span>
      <span className="cc-partner-go">Open ↗</span>
    </a>
  );
}
