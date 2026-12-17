// Translation loading utility — English (off) + Arabic + Urdu + Romanian + Polish + Portuguese + Bengali + Persian
import { isBengaliReviewPreview, isPersianReviewPreview, isPolishReviewPreview, isPortugueseReviewPreview, isRomanianReviewPreview, isUrduReviewPreview } from '@/lib/i18n/languages';

export type { TranslationLang } from '@/lib/i18n/languages';
export {
  TRANSLATION_LANG_KEY,
  getTranslationLang,
  setTranslationLang,
  isLtrTranslationLang,
} from '@/lib/i18n/languages';

/** Locale JSON shape used by Urdu, Romanian, Polish, Portuguese, Bengali, Persian (and future locale files). */
export interface TranslationData {
  [topic: string]: {
    [questionId: string]: {
      promptUr?: string;
      explanationUr?: string;
      promptRo?: string;
      explanationRo?: string;
      promptPl?: string;
      explanationPl?: string;
      promptPt?: string;
      explanationPt?: string;
      promptBn?: string;
      explanationBn?: string;
      promptFa?: string;
      explanationFa?: string;
      options?: Array<{ ur?: string; ro?: string; pl?: string; pt?: string; bn?: string; fa?: string }>;
    };
  };
}

type LocaleFileLang = 'ur' | 'ro' | 'pl' | 'pt' | 'bn' | 'fa';

let urTranslations: TranslationData | null = null;
let roTranslations: TranslationData | null = null;
let plTranslations: TranslationData | null = null;
let ptTranslations: TranslationData | null = null;
let bnTranslations: TranslationData | null = null;
let faTranslations: TranslationData | null = null;

function setLocaleCache(lang: LocaleFileLang, data: TranslationData): void {
  if (lang === 'ur') urTranslations = data;
  else if (lang === 'ro') roTranslations = data;
  else if (lang === 'pl') plTranslations = data;
  else if (lang === 'pt') ptTranslations = data;
  else if (lang === 'bn') bnTranslations = data;
  else faTranslations = data;
}

/**
 * Urdu question prompts, answers, and explanations.
 * Only the local review pack is allowed. locales/ur.json is the old bank and must not fill V2 questions.
 * Interface copy stays in the UI string tables and is not loaded here.
 */
export async function loadUrduTranslations(
  _forceReload: boolean = false
): Promise<TranslationData | null> {
  if (!isUrduReviewPreview() || typeof window === 'undefined') return null;
  try {
    const response = await fetch('/api/i18n/urdu-drafts', { cache: 'no-store' });
    if (!response.ok) return null;
    const data = (await response.json()) as TranslationData;
    setLocaleCache('ur', data);
    return data;
  } catch {
    return null;
  }
}

/** Load Romanian translations. Unpublished drafts are served only in local review. */
export async function loadRomanianTranslations(
  forceReload: boolean = false
): Promise<TranslationData | null> {
  if (isRomanianReviewPreview() && typeof window !== 'undefined') {
    try {
      const response = await fetch('/api/i18n/romanian-drafts', { cache: 'no-store' });
      if (response.ok) {
        const data = (await response.json()) as TranslationData;
        setLocaleCache('ro', data);
        return data;
      }
    } catch {
      return null;
    }
  }
  return null;
}

/** Load Polish translations. Unpublished drafts are served only in local review. */
export async function loadPolishTranslations(
  forceReload: boolean = false
): Promise<TranslationData | null> {
  if (isPolishReviewPreview() && typeof window !== 'undefined') {
    try {
      const response = await fetch('/api/i18n/polish-drafts', { cache: 'no-store' });
      if (response.ok) {
        const data = (await response.json()) as TranslationData;
        setLocaleCache('pl', data);
        return data;
      }
    } catch {
      return null;
    }
  }
  return null;
}

/** Load Portuguese (Portugal) translations. Unpublished drafts are served only in local review. */
export async function loadPortugueseTranslations(
  forceReload: boolean = false
): Promise<TranslationData | null> {
  if (isPortugueseReviewPreview() && typeof window !== 'undefined') {
    try {
      const response = await fetch('/api/i18n/portuguese-drafts', { cache: 'no-store' });
      if (response.ok) {
        const data = (await response.json()) as TranslationData;
        setLocaleCache('pt', data);
        return data;
      }
    } catch {
      return null;
    }
  }
  return null;
}

/** Load Bengali translations. Unpublished drafts are served only in local review. */
export async function loadBengaliTranslations(
  forceReload: boolean = false
): Promise<TranslationData | null> {
  if (isBengaliReviewPreview() && typeof window !== 'undefined') {
    try {
      const response = await fetch('/api/i18n/bengali-drafts', { cache: 'no-store' });
      if (response.ok) {
        const data = (await response.json()) as TranslationData;
        setLocaleCache('bn', data);
        return data;
      }
    } catch {
      return null;
    }
  }
  return null;
}

/** Load Persian / Farsi translations. Unpublished drafts are served only in local review. */
export async function loadPersianTranslations(
  forceReload: boolean = false
): Promise<TranslationData | null> {
  if (isPersianReviewPreview() && typeof window !== 'undefined') {
    try {
      const response = await fetch('/api/i18n/persian-drafts', { cache: 'no-store' });
      if (response.ok) {
        const data = (await response.json()) as TranslationData;
        setLocaleCache('fa', data);
        return data;
      }
    } catch {
      return null;
    }
  }
  return null;
}

/** @deprecated Prefer loadRomanianTranslations — alias kept for clarity */
export const loadRoTranslations = loadRomanianTranslations;

/** @deprecated Prefer loadPolishTranslations — alias kept for clarity */
export const loadPlTranslations = loadPolishTranslations;

/** @deprecated Prefer loadPortugueseTranslations — alias kept for clarity */
export const loadPtTranslations = loadPortugueseTranslations;

/** @deprecated Prefer loadPersianTranslations — alias kept for clarity */
export const loadFaTranslations = loadPersianTranslations;

function getLocalePrompt(
  questionData: TranslationData[string][string] | undefined,
  lang: LocaleFileLang
): string | undefined {
  if (!questionData) return undefined;
  if (lang === 'ur') return questionData.promptUr;
  if (lang === 'ro') return questionData.promptRo;
  if (lang === 'pl') return questionData.promptPl;
  if (lang === 'pt') return questionData.promptPt;
  if (lang === 'bn') return questionData.promptBn;
  return questionData.promptFa;
}

function getLocaleOption(
  questionData: TranslationData[string][string] | undefined,
  index: number,
  lang: LocaleFileLang
): string | undefined {
  const opt = questionData?.options?.[index];
  if (!opt) return undefined;
  if (lang === 'ur') return opt.ur;
  if (lang === 'ro') return opt.ro;
  if (lang === 'pl') return opt.pl;
  if (lang === 'pt') return opt.pt;
  if (lang === 'bn') return opt.bn;
  return opt.fa;
}

export function isLocaleFileLang(lang: string): lang is LocaleFileLang {
  return lang === 'ur' || lang === 'ro' || lang === 'pl' || lang === 'pt' || lang === 'bn' || lang === 'fa';
}

// Get translation for a question (locale-file langs: ur, ro, pl, pt, bn)
export function getQuestionTranslation(
  questionId: string,
  topic: string,
  lang: import('@/lib/i18n/languages').TranslationLang,
  localeData: TranslationData | null
): { prompt?: string; options?: string[] } | null {
  if (lang === 'off' || lang === 'ar') {
    return null;
  }

  if (isLocaleFileLang(lang) && localeData) {
    const topicData = localeData[topic];
    if (!topicData) {
      console.warn(`[Translations] Topic "${topic}" not found for ${lang}`);
      return null;
    }
    const questionData = topicData[questionId];
    if (!questionData) {
      console.warn(`[Translations] Question "${questionId}" not found in topic "${topic}" (${lang})`);
      return null;
    }
    const prompt = getLocalePrompt(questionData, lang);
    if (!prompt) {
      console.warn(`[Translations] Question "${questionId}" missing prompt for ${lang}`);
      return null;
    }
    const optionsArray =
      questionData.options?.map((_, i) => getLocaleOption(questionData, i, lang) || '') || [];
    return { prompt, options: optionsArray };
  }

  return null;
}

/** Option translation for locale-file languages by matching English option order */
export function getLocaleOptionTranslation(
  optionEn: string,
  originalOptions: Array<{ en: string; sourceIndex?: number }>,
  localeData: TranslationData | null,
  questionId: string,
  topic: string,
  lang: LocaleFileLang,
  sourceIndex?: number
): string | null {
  if (!localeData) return null;
  const topicData = localeData[topic];
  if (!topicData) return null;
  const questionData = topicData[questionId];
  if (!questionData?.options) return null;
  // Answer slots stay 1–4 after the options are shuffled. Match that slot,
  // not the first option that happens to have the same English text.
  const slot =
    sourceIndex && sourceIndex >= 1 && sourceIndex <= 4
      ? sourceIndex
      : originalOptions.find((option) => option.en === optionEn && option.sourceIndex)?.sourceIndex;
  if (slot && slot >= 1 && slot <= 4) {
    return getLocaleOption(questionData, slot - 1, lang) || null;
  }
  const originalIndex = originalOptions.findIndex((opt) => opt.en === optionEn);
  if (originalIndex === -1) return null;
  return getLocaleOption(questionData, originalIndex, lang) || null;
}

/** Back-compat wrapper for Urdu option lookup */
export function getUrduOptionTranslation(
  optionEn: string,
  originalOptions: Array<{ en: string; sourceIndex?: number }>,
  urTranslationsData: TranslationData | null,
  questionId: string,
  topic: string,
  sourceIndex?: number
): string | null {
  return getLocaleOptionTranslation(
    optionEn,
    originalOptions,
    urTranslationsData,
    questionId,
    topic,
    'ur',
    sourceIndex
  );
}

export function getRomanianOptionTranslation(
  optionEn: string,
  originalOptions: Array<{ en: string }>,
  roTranslationsData: TranslationData | null,
  questionId: string,
  topic: string
): string | null {
  return getLocaleOptionTranslation(
    optionEn,
    originalOptions,
    roTranslationsData,
    questionId,
    topic,
    'ro'
  );
}

export function getPolishOptionTranslation(
  optionEn: string,
  originalOptions: Array<{ en: string }>,
  plTranslationsData: TranslationData | null,
  questionId: string,
  topic: string
): string | null {
  return getLocaleOptionTranslation(
    optionEn,
    originalOptions,
    plTranslationsData,
    questionId,
    topic,
    'pl'
  );
}

export function getPortugueseOptionTranslation(
  optionEn: string,
  originalOptions: Array<{ en: string; sourceIndex?: number }>,
  ptTranslationsData: TranslationData | null,
  questionId: string,
  topic: string,
  sourceIndex?: number
): string | null {
  return getLocaleOptionTranslation(
    optionEn,
    originalOptions,
    ptTranslationsData,
    questionId,
    topic,
    'pt',
    sourceIndex
  );
}

export function getBengaliOptionTranslation(
  optionEn: string,
  originalOptions: Array<{ en: string; sourceIndex?: number }>,
  bnTranslationsData: TranslationData | null,
  questionId: string,
  topic: string,
  sourceIndex?: number
): string | null {
  return getLocaleOptionTranslation(
    optionEn,
    originalOptions,
    bnTranslationsData,
    questionId,
    topic,
    'bn',
    sourceIndex
  );
}

export function getPersianOptionTranslation(
  optionEn: string,
  originalOptions: Array<{ en: string; sourceIndex?: number }>,
  faTranslationsData: TranslationData | null,
  questionId: string,
  topic: string,
  sourceIndex?: number
): string | null {
  return getLocaleOptionTranslation(
    optionEn,
    originalOptions,
    faTranslationsData,
    questionId,
    topic,
    'fa',
    sourceIndex
  );
}

export function getQuestionPromptTranslation(
  question: { promptEn: string; promptAr?: string; id: string; topic: string },
  lang: import('@/lib/i18n/languages').TranslationLang,
  localeData: TranslationData | null
): string {
  if (lang === 'off') return '';
  if (lang === 'ar') return question.promptAr || '';
  if (isLocaleFileLang(lang) && localeData) {
    const translation = getQuestionTranslation(question.id, question.topic, lang, localeData);
    return translation?.prompt || '';
  }
  return '';
}

export function getOptionTranslation(
  option: { en: string; ar: string },
  lang: import('@/lib/i18n/languages').TranslationLang,
  localeData: TranslationData | null,
  originalOptions: Array<{ en: string }>,
  questionId: string,
  topic: string
): string {
  if (lang === 'off') return '';
  if (lang === 'ar') return option.ar || '';
  if (isLocaleFileLang(lang)) {
    return (
      getLocaleOptionTranslation(option.en, originalOptions, localeData, questionId, topic, lang) ||
      ''
    );
  }
  return '';
}
