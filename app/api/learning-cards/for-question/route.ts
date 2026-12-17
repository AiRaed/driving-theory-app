import { NextRequest, NextResponse } from 'next/server';
import { developmentBengaliExplanation } from '@/lib/i18n/bengali/preview';
import { isBengaliReviewPreview, isPersianReviewPreview, isPolishReviewPreview, isPortugueseReviewPreview, isRomanianReviewPreview, isUrduReviewPreview } from '@/lib/i18n/languages';
import { developmentPersianExplanation } from '@/lib/i18n/persian/preview';
import { developmentPolishExplanation, officialEnglishExplanation } from '@/lib/i18n/polish/preview';
import { developmentPortugueseExplanation } from '@/lib/i18n/portuguese/preview';
import { developmentUrduExplanation } from '@/lib/i18n/urdu/preview';
import { developmentRomanianExplanation } from '@/lib/i18n/romanian/preview';
import { loadOfficialExplanationArabic } from '@/lib/learning-cards/officialExplanationAr';
import { loadPublishedQuestionExplanations } from '@/lib/learning-cards/publishedExplanations';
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
    if (language === 'pl' && isPolishReviewPreview()) {
      const explanationPl = developmentPolishExplanation(questionId);
      const officialEnglish = officialEnglishExplanation(questionId);
      const explanation =
        payload.explanation ||
        (explanationPl && officialEnglish
          ? {
              id: `${questionId}-pl-review`,
              question_id: questionId,
              language: 'en',
              explanation: officialEnglish,
            }
          : null);
      return NextResponse.json({
        ...payload,
        explanation,
        explanation_pl: explanationPl || null,
        backend: repo.backend,
        dvsa_approved: false,
      });
    }
    if (language === 'ro' && isRomanianReviewPreview()) {
      const explanationRo = developmentRomanianExplanation(questionId);
      return NextResponse.json({
        ...payload,
        explanation_ro: explanationRo || null,
        backend: repo.backend,
        dvsa_approved: false,
      });
    }
    if (language === 'bn' && isBengaliReviewPreview()) {
      const explanationBn = developmentBengaliExplanation(questionId);
      return NextResponse.json({
        ...payload,
        explanation_bn: explanationBn || null,
        backend: repo.backend,
        dvsa_approved: false,
      });
    }
    if (language === 'pt' && isPortugueseReviewPreview()) {
      const explanationPt = developmentPortugueseExplanation(questionId);
      return NextResponse.json({
        ...payload,
        explanation_pt: explanationPt || null,
        backend: repo.backend,
        dvsa_approved: false,
      });
    }
    if (language === 'ur' && isUrduReviewPreview()) {
      const explanationUr = developmentUrduExplanation(questionId);
      return NextResponse.json({
        ...payload,
        explanation_ur: explanationUr || null,
        backend: repo.backend,
        dvsa_approved: false,
      });
    }
    if (language === 'fa' && isPersianReviewPreview()) {
      const explanationFa = developmentPersianExplanation(questionId);
      return NextResponse.json({
        ...payload,
        explanation_fa: explanationFa || null,
        backend: repo.backend,
        dvsa_approved: false,
      });
    }
    let stored = {
      explanation_ar: null as string | null,
      explanation_ur: null as string | null,
      explanation_ro: null as string | null,
      explanation_pl: null as string | null,
      explanation_pt: null as string | null,
      explanation_bn: null as string | null,
      explanation_fa: null as string | null,
    };
    try {
      stored = await loadPublishedQuestionExplanations(questionId);
    } catch {
      stored = { ...stored };
    }
    if (language !== 'ar') {
      return NextResponse.json({
        ...payload,
        ...stored,
        backend: repo.backend,
        dvsa_approved: false,
      });
    }
    const english =
      payload.explanation?.language === 'en'
        ? payload.explanation
        : (await repo.getPublishedForQuestion(questionId, 'en')).explanation;
    let explanationAr: string | null = stored.explanation_ar;
    try {
      explanationAr = (await loadOfficialExplanationArabic([questionId])).get(questionId) || explanationAr;
    } catch {
      explanationAr = stored.explanation_ar;
    }
    return NextResponse.json({
      ...payload,
      ...stored,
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
