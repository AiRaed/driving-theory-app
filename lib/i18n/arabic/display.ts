/**
 * Keyword card text order.
 * English term and definition stay first. Arabic term and definition follow
 * only when Arabic is selected and a translation exists.
 */

export type TextDirection = 'ltr' | 'rtl';

export interface KeywordDisplayInput {
  language: string | null | undefined;
  term_en: string;
  translation_ar?: string | null;
  explanation_en?: string | null;
  explanation_ar?: string | null;
  arabic_review?: 'approved' | 'draft' | null;
  translation_pl?: string | null;
  explanation_pl?: string | null;
  translation_ur?: string | null;
  explanation_ur?: string | null;
  translation_ro?: string | null;
  explanation_ro?: string | null;
  translation_bn?: string | null;
  explanation_bn?: string | null;
  translation_fa?: string | null;
  explanation_fa?: string | null;
  translation_pt?: string | null;
  explanation_pt?: string | null;
}

export interface KeywordDisplay {
  term: string;
  termLang: 'en';
  termDir: 'ltr';
  englishDefinition: string;
  arabicTerm: string;
  arabicDefinition: string;
  showArabic: boolean;
  /** True only for the development preview of an unreviewed draft. */
  draft: boolean;
  /** True when Arabic was requested and no Arabic term or definition exists. */
  fallback: boolean;
  polishTerm: string;
  polishDefinition: string;
  showPolish: boolean;
  urduTerm: string;
  urduDefinition: string;
  showUrdu: boolean;
  romanianTerm: string;
  romanianDefinition: string;
  showRomanian: boolean;
  bengaliTerm: string;
  bengaliDefinition: string;
  showBengali: boolean;
  persianTerm: string;
  persianDefinition: string;
  showPersian: boolean;
  portugueseTerm: string;
  portugueseDefinition: string;
  showPortuguese: boolean;
}

export function isArabicLanguage(language: string | null | undefined): boolean {
  return String(language || '').trim().toLowerCase() === 'ar';
}

export function directionForLanguage(language: string | null | undefined): TextDirection {
  const lang = String(language || '').trim().toLowerCase();
  if (lang === 'ar' || lang === 'ur' || lang === 'fa') return 'rtl';
  return 'ltr';
}

export function keywordDisplay(input: KeywordDisplayInput): KeywordDisplay {
  const arabic = isArabicLanguage(input.language);
  const arabicTerm = String(input.translation_ar || '').trim();
  const english = String(input.explanation_en || '').trim();
  const arabicDefinition = String(input.explanation_ar || '').trim();
  const showArabic = arabic && (arabicTerm.length > 0 || arabicDefinition.length > 0);
  const polish = String(input.language || '').trim().toLowerCase() === 'pl';
  const polishTerm = String(input.translation_pl || '').trim();
  const polishDefinition = String(input.explanation_pl || '').trim();
  const showPolish = polish && (polishTerm.length > 0 || polishDefinition.length > 0);
  const urdu = String(input.language || '').trim().toLowerCase() === 'ur';
  const urduTerm = String(input.translation_ur || '').trim();
  const urduDefinition = String(input.explanation_ur || '').trim();
  const showUrdu = urdu && (urduTerm.length > 0 || urduDefinition.length > 0);
  const romanian = String(input.language || '').trim().toLowerCase() === 'ro';
  const romanianTerm = String(input.translation_ro || '').trim();
  const romanianDefinition = String(input.explanation_ro || '').trim();
  const showRomanian = romanian && (romanianTerm.length > 0 || romanianDefinition.length > 0);
  const bengali = String(input.language || '').trim().toLowerCase() === 'bn';
  const bengaliTerm = String(input.translation_bn || '').trim();
  const bengaliDefinition = String(input.explanation_bn || '').trim();
  const showBengali = bengali && (bengaliTerm.length > 0 || bengaliDefinition.length > 0);
  const persian = String(input.language || '').trim().toLowerCase() === 'fa';
  const persianTerm = String(input.translation_fa || '').trim();
  const persianDefinition = String(input.explanation_fa || '').trim();
  const showPersian = persian && (persianTerm.length > 0 || persianDefinition.length > 0);
  const portuguese = String(input.language || '').trim().toLowerCase() === 'pt';
  const portugueseTerm = String(input.translation_pt || '').trim();
  const portugueseDefinition = String(input.explanation_pt || '').trim();
  const showPortuguese = portuguese && (portugueseTerm.length > 0 || portugueseDefinition.length > 0);
  return {
    term: input.term_en,
    termLang: 'en',
    termDir: 'ltr',
    englishDefinition: english,
    arabicTerm,
    arabicDefinition,
    showArabic,
    draft: showArabic && input.arabic_review === 'draft',
    fallback: arabic && !showArabic,
    polishTerm,
    polishDefinition,
    showPolish,
    urduTerm,
    urduDefinition,
    showUrdu,
    romanianTerm,
    romanianDefinition,
    showRomanian,
    bengaliTerm,
    bengaliDefinition,
    showBengali,
    persianTerm,
    persianDefinition,
    showPersian,
    portugueseTerm,
    portugueseDefinition,
    showPortuguese,
  };
}

/** Saved explanation cards keep the language stored on the card. */
export function savedExplanationDirection(cardLanguage: string | null | undefined): TextDirection {
  return directionForLanguage(cardLanguage);
}

export interface SavedCardLanguageInput {
  /** Learner language. English is `off` or `en`. */
  language: string | null | undefined;
  englishBody: string;
  arabicTitle?: string | null;
  arabicBody?: string | null;
  /**
   * Translation for a future selected language. Arabic is not passed here;
   * it uses the Arabic fields so another language cannot show Arabic by mistake.
   */
  selected?: { lang: string; title?: string | null; body?: string | null } | null;
}

export interface SavedCardLanguageView {
  englishBody: string;
  extraTitle: string;
  extraBody: string;
  extraLang: string;
  extraDir: TextDirection;
  showExtra: boolean;
}

function selectedLanguage(language: string | null | undefined): string {
  const lang = String(language || '').trim().toLowerCase();
  if (!lang || lang === 'off' || lang === 'en') return 'en';
  return lang;
}

/**
 * Saved Cards copy for the selected language.
 * English shows English only. Arabic shows English plus Arabic.
 * Any other selected language shows English plus that translation only.
 */
export function savedCardLanguageView(input: SavedCardLanguageInput): SavedCardLanguageView {
  const lang = selectedLanguage(input.language);
  const englishBody = String(input.englishBody || '').trim();
  const empty: SavedCardLanguageView = {
    englishBody,
    extraTitle: '',
    extraBody: '',
    extraLang: 'en',
    extraDir: 'ltr',
    showExtra: false,
  };
  if (lang === 'en') return empty;
  if (lang === 'ar') {
    const extraTitle = String(input.arabicTitle || '').trim();
    const extraBody = String(input.arabicBody || '').trim();
    return {
      englishBody,
      extraTitle,
      extraBody,
      extraLang: 'ar',
      extraDir: 'rtl',
      showExtra: extraTitle.length > 0 || extraBody.length > 0,
    };
  }
  const title = String(input.selected?.title || '').trim();
  const body = String(input.selected?.body || '').trim();
  const selectedLang = String(input.selected?.lang || lang).trim().toLowerCase() || lang;
  if (selectedLang === 'ar') return empty;
  return {
    englishBody,
    extraTitle: title,
    extraBody: body,
    extraLang: selectedLang,
    extraDir: directionForLanguage(selectedLang),
    showExtra: title.length > 0 || body.length > 0,
  };
}
