import { NextResponse } from 'next/server';
import { isPolishReviewPreview } from '@/lib/i18n/languages';
import { polishQuestionLocale } from '@/lib/i18n/polish/preview';

export const dynamic = 'force-dynamic';

/**
 * Unpublished Polish question drafts for local review.
 * Production receives 404 and keeps the existing locale file.
 */
export async function GET() {
  if (!isPolishReviewPreview()) {
    return NextResponse.json({ error: 'not_available' }, { status: 404 });
  }
  const locale = polishQuestionLocale();
  if (!locale) {
    return NextResponse.json({ error: 'not_available' }, { status: 404 });
  }
  return NextResponse.json(locale);
}
