import { SplitFlap } from '@concourse/ui';

/** Departure-board chrome from design 01 / 08. Real rows arrive in spec 022. */
export function DepartureBoard({ mode }: { mode: 'teaser' | 'table' }) {
  if (mode === 'table') {
    return (
      <table className="board-panel board-table" aria-label="Today's departure board" aria-busy="true">
        <thead>
          <tr className="board-head">
            <th scope="col" className="label muted">
              Gate
            </th>
            <th scope="col" className="label muted">
              To
            </th>
            <th scope="col" className="label muted">
              City
            </th>
            <th scope="col" className="label muted board-total">
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {(['C1', 'C2', 'C3'] as const).map((gate) => (
            <tr className="board-row" key={gate}>
              <td>
                <SplitFlap text={gate} />
              </td>
              <td>
                <SplitFlap text="· · ·" length={6} label="Hidden until you pick an airport" />
              </td>
              <td className="body-strong board-city">—</td>
              <td className="mono-s board-total">—</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  return (
    <section className="board-panel" aria-label="Departure board">
      <div className="board-meta">
        <span className="label muted">Departures · Today</span>
        <span className="mono-s muted">Concourse C</span>
      </div>
      <SplitFlap text="WHERE TO?" size="lg" animate label="Where to?" />
      <div className="stack-tight">
        {(['C1', 'C2', 'C3'] as const).map((gate) => (
          <div className="board-teaser-row" key={gate}>
            <SplitFlap text={gate} />
            <SplitFlap text="· · ·" length={6} label="Hidden until you pick an airport" />
          </div>
        ))}
      </div>
    </section>
  );
}
