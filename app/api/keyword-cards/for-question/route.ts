import { NextRequest, NextResponse } from 'next/server';
import { applyDevelopmentKeywordArabic } from '@/lib/i18n/arabic/preview';
import { applyDevelopmentKeywordBengali } from '@/lib/i18n/bengali/preview';
import { applyDevelopmentKeywordPersian } from '@/lib/i18n/persian/preview';
import { applyDevelopmentKeywordPortuguese } from '@/lib/i18n/portuguese/preview';
import { applyDevelopmentKeywordPolish } from '@/lib/i18n/polish/preview';
import { applyDevelopmentKeywordRomanian } from '@/lib/i18n/romanian/preview';
import { applyDevelopmentKeywordUrdu } from '@/lib/i18n/urdu/preview';
import { approvedAliasesForTerm } from '@/lib/keyword-cards/approvedAliases';
import { getKeywordCardsRepository } from '@/lib/keyword-cards/store';

export const dynamic = 'force-dynamic';

/** Published keyword cards for Practice. Does not read official answers. */
export async function GET(request: NextRequest) {
  const questionId = (new URL(request.url).searchParams.get('question_id') || '').trim();
  if (!questionId) {
    return NextResponse.json({ error: 'question_id required' }, { status: 400 });
  }
  try {
    const repo = await getKeywordCardsRepository({ mode: 'learner' });
    const keywords = (await repo.listPublishedForQuestion(questionId)).map((card) =>
      applyDevelopmentKeywordPortuguese(
      applyDevelopmentKeywordPersian(
      applyDevelopmentKeywordBengali(
      applyDevelopmentKeywordRomanian(
      applyDevelopmentKeywordUrdu(
        applyDevelopmentKeywordPolish(
        applyDevelopmentKeywordArabic({
          ...card,
          aliases: approvedAliasesForTerm(card.term_en),
        })
      )
      )
      )
      )
      )
      )
    );
    return NextResponse.json({ keywords, dvsa_approved: false, backend: repo.backend });
  } catch (error) {
    console.error(
      '[keyword-cards/for-question]',
      error instanceof Error ? error.message : error
    );
    return NextResponse.json({ keywords: [], dvsa_approved: false, unavailable: true });
  }
}
