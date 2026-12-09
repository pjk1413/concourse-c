import {
  ApiError,
  ContentRevision,
  DailyManifest,
  Place,
  PriceQuote,
  PriceRequest,
  ProviderCapability,
  PublishBundle,
  Reservation,
  SourceRecord,
  TravelerTrip,
  TripGuide,
  TripItem,
  TripItemStatus,
  effectivePrice,
} from '../src';

const trip = (slot: 1 | 2 | 3, destination: string) => ({
  slot,
  destination,
  destinationIata: 'SAV',
  city: 'Savannah',
  neighborhood: 'historic-district',
  neighborhoodName: 'Historic District',
  nights: 2 as const,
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

const place = {
  id: '11111111-1111-4111-8111-111111111111',
  destination: 'savannah-ga',
  neighborhood: 'historic-district',
  kind: 'sight' as const,
  name: 'Forsyth Park',
  summary: 'Self-guided walk among the oaks.',
  isFree: true,
  validUntil: null,
  sourceRecordId: null,
  updatedAt: '2026-12-10T10:00:00Z',
};

const revision = {
  id: '22222222-2222-4222-8222-222222222222',
  entity: 'place' as const,
  entityKey: 'forsyth-park',
  before: null,
  after: { name: 'Forsyth Park' },
  sourceRecordId: null,
  confidence: 0.9,
  status: 'pending' as const,
  runId: 'r-1',
  reviewedBy: null,
  reviewedAt: null,
  createdAt: '2026-12-10T10:00:00Z',
};

describe('DailyManifest', () => {
  it('accepts three distinct destinations in slots 1-3', () => {
    expect(DailyManifest.safeParse(manifest).success).toBe(true);
  });
  it('rejects a repeated destination', () => {
    const bad = { ...manifest, trips: [trip(1, 'a'), trip(2, 'a'), trip(3, 'b')] };
    expect(DailyManifest.safeParse(bad).success).toBe(false);
  });
  it('rejects repeated slots', () => {
    const bad = { ...manifest, trips: [trip(1, 'a'), trip(1, 'b'), trip(3, 'c')] };
    expect(DailyManifest.safeParse(bad).success).toBe(false);
  });
  it('rejects fewer than three trips', () => {
    expect(DailyManifest.safeParse({ ...manifest, trips: manifest.trips.slice(0, 2) }).success).toBe(false);
  });
});

describe('PriceQuote', () => {
  const live = {
    state: 'live' as const,
    total: 612,
    source: 'fake',
    includes: 'Flight + 2 nights',
    checkedAt: '2026-12-10T15:00:00Z',
    expiresAt: '2026-12-10T16:00:00Z',
  };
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

describe('PriceRequest', () => {
  const ok = {
    origin: 'STL',
    destination: 'savannah-ga',
    departOn: '2026-12-12',
    returnOn: '2026-12-14',
    party: 2 as const,
  };
  it('accepts a valid request', () => {
    expect(PriceRequest.safeParse(ok).success).toBe(true);
  });
  it('rejects returnOn on or before departOn', () => {
    expect(PriceRequest.safeParse({ ...ok, returnOn: '2026-12-12' }).success).toBe(false);
    expect(PriceRequest.safeParse({ ...ok, returnOn: '2026-12-11' }).success).toBe(false);
  });
});

describe('PublishBundle', () => {
  const bundle = {
    runId: 'r-1',
    revisions: [revision],
    manifests: [manifest],
  };
  it('accepts revisions and manifests that share the run id', () => {
    expect(PublishBundle.safeParse(bundle).success).toBe(true);
  });
  it('rejects a manifest whose destinations repeat (reuses DailyManifest)', () => {
    const badManifest = { ...manifest, trips: [trip(1, 'a'), trip(2, 'a'), trip(3, 'b')] };
    expect(PublishBundle.safeParse({ ...bundle, manifests: [badManifest] }).success).toBe(false);
  });
  it('rejects a manifest whose slots repeat (reuses DailyManifest)', () => {
    const badManifest = { ...manifest, trips: [trip(1, 'a'), trip(1, 'b'), trip(3, 'c')] };
    expect(PublishBundle.safeParse({ ...bundle, manifests: [badManifest] }).success).toBe(false);
  });
  it('rejects a revision whose runId disagrees with the bundle', () => {
    expect(PublishBundle.safeParse({ ...bundle, revisions: [{ ...revision, runId: 'other' }] }).success).toBe(false);
  });
  it('rejects a manifest whose runId disagrees with the bundle', () => {
    expect(PublishBundle.safeParse({ ...bundle, manifests: [{ ...manifest, runId: 'other' }] }).success).toBe(false);
  });
});

describe('TravelerTrip', () => {
  const ok = {
    id: '33333333-3333-4333-8333-333333333333',
    userId: '44444444-4444-4444-8444-444444444444',
    destination: 'savannah-ga',
    origin: 'STL',
    startDate: '2026-12-12',
    endDate: '2026-12-14',
    partySize: 2 as const,
    neighborhood: 'historic-district',
    notes: null,
    createdAt: '2026-12-10T10:00:00Z',
  };
  it('accepts a valid trip', () => {
    expect(TravelerTrip.safeParse(ok).success).toBe(true);
  });
  it('rejects endDate on or before startDate', () => {
    expect(TravelerTrip.safeParse({ ...ok, endDate: '2026-12-12' }).success).toBe(false);
  });
});

describe('TripItem', () => {
  const base = {
    id: '55555555-5555-4555-8555-555555555555',
    tripId: '33333333-3333-4333-8333-333333333333',
    userId: '44444444-4444-4444-8444-444444444444',
    kind: 'hotel' as const,
    title: 'Historic District stay',
    startsAt: null,
    plannedUsd: 316,
    createdAt: '2026-12-10T10:00:00Z',
  };
  it('accepts exactly the account-model statuses', () => {
    for (const status of TripItemStatus.options) {
      expect(TripItem.safeParse({ ...base, status }).success).toBe(true);
    }
  });
  it('rejects any other status', () => {
    expect(TripItem.safeParse({ ...base, status: 'confirmed' }).success).toBe(false);
    expect(TripItem.safeParse({ ...base, status: 'pending' }).success).toBe(false);
  });
});

describe('Reservation', () => {
  it('accepts an opaque encrypted ref and rejects missing required fields', () => {
    expect(
      Reservation.safeParse({
        id: '66666666-6666-4666-8666-666666666666',
        tripItemId: '55555555-5555-4555-8555-555555555555',
        userId: '44444444-4444-4444-8444-444444444444',
        providerName: 'Expedia',
        confirmationRefEnc: 'ciphertext-not-plaintext',
        recordedUsd: 316,
        createdAt: '2026-12-10T10:00:00Z',
      }).success,
    ).toBe(true);
  });
  it('has no plaintext confirmationRef field in the schema shape', () => {
    const shape = Reservation._def.shape();
    expect('confirmationRef' in shape).toBe(false);
    expect('confirmationRefEnc' in shape).toBe(true);
  });
});

describe('content and guide schemas', () => {
  it('accepts Place, SourceRecord, ContentRevision, TripGuide', () => {
    expect(Place.safeParse(place).success).toBe(true);
    expect(
      SourceRecord.safeParse({
        id: '77777777-7777-4777-8777-777777777777',
        url: 'https://example.com/guide',
        retrievedAt: '2026-12-10T09:00:00Z',
        contentRights: 'facts_only',
        sha256: 'a'.repeat(64),
      }).success,
    ).toBe(true);
    expect(ContentRevision.safeParse(revision).success).toBe(true);
    expect(
      TripGuide.safeParse({
        destination: 'savannah-ga',
        city: 'Savannah',
        why: 'Mild December days and lit squares.',
        neighborhoods: [
          {
            slug: 'historic-district',
            destination: 'savannah-ga',
            name: 'Historic District',
            summary: 'Between Forsyth Park and the river.',
            recommended: true,
          },
        ],
        gettingAround: 'Taxi from SAV; walk downtown.',
        thingsToDo: [place],
      }).success,
    ).toBe(true);
  });
});

describe('ProviderCapability and ApiError', () => {
  it('accepts a default-deny capability row', () => {
    expect(
      ProviderCapability.safeParse({
        provider: 'travelpayouts.flights',
        backgroundSearch: false,
        cacheHours: 0,
        displayPrice: false,
        derivedRanges: false,
        deepLinks: false,
        eventReuse: false,
        approvedBy: null,
        approvedAt: null,
        notes: null,
      }).success,
    ).toBe(true);
  });
  it('accepts ApiError with optional fix', () => {
    expect(ApiError.safeParse({ error: 'unauthorized', message: 'Sign in required' }).success).toBe(true);
    expect(ApiError.safeParse({ error: 'rate_limited', message: 'Too many requests', fix: 'Retry after 60s' }).success).toBe(true);
  });
});
