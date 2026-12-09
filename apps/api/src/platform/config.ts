import { z } from 'zod';

/** All configuration is parsed here, once, at startup. Nothing else reads process.env. */
const Env = z.object({
  PORT: z.coerce.number().int().default(8080),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  /** 'memory' for local dev and tests; 'supabase' in production (spec 003). */
  DATA_SOURCE: z.enum(['memory', 'supabase']).default('memory'),
  SUPABASE_URL: z.string().url().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  /** Comma-separated web origins allowed by CORS. */
  ALLOWED_ORIGINS: z.string().default('http://localhost:3000,http://localhost:3001'),
});
export type Config = z.infer<typeof Env>;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = Env.safeParse(env);
  if (!parsed.success) {
    throw new Error(
      `Invalid configuration: ${parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}. See apps/api/.env.example`,
    );
  }
  if (parsed.data.DATA_SOURCE === 'supabase' && !(parsed.data.SUPABASE_URL && parsed.data.SUPABASE_SERVICE_ROLE_KEY)) {
    throw new Error('DATA_SOURCE=supabase needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY. See apps/api/.env.example');
  }
  return parsed.data;
}
