'use client';

import { type DeparturePrefs, readDeparturePrefs, writeDeparturePrefs } from '@/lib/departurePrefs';
import type { Origin } from '@concourse/contracts';
import { Button, Field, SegmentedControl } from '@concourse/ui';
import { useEffect, useState } from 'react';
import { ErrorNotice, LoadingNotice } from './PageStates';

type PartyOpt = '1' | '2';

export function DepartureForm({
  origins,
  error,
}: {
  origins: Origin[] | null;
  error: string | null;
}) {
  const [prefs, setPrefs] = useState<DeparturePrefs | null>(null);

  useEffect(() => {
    setPrefs(readDeparturePrefs());
  }, []);

  function commit(next: DeparturePrefs) {
    setPrefs(next);
    writeDeparturePrefs(next);
  }

  if (!prefs) {
    return <LoadingNotice title="Loading your dates…" />;
  }

  const party: PartyOpt = prefs.party === 1 ? '1' : '2';

  return (
    <form
      className="departure-form"
      aria-label="Your departure"
      onSubmit={(e) => e.preventDefault()}
      onChange={(e) => {
        const t = e.target;
        if (!(t instanceof HTMLSelectElement)) return;
        const value = t.value;
        if (/^[A-Z]{3}$/.test(value)) commit({ ...prefs, origin: value });
      }}
    >
      {error && (
        <ErrorNotice title="Couldn't load airports.">Is the API running? Start it with pnpm --filter @concourse/api dev.</ErrorNotice>
      )}
      {!error && !origins && <LoadingNotice title="Loading airports…" />}
      {origins && (
        <Field
          key={`origin-${prefs.origin}-${origins.length}`}
          label="Flying from"
          options={origins.map((o) => ({ value: o.iata, label: `${o.city} (${o.iata})` }))}
          defaultValue={prefs.origin}
          data-testid="origin-select"
        />
      )}
      <div className="date-pair">
        <Field label="Leave" type="date" name="leave" value={prefs.leave} onChange={(e) => commit({ ...prefs, leave: e.target.value })} />
        <Field
          label="Return"
          type="date"
          name="return"
          value={prefs.return}
          onChange={(e) => commit({ ...prefs, return: e.target.value })}
        />
      </div>
      <SegmentedControl
        label="Travelers"
        value={party}
        options={[
          { value: '1', label: '1 adult' },
          { value: '2', label: '2 adults' },
        ]}
        onChange={(v) => commit({ ...prefs, party: v === '1' ? 1 : 2 })}
      />
      <p className="body-s muted departure-hint">2 or 3 nights work best. One room, queen bed or larger.</p>
      <Button className="departure-cta" variant="primary" size="lg" block disabled>
        Show my three
      </Button>
    </form>
  );
}
