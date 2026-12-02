import { createServiceClient } from '@/lib/admin/supabaseAdmin';
import { createClient } from '@/lib/supabase/server';
import type { HighwayCodeRepository, HighwayDb } from './supabaseStore';
import { createSupabaseHighwayCodeRepository } from './supabaseStore';

/** Admin writes use the service role. Learners use the session client, so drafts stay hidden. */
export async function getHighwayCodeRepository(options: {
  mode: 'admin' | 'learner';
}): Promise<HighwayCodeRepository> {
  if (options.mode === 'admin') {
    return createSupabaseHighwayCodeRepository(createServiceClient() as unknown as HighwayDb, {
      learnerEmptyOnMissing: false,
    });
  }
  const client = await createClient();
  return createSupabaseHighwayCodeRepository(client as unknown as HighwayDb, {
    learnerEmptyOnMissing: true,
  });
}
