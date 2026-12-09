import { afterEach, describe, expect, it } from 'vitest';
import { useLiveAuth } from './client';

const KEYS = ['NEXT_PUBLIC_TOWER_AUTH_MODE', 'NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY'] as const;

afterEach(() => {
  for (const k of KEYS) delete process.env[k];
});

describe('useLiveAuth', () => {
  it('is false with no env (CI / static export default)', () => {
    expect(useLiveAuth()).toBe(false);
  });

  it('is false when mode is stub even if URL/key exist', () => {
    process.env.NEXT_PUBLIC_TOWER_AUTH_MODE = 'stub';
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon';
    expect(useLiveAuth()).toBe(false);
  });

  it('is true only when URL and anon key are set and mode is not stub', () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon';
    expect(useLiveAuth()).toBe(true);
  });

  it('is false when only the URL is set', () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    expect(useLiveAuth()).toBe(false);
  });
});
