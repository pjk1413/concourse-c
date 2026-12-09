import { serve } from '@hono/node-server';
import { createApp } from './app';
import { DEV_ORIGINS, memoryOriginsRepo } from './domains/origins/repo';
import { loadConfig } from './platform/config';
import { jsonLogger } from './platform/log';

const config = loadConfig();
if (config.DATA_SOURCE === 'supabase') {
  throw new Error('Supabase repos are not implemented yet: spec 003-api-foundation. Use DATA_SOURCE=memory.');
}
const app = createApp({ config, log: jsonLogger, originsRepo: memoryOriginsRepo(DEV_ORIGINS) });
serve({ fetch: app.fetch, port: config.PORT }, (info) => jsonLogger('info', 'api listening', { port: info.port }));
