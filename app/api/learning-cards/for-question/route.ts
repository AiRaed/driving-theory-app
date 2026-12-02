import { NextRequest, NextResponse } from 'next/server';
import { loadOfficialExplanationArabic } from '@/lib/learning-cards/officialExplanationAr';
import { getLearningCardsRepository } from '@/lib/learning-cards/store';

export const dynamic = 'force-dynamic';

/** Published cards only. Practice may call this. Mock Test must not. */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const questionId = (searchParams.get('question_id') || '').trim();
  const language = (searchParams.get('language') || 'en').trim().toLowerCase();
  if (!questionId) {
    return NextResponse.json({ error: 'question_id required' }, { status: 400 });
  }
  try {
    const repo = await getLearningCardsRepository({ mode: 'learner' });
    const payload = await repo.getPublishedForQuestion(questionId, language);
    if (language !== 'ar') {
      return NextResponse.json({
        ...payload,
        backend: repo.backend,
        dvsa_approved: false,
      });
    }
    const english =
      payload.explanation?.language === 'en'
        ? payload.explanation
        : (await repo.getPublishedForQuestion(questionId, 'en')).explanation;
    let explanationAr: string | null = null;
    try {
      explanationAr = (await loadOfficialExplanationArabic([questionId])).get(questionId) || null;
    } catch {
      explanationAr = null;
    }
    return NextResponse.json({
      ...payload,
      explanation: english,
      explanation_fallback: english != null && english.language !== language,
      explanation_ar: explanationAr,
      arabic_review: null,
      backend: repo.backend,
      dvsa_approved: false,
    });
  } catch {
    return NextResponse.json({
      question_id: questionId,
      language,
      keywords: [],
      terms: [],
      explanation: null,
      dvsa_approved: false,
      backend: 'unavailable',
    });
  }
}
