'use client';
import { fetchOrigins } from '@/lib/api';
import type { Origin } from '@concourse/contracts';
import { Button, Field, Notice, SegmentedControl, SplitFlap } from '@concourse/ui';
import { useEffect, useState } from 'react';

/**
 * Hello-world slice for the harness: departure form fed by GET /v1/origins.
 * The real Today screen is spec 022-web-today (design: "02 · Today's three").
 */
export default function Home() {
  const [origins, setOrigins] = useState<Origin[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [party, setParty] = useState<'1' | '2'>('2');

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
      <SplitFlap text="WHERE TO?" size="lg" animate label="Where to?" />
      <div className="stack">
        <h1 className="title" style={{ margin: 0 }}>
          Three trips. Pick one.
        </h1>
        <p className="body muted">Tell us where you fly from. Every morning we post three short getaways from your airport.</p>
      </div>
      {error && (
        <Notice tone="danger" title="Couldn't load airports.">
          Is the API running? Start it with pnpm --filter @concourse/api dev.
        </Notice>
      )}
      <form className="stack" aria-label="Your departure" onSubmit={(e) => e.preventDefault()}>
        <Field
          label="Flying from"
          options={(origins ?? []).map((o) => ({ value: o.iata, label: `${o.city} (${o.iata})` }))}
          data-testid="origin-select"
        />
        <SegmentedControl
          label="Travelers"
          value={party}
          options={[
            { value: '1', label: '1 adult' },
            { value: '2', label: '2 adults' },
          ]}
          onChange={setParty}
        />
        <Button variant="primary" size="lg" block disabled>
          Show my three
        </Button>
      </form>
    </main>
  );
}
