import { NextResponse } from 'next/server';
import { persianQuestionLocale } from '@/lib/i18n/persian/preview';
import { isPersianReviewPreview } from '@/lib/i18n/languages';

export const dynamic = 'force-dynamic';

/**
 * Unpublished Persian question drafts for local review.
 * Production receives 404 and keeps the existing locale file.
 */
export async function GET() {
  if (!isPersianReviewPreview()) {
    return NextResponse.json({ error: 'not_available' }, { status: 404 });
  }
  const locale = persianQuestionLocale();
  if (!locale) {
    return NextResponse.json({ error: 'not_available' }, { status: 404 });
  }
  return NextResponse.json(locale);
}
