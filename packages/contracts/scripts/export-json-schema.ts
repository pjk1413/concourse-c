// Exports the shared contracts as JSON Schema for the Python worker (apps/worker validates against these).
// The structure check fails if schemas/ is stale: run `pnpm --filter @concourse/contracts build`.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { zodToJsonSchema } from 'zod-to-json-schema';
import {
  ApiError,
  ClickEvent,
  ContentRevision,
  DailyManifest,
  Destination,
  Neighborhood,
  Origin,
  PartnerLink,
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
} from '../src/index';

const out = process.env.SCHEMAS_OUT_DIR ?? join(dirname(fileURLToPath(import.meta.url)), '..', 'schemas');
mkdirSync(out, { recursive: true });
const all = {
  Origin,
  Destination,
  Neighborhood,
  DailyManifest,
  PriceQuote,
  PartnerLink,
  ClickEvent,
  Place,
  SourceRecord,
  ContentRevision,
  PublishBundle,
  TripGuide,
  PriceRequest,
  TravelerTrip,
  TripItem,
  Reservation,
  ProviderCapability,
  ApiError,
};
for (const [name, schema] of Object.entries(all)) {
  writeFileSync(join(out, `${name}.json`), `${JSON.stringify(zodToJsonSchema(schema, { name, target: 'jsonSchema7' }), null, 2)}\n`);
}
console.log(`exported ${Object.keys(all).length} schemas to schemas/`);
