import { NextResponse } from 'next/server';
import { isRomanianReviewPreview } from '@/lib/i18n/languages';
import { romanianQuestionLocale } from '@/lib/i18n/romanian/preview';

export const dynamic = 'force-dynamic';

/**
 * Unpublished Romanian question drafts for local review.
 * Production receives 404 and keeps the existing locale file.
 */
export async function GET() {
  if (!isRomanianReviewPreview()) {
    return NextResponse.json({ error: 'not_available' }, { status: 404 });
  }
  const locale = romanianQuestionLocale();
  if (!locale) {
    return NextResponse.json({ error: 'not_available' }, { status: 404 });
  }
  return NextResponse.json(locale);
}
