import { NextRequest, NextResponse } from 'next/server';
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
      if (card.language === 'ar') return card;
      const explanationAr = arabicByQuestion.get(card.question_id);
      if (!explanationAr) return card;
      return { ...card, explanation_ar: explanationAr, arabic_review: null };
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
