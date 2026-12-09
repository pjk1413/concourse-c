'use client';

import { DepartureBoard } from '@/components/DepartureBoard';
import { DepartureForm } from '@/components/DepartureForm';
import { EmptyNotice } from '@/components/PageStates';
import { fetchOrigins } from '@/lib/api';
import type { Origin } from '@concourse/contracts';
import { useEffect, useState } from 'react';

/**
 * Web foundation home: design 01 (Main) on small screens, design 08 layout shell on desktop.
 * Real Today cards are spec 022.
 */
export default function Home() {
  const [origins, setOrigins] = useState<Origin[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const ctl = new AbortController();
    fetchOrigins(ctl.signal)
      .then(setOrigins)
      .catch((e: unknown) => {
        if (!ctl.signal.aborted) setError(String(e));
      });
    return () => ctl.abort();
  }, []);

  return (
    <main className="page">
      <div className="today-hero">
        <div className="today-copy stack">
          <div className="mobile-only">
            <DepartureBoard mode="teaser" />
          </div>
          <span className="label desktop-only amber-label">Departures</span>
          <div className="stack-tight">
            <h1 className="title home-title" style={{ margin: 0 }}>
              Three trips. Pick one.
            </h1>
            <p className="body muted" style={{ margin: 0, maxWidth: '46ch' }}>
              Tell us where you fly from. Every morning we post three short getaways from your airport, each with a neighborhood to stay in
              and an honest price.
            </p>
          </div>
          <DepartureForm origins={origins} error={error} />
        </div>
        <div className="desktop-only today-board">
          <DepartureBoard mode="table" />
        </div>
      </div>

      <section className="trip-grid desktop-only" aria-label="Today's three">
        <EmptyNotice title="Today's three aren't here yet.">
          This layout is ready for the daily board. Spec 022 fills in the TripCards.
        </EmptyNotice>
        <EmptyNotice title="Slot 2">Waiting on published picks.</EmptyNotice>
        <EmptyNotice title="Slot 3">Waiting on published picks.</EmptyNotice>
      </section>

      <ul className="foot-notes body-s muted mobile-only-block">
        <li>No account needed to look around.</li>
        <li>We never take payment. You book with the partner you choose.</li>
        <li>New board every morning, 6 AM your time.</li>
      </ul>

      <section className="notice-grid desktop-only" aria-label="About today's picks">
        <EmptyNotice title="Why these three?">An editor picks them from the destination library. Nobody pays to be here.</EmptyNotice>
        <EmptyNotice title="We earn a commission.">
          Partners pay us when you book through our links. It never changes your price or which three you see.
        </EmptyNotice>
      </section>
    </main>
  );
}
