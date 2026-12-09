import { z } from 'zod';
import { DailyManifest } from './manifest';
import { LocalDate, Slug, UtcTimestamp, Uuid } from './primitives';
import { Neighborhood } from './registry';

/** Kind of curated place on a destination guide. */
export const PlaceKind = z.enum(['restaurant', 'sight', 'activity', 'transit', 'event']);

/**
 * A curated place (dining, sight, activity, transit tip or event) on a destination guide.
 * Facts come from SourceRecords; never from model memory.
 */
export const Place = z.object({
  /** Stable place id. */
  id: Uuid,
  /** Destination this place belongs to. */
  destination: Slug,
  /** Neighborhood slug within the destination, when known. */
  neighborhood: Slug.nullable(),
  /** Place category. */
  kind: PlaceKind,
  /** Display name. */
  name: z.string().min(1),
  /** Short factual summary. */
  summary: z.string().min(1),
  /** True when the suggestion has no ticket or cover charge. */
  isFree: z.boolean(),
  /** Last calendar day the fact is considered valid; null means evergreen. */
  validUntil: LocalDate.nullable(),
  /** Provenance row in ops.source_records, when tracked. */
  sourceRecordId: Uuid.nullable(),
  /** When this place row was last updated (UTC). */
  updatedAt: UtcTimestamp,
});
export type Place = z.infer<typeof Place>;

/** How we may reuse content retrieved from a source URL. */
export const ContentRights = z.enum(['facts_only', 'licensed', 'public_domain', 'partner']);

/** A retrieved source document the research pipeline cited. */
export const SourceRecord = z.object({
  /** Stable source-record id. */
  id: Uuid,
  /** Absolute URL that was fetched. */
  url: z.string().url(),
  /** When the content was retrieved (UTC). */
  retrievedAt: UtcTimestamp,
  /** Rights classification for downstream reuse. */
  contentRights: ContentRights,
  /** SHA-256 hex digest of the retrieved bytes. */
  sha256: z.string().regex(/^[a-f0-9]{64}$/, 'sha256 must be 64 lowercase hex characters'),
});
export type SourceRecord = z.infer<typeof SourceRecord>;

/** Entity kinds a content revision may change. */
export const RevisionEntity = z.enum(['neighborhood', 'place', 'destination']);

/** Review state for a staged content change. */
export const RevisionStatus = z.enum(['pending', 'approved', 'rejected']);

/**
 * A proposed (or reviewed) change to public content.
 * Worker → API via PublishBundle; Tower approves before it lands in public tables.
 */
export const ContentRevision = z.object({
  /** Stable revision id. */
  id: Uuid,
  /** Which kind of entity this revision targets. */
  entity: RevisionEntity,
  /** Primary key / slug for the entity within its kind. */
  entityKey: z.string().min(1),
  /** Prior value, when updating an existing row; null for creates. */
  before: z.unknown().nullable(),
  /** Proposed value after the change. */
  after: z.unknown(),
  /** Source that supports the change, when applicable. */
  sourceRecordId: Uuid.nullable(),
  /** Model/editor confidence in [0, 1]. */
  confidence: z.number().min(0).max(1),
  /** Review workflow state. */
  status: RevisionStatus,
  /** Selection/research run that produced this revision. */
  runId: z.string().min(1),
  /** Tower reviewer user id, once reviewed. */
  reviewedBy: Uuid.nullable(),
  /** When the revision was reviewed (UTC). */
  reviewedAt: UtcTimestamp.nullable(),
  /** When the revision was created (UTC). */
  createdAt: UtcTimestamp,
});
export type ContentRevision = z.infer<typeof ContentRevision>;

/**
 * Atomic publish payload from the worker to POST /internal/publish.
 * Manifests reuse DailyManifest, including its slot/destination uniqueness rules.
 */
export const PublishBundle = z
  .object({
    /** Run id shared by every revision and manifest in this bundle. */
    runId: z.string().min(1),
    /** Staged content revisions (pending until Tower approves). */
    revisions: z.array(ContentRevision),
    /** DailyManifest drafts for one or more origins/dates. */
    manifests: z.array(DailyManifest),
  })
  .refine((b) => b.revisions.every((r) => r.runId === b.runId), {
    message: 'every revision.runId must match the bundle runId',
    path: ['revisions'],
  })
  .refine((b) => b.manifests.every((m) => m.runId === b.runId), {
    message: 'every manifest.runId must match the bundle runId',
    path: ['manifests'],
  });
export type PublishBundle = z.infer<typeof PublishBundle>;

/**
 * Public destination guide returned by GET /v1/guides/:destinationSlug.
 * Evergreen content the web can cache; prices are fetched separately.
 */
export const TripGuide = z.object({
  /** Destination registry slug. */
  destination: Slug,
  /** City name for display. */
  city: z.string().min(1),
  /** Editorial "why now" rationale for visiting. */
  why: z.string().min(1),
  /** Neighborhoods to stay in (quality gate expects ≥2, one recommended). */
  neighborhoods: z.array(Neighborhood).min(1),
  /** Arrival and local transit guidance. */
  gettingAround: z.string().min(1),
  /** Dining, sights, activities and free alternatives. */
  thingsToDo: z.array(Place).min(1),
});
export type TripGuide = z.infer<typeof TripGuide>;
