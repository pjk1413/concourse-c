import { serve } from '@hono/node-server';
import { createApp } from './app';
import { DEV_ORIGINS, memoryOriginsRepo, supabaseOriginsRepo } from './domains/origins/repo';
import { loadConfig } from './platform/config';
import { jsonLogger } from './platform/log';
import { createServiceClient } from './platform/supabase';

const config = loadConfig();
const originsRepo = config.DATA_SOURCE === 'supabase' ? supabaseOriginsRepo(createServiceClient(config)) : memoryOriginsRepo(DEV_ORIGINS);
const app = createApp({ config, log: jsonLogger, originsRepo });
serve({ fetch: app.fetch, port: config.PORT }, (info) => jsonLogger('info', 'api listening', { port: info.port }));
