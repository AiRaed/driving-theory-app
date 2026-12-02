import { countBySeverity } from '../lib/i18n/arabic/validate';
import { buildArabicReview } from '../lib/i18n/arabic/reviewSummary';

const review = buildArabicReview();
const summary = {
  existing: review.existing,
  questions: { prepared: review.questions.prepared, errors: review.questions.errors, warnings: review.questions.warnings },
  hints: { prepared: review.hints.prepared, errors: review.hints.errors, warnings: review.hints.warnings, review_later: review.hints.review_later },
  keywords: { prepared: review.keywords.prepared, errors: review.keywords.errors, warnings: review.keywords.warnings },
  glossary: { entries: review.glossary.entries, errors: review.glossary.errors, warnings: review.glossary.warnings },
  questionErrors: review.questions.issues.filter((item) => item.severity === 'error'),
  hintErrors: review.hints.issues.filter((item) => item.severity === 'error'),
  keywordErrors: review.keywords.issues.filter((item) => item.severity === 'error'),
};
console.log(JSON.stringify(summary, null, 2));
console.log('severity helper', countBySeverity([]));
