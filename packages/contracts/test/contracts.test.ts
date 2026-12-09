import { DailyManifest, PriceQuote, effectivePrice } from '../src';

const trip = (slot: 1 | 2 | 3, destination: string) => ({
  slot,
  destination,
  destinationIata: 'SAV',
  city: 'Savannah',
  neighborhood: 'historic-district',
  neighborhoodName: 'Historic District',
  nights: 2,
  why: 'Live oaks and walkable squares.',
});
const manifest = {
  origin: 'STL',
  localDate: '2026-12-10',
  version: 1,
  publishedAt: '2026-12-10T10:00:00Z',
  runId: 'r-1',
  trips: [trip(1, 'savannah-ga'), trip(2, 'denver-co'), trip(3, 'new-orleans-la')],
};

describe('DailyManifest', () => {
  it('accepts three distinct destinations in slots 1-3', () => {
    expect(DailyManifest.safeParse(manifest).success).toBe(true);
  });
  it('rejects a repeated destination', () => {
    const bad = { ...manifest, trips: [trip(1, 'a'), trip(2, 'a'), trip(3, 'b')] };
    expect(DailyManifest.safeParse(bad).success).toBe(false);
  });
  it('rejects fewer than three trips', () => {
    expect(DailyManifest.safeParse({ ...manifest, trips: manifest.trips.slice(0, 2) }).success).toBe(false);
  });
});

describe('PriceQuote', () => {
  const live = {
    state: 'live',
    total: 612,
    source: 'fake',
    includes: 'Flight + 2 nights',
    checkedAt: '2026-12-10T15:00:00Z',
    expiresAt: '2026-12-10T16:00:00Z',
  } as const;
  it('rejects an estimate whose low is above its high', () => {
    expect(
      PriceQuote.safeParse({
        state: 'estimate',
        low: 700,
        high: 500,
        basis: 'x',
        source: 'x',
        includes: 'x',
        checkedAt: '2026-12-10T15:00:00Z',
      }).success,
    ).toBe(false);
  });
  it('downgrades an expired live quote to unavailable', () => {
    expect(effectivePrice(live, new Date('2026-12-10T17:00:00Z')).state).toBe('unavailable');
    expect(effectivePrice(live, new Date('2026-12-10T15:30:00Z')).state).toBe('live');
  });
  it('requires provenance on a live quote', () => {
    expect(PriceQuote.safeParse({ state: 'live', total: 612 }).success).toBe(false);
  });
});
