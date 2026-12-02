import { learningCardsBackend, type LearningCardsBackend } from '../learning-cards/backend';

/**
 * Practice questions are loaded from Supabase. Keyword publish status lives
 * there too. The development JSON snapshot can still mark those cards as
 * drafts, which hides the Keywords button. Learner reads follow Supabase
 * when it is configured. Admin edits stay on the learning-cards backend so
 * this does not write card content, images, or translations.
 */
export function keywordCardsBackendFor(mode: 'admin' | 'learner' = 'admin'): LearningCardsBackend {
  const configured = learningCardsBackend();
  if (mode !== 'learner' || configured === 'supabase') return configured;
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '').trim();
  const anon = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();
  if (url && anon) return 'supabase';
  return 'local';
}
