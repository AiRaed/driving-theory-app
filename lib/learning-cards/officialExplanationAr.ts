import { createServiceClient } from '@/lib/admin/supabaseAdmin';

/** Stored Arabic translation of the official explanation. Does not write or publish. */
export async function loadOfficialExplanationArabic(questionIds: string[]): Promise<Map<string, string>> {
  const ids = Array.from(new Set(questionIds.map((id) => String(id || '').trim()).filter(Boolean)));
  const found = new Map<string, string>();
  if (!ids.length) return found;
  const supabase = createServiceClient();
  const page = 100;
  for (let index = 0; index < ids.length; index += page) {
    const slice = ids.slice(index, index + page);
    const { data, error } = await supabase
      .from('questions')
      .select('id, explanation_ar')
      .in('id', slice);
    if (error) throw new Error(error.message);
    for (const row of data || []) {
      const text = typeof row.explanation_ar === 'string' ? row.explanation_ar : '';
      if (text.trim()) found.set(row.id, text);
    }
  }
  return found;
}
