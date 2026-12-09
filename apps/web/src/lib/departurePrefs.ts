import { Iata, LocalDate, PartySize } from '@concourse/contracts';
import { z } from 'zod';

export const DEPARTURE_PREFS_KEY = 'cc-departure';

const DeparturePrefs = z.object({
  origin: Iata,
  leave: LocalDate,
  return: LocalDate,
  party: PartySize,
});
export type DeparturePrefs = z.infer<typeof DeparturePrefs>;

/** Format a calendar date as YYYY-MM-DD in local time. */
export function formatLocalDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Next Fri–Sun weekend from `from` (includes today when it is Friday). */
export function nextFriSun(from: Date = new Date()): { leave: string; return: string } {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const day = start.getDay(); // 0 Sun … 5 Fri
  const daysUntilFri = (5 - day + 7) % 7;
  start.setDate(start.getDate() + daysUntilFri);
  const end = new Date(start);
  end.setDate(end.getDate() + 2);
  return { leave: formatLocalDate(start), return: formatLocalDate(end) };
}

export function defaultDeparturePrefs(from: Date = new Date()): DeparturePrefs {
  const weekend = nextFriSun(from);
  return {
    origin: 'STL',
    leave: weekend.leave,
    return: weekend.return,
    party: 2,
  };
}

function isValidRange(leave: string, ret: string): boolean {
  if (ret <= leave) return false;
  const a = new Date(`${leave}T12:00:00`);
  const b = new Date(`${ret}T12:00:00`);
  const nights = Math.round((b.getTime() - a.getTime()) / 86_400_000);
  return nights >= 1 && nights <= 14;
}

/** Parse and validate stored prefs; invalid or missing → defaults. */
export function parseDeparturePrefs(raw: unknown): DeparturePrefs {
  const defaults = defaultDeparturePrefs();
  const parsed = DeparturePrefs.safeParse(raw);
  if (!parsed.success) return defaults;
  if (!isValidRange(parsed.data.leave, parsed.data.return)) return defaults;
  return parsed.data;
}

export function readDeparturePrefs(): DeparturePrefs {
  if (typeof window === 'undefined') return defaultDeparturePrefs();
  try {
    const raw = window.localStorage.getItem(DEPARTURE_PREFS_KEY);
    if (!raw) return defaultDeparturePrefs();
    return parseDeparturePrefs(JSON.parse(raw));
  } catch {
    return defaultDeparturePrefs();
  }
}

export function writeDeparturePrefs(prefs: DeparturePrefs): void {
  const next = parseDeparturePrefs(prefs);
  try {
    window.localStorage.setItem(DEPARTURE_PREFS_KEY, JSON.stringify(next));
  } catch {
    // private mode / quota — keep in-memory only
  }
}
