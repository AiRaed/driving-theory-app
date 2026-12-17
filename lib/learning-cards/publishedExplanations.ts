import { createServiceClient } from '@/lib/admin/supabaseAdmin';

const EXPLANATION_LANGS = ['ar', 'ur', 'ro', 'pl', 'pt', 'bn', 'fa'] as const;

export type PublishedExplanationFields = {
  explanation_ar: string | null;
  explanation_ur: string | null;
  explanation_ro: string | null;
  explanation_pl: string | null;
  explanation_pt: string | null;
  explanation_bn: string | null;
  explanation_fa: string | null;
};

function emptyExplanations(): PublishedExplanationFields {
  return {
    explanation_ar: null,
    explanation_ur: null,
    explanation_ro: null,
    explanation_pl: null,
    explanation_pt: null,
    explanation_bn: null,
    explanation_fa: null,
  };
}

function explanationText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/** Published V2 explanation text already stored on the question row. */
export async function loadPublishedQuestionExplanations(questionId: string): Promise<PublishedExplanationFields> {
  const id = questionId.trim();
  if (!id) return emptyExplanations();
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from('questions')
    .select('explanation_ar, explanation_ur, translations')
    .eq('id', id)
    .eq('status', 'published')
    .eq('content_version', 'v2')
    .maybeSingle();
  if (error || !data) return emptyExplanations();
  const map =
    data.translations && typeof data.translations === 'object' && !Array.isArray(data.translations)
      ? (data.translations as Record<string, { explanation?: unknown }>)
      : {};
  const fields = emptyExplanations();
  for (const lang of EXPLANATION_LANGS) {
    const fromMap = explanationText(map[lang]?.explanation);
    const fromFlat =
      lang === 'ar' ? explanationText(data.explanation_ar) : lang === 'ur' ? explanationText(data.explanation_ur) : '';
    const text = fromFlat || fromMap;
    fields[`explanation_${lang}`] = text || null;
  }
  return fields;
}
