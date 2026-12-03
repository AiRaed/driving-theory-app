import { NextRequest, NextResponse } from 'next/server';
import { isHighwayCodeEnabled } from '@/lib/highway-code/featureFlag';
import { publishedHighwayRulesForQuestion } from '@/lib/highway-code/learner';
import { getHighwayCodeRepository } from '@/lib/highway-code/repository';

export const dynamic = 'force-dynamic';

function localPreview(): boolean {
  return process.env.NODE_ENV !== 'production' && process.env.RENDER !== 'true';
}

/** Published Highway Code rules for one Practice question. Drafts stay hidden. */
export async function GET(request: NextRequest) {
  const questionId = (new URL(request.url).searchParams.get('question_id') || '').trim();
  if (!questionId) {
    return NextResponse.json({ error: 'question_id required' }, { status: 400 });
  }
  // Default off. No repository read, so stored rules, translations, and links stay put.
  if (!isHighwayCodeEnabled()) {
    return NextResponse.json({ enabled: false, rules: [] }, { status: 403 });
  }
  // Local preview reads the gitignored overlay. Production keeps the shared
  // database, where these rules stay draft and live learners cannot see them.
  if (localPreview()) {
    return NextResponse.json({ enabled: true, rules: publishedHighwayRulesForQuestion(questionId) });
  }
  try {
    const repository = await getHighwayCodeRepository({ mode: 'learner' });
    return NextResponse.json({
      enabled: true,
      rules: await repository.publishedForQuestion(questionId),
    });
  } catch (error) {
    console.error('[highway-code/for-question]', error instanceof Error ? error.message : error);
    return NextResponse.json({ rules: [] });
  }
}
