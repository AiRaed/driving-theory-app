import { NextResponse } from 'next/server';
import { isUrduReviewPreview } from '@/lib/i18n/languages';
import { urduQuestionLocale } from '@/lib/i18n/urdu/preview';

export const dynamic = 'force-dynamic';

/**
 * Unpublished Urdu question drafts for local review.
 * Production receives 404. Question text is never taken from locales/ur.json.
 */
export async function GET() {
  if (!isUrduReviewPreview()) {
    return NextResponse.json({ error: 'not_available' }, { status: 404 });
  }
  const locale = urduQuestionLocale();
  if (!locale) {
    return NextResponse.json({ error: 'not_available' }, { status: 404 });
  }
  return NextResponse.json(locale);
}
