import { NextResponse } from 'next/server';
import { bengaliQuestionLocale } from '@/lib/i18n/bengali/preview';
import { isBengaliReviewPreview } from '@/lib/i18n/languages';

export const dynamic = 'force-dynamic';

/**
 * Unpublished Bengali question drafts for local review.
 * Production receives 404 and keeps the existing locale file.
 */
export async function GET() {
  if (!isBengaliReviewPreview()) {
    return NextResponse.json({ error: 'not_available' }, { status: 404 });
  }
  const locale = bengaliQuestionLocale();
  if (!locale) {
    return NextResponse.json({ error: 'not_available' }, { status: 404 });
  }
  return NextResponse.json(locale);
}
