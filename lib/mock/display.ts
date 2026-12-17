import type { TranslationLang } from '@/lib/i18n/languages';
import {
  getQuestionPromptTranslation,
  isLocaleFileLang,
  type TranslationData,
} from '@/lib/translations';
import type { ActiveMockOption } from './exam';

type PromptSource = {
  id: string;
  topic: string;
  promptEn: string;
  promptAr?: string;
  promptExtra?: Record<string, string>;
};

function localeAnswer(
  option: { ur?: string; ro?: string; pl?: string; pt?: string; bn?: string; fa?: string } | undefined,
  lang: string
): string {
  if (!option) return '';
  if (lang === 'ur') return option.ur || '';
  if (lang === 'ro') return option.ro || '';
  if (lang === 'pl') return option.pl || '';
  if (lang === 'pt') return option.pt || '';
  if (lang === 'bn') return option.bn || '';
  if (lang === 'fa') return option.fa || '';
  return '';
}

export function mockPromptTranslation(
  question: PromptSource,
  lang: TranslationLang,
  localeData: TranslationData | null
): string {
  if (lang === 'off') return '';
  if (lang === 'ar') return question.promptAr || '';
  const fromLocale = getQuestionPromptTranslation(question, lang, localeData);
  if (fromLocale) return fromLocale;
  return question.promptExtra?.[lang] || '';
}

export function mockOptionTranslation(
  option: ActiveMockOption,
  question: { id: string; topic: string },
  lang: TranslationLang,
  localeData: TranslationData | null
): string {
  if (lang === 'off') return '';
  if (lang === 'ar') return option.ar || '';
  if (isLocaleFileLang(lang) && localeData) {
    const stored = localeData[question.topic]?.[question.id]?.options?.[option.sourceIndex - 1];
    const fromLocale = localeAnswer(stored, lang);
    if (fromLocale) return fromLocale;
  }
  return option.extra?.[lang] || '';
}

/** Urdu explanations come only from the review-pack locale, never from stored question columns. */
export function mockLearnerExplanation(
  lang: TranslationLang,
  explanationExtra: Record<string, string> | undefined,
  reviewPackText: string
): string {
  if (lang === 'off' || lang === 'ar') return '';
  const review = reviewPackText.trim();
  if (review) return review;
  return String(explanationExtra?.[lang] || '').trim();
}
