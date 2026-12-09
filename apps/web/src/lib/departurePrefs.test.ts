import { describe, expect, it } from 'vitest';
import { defaultDeparturePrefs, nextFriSun, parseDeparturePrefs } from './departurePrefs';

describe('nextFriSun', () => {
  it('returns Friday–Sunday for a Wednesday', () => {
    // 2026-12-09 is Wednesday
    expect(nextFriSun(new Date(2026, 11, 9))).toEqual({ leave: '2026-12-11', return: '2026-12-13' });
  });

  it('keeps today when it is already Friday', () => {
    expect(nextFriSun(new Date(2026, 11, 11))).toEqual({ leave: '2026-12-11', return: '2026-12-13' });
  });

  it('rolls to next Friday after the weekend', () => {
    expect(nextFriSun(new Date(2026, 11, 12))).toEqual({ leave: '2026-12-18', return: '2026-12-20' });
  });
});

describe('parseDeparturePrefs', () => {
  it('accepts a valid payload', () => {
    expect(parseDeparturePrefs({ origin: 'MCI', leave: '2026-12-11', return: '2026-12-13', party: 1 })).toEqual({
      origin: 'MCI',
      leave: '2026-12-11',
      return: '2026-12-13',
      party: 1,
    });
  });

  it('falls back when return is not after leave', () => {
    const fallback = defaultDeparturePrefs(new Date(2026, 11, 9));
    expect(parseDeparturePrefs({ origin: 'STL', leave: '2026-12-13', return: '2026-12-11', party: 2 })).toEqual(fallback);
  });

  it('falls back on garbage', () => {
    const fallback = defaultDeparturePrefs(new Date(2026, 11, 9));
    // pin "now" via defaultDeparturePrefs only when parse fails — parse uses defaultDeparturePrefs() at call time
    const got = parseDeparturePrefs({ origin: 'nope' });
    expect(got.origin).toBe('STL');
    expect(got.party).toBe(2);
    expect(got.return > got.leave).toBe(true);
    void fallback;
  });
});
