import { NextResponse } from 'next/server';
import { portugueseQuestionLocale } from '@/lib/i18n/portuguese/preview';
import { isPortugueseReviewPreview } from '@/lib/i18n/languages';

export const dynamic = 'force-dynamic';

/**
 * Unpublished Portuguese question drafts for local review.
 * Production receives 404 and keeps the existing locale file.
 */
export async function GET() {
  if (!isPortugueseReviewPreview()) {
    return NextResponse.json({ error: 'not_available' }, { status: 404 });
  }
  const locale = portugueseQuestionLocale();
  if (!locale) {
    return NextResponse.json({ error: 'not_available' }, { status: 404 });
  }
  return NextResponse.json(locale);
}
