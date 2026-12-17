import { NextRequest, NextResponse } from 'next/server';
import { developmentBengaliExplanation } from '@/lib/i18n/bengali/preview';
import { isBengaliReviewPreview, isPersianReviewPreview, isPolishReviewPreview, isPortugueseReviewPreview, isRomanianReviewPreview, isUrduReviewPreview } from '@/lib/i18n/languages';
import { developmentPersianExplanation } from '@/lib/i18n/persian/preview';
import { developmentPolishExplanation } from '@/lib/i18n/polish/preview';
import { developmentPortugueseExplanation } from '@/lib/i18n/portuguese/preview';
import { developmentUrduExplanation } from '@/lib/i18n/urdu/preview';
import { developmentRomanianExplanation } from '@/lib/i18n/romanian/preview';
import { loadOfficialExplanationArabic } from '@/lib/learning-cards/officialExplanationAr';
import { getCurrentUser } from '@/lib/supabase/auth';
import { getLearningCardsRepository } from '@/lib/learning-cards/store';
import { savedCardOwner, SavedCardOwnerError } from '@/lib/saved-cards/ownership';

export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const owner = savedCardOwner(user.id);
    const repo = await getLearningCardsRepository({ mode: 'learner' });
    const library = await repo.listSavedForUser(owner);
    const englishCards = library.explanations.filter((card) => card.language !== 'ar');
    let arabicByQuestion = new Map<string, string>();
    try {
      arabicByQuestion = await loadOfficialExplanationArabic(englishCards.map((card) => card.question_id));
    } catch {
      arabicByQuestion = new Map();
    }
    const explanations = library.explanations.map((card) => {
      const explanationPl =
        isPolishReviewPreview() && card.language !== 'ar'
          ? developmentPolishExplanation(card.question_id)
          : '';
      const explanationRo =
        isRomanianReviewPreview() && card.language !== 'ar'
          ? developmentRomanianExplanation(card.question_id)
          : '';
      const explanationBn =
        isBengaliReviewPreview() && card.language !== 'ar'
          ? developmentBengaliExplanation(card.question_id)
          : '';
      const explanationFa =
        isPersianReviewPreview() && card.language !== 'ar'
          ? developmentPersianExplanation(card.question_id)
          : '';
      const explanationPt =
        isPortugueseReviewPreview() && card.language !== 'ar'
          ? developmentPortugueseExplanation(card.question_id)
          : '';
      const explanationUr =
        isUrduReviewPreview() && card.language !== 'ar'
          ? developmentUrduExplanation(card.question_id)
          : '';
      if (card.language === 'ar') return card;
      const explanationAr = arabicByQuestion.get(card.question_id);
      if (!explanationAr && !explanationPl && !explanationRo && !explanationBn && !explanationFa && !explanationPt && !explanationUr) return card;
      return {
        ...card,
        ...(explanationAr ? { explanation_ar: explanationAr, arabic_review: null } : {}),
        ...(explanationPl ? { explanation_pl: explanationPl } : {}),
        ...(explanationRo ? { explanation_ro: explanationRo } : {}),
        ...(explanationBn ? { explanation_bn: explanationBn } : {}),
        ...(explanationFa ? { explanation_fa: explanationFa } : {}),
        ...(explanationPt ? { explanation_pt: explanationPt } : {}),
        ...(explanationUr ? { explanation_ur: explanationUr } : {}),
      };
    });
    return NextResponse.json({
      ...library,
      saved: library.saved.filter((row) => row.user_id === owner),
      explanations,
      backend: repo.backend,
      user_id: user.id,
    });
  } catch (e) {
    if (e instanceof SavedCardOwnerError) {
      return NextResponse.json({ error: 'Forbidden' }, { status: e.status });
    }
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Failed' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await request.json();
  try {
    savedCardOwner(user.id, body);
    const repo = await getLearningCardsRepository({ mode: 'learner' });
    const result = await repo.toggleSavedCard({
      user_id: user.id,
      card_kind: body.card_kind,
      keyword_card_id: body.keyword_card_id,
      explanation_card_id: body.explanation_card_id,
    });
    return NextResponse.json({ ...result, backend: repo.backend, user_id: user.id });
  } catch (e) {
    if (e instanceof SavedCardOwnerError) {
      return NextResponse.json({ error: 'Forbidden' }, { status: e.status });
    }
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Failed' },
      { status: 400 }
    );
  }
}
