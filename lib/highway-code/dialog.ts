import { HIGHWAY_CODE_ATTRIBUTION } from './types';

export interface HighwayDialogCopy {
  dir: 'ltr' | 'rtl';
  lang: string;
  triggerLabel: string;
  cardKicker: string;
  closeLabel: string;
  gotItLabel: string;
  officialLabel: string;
  arabicLabel: string;
  sourceLabel: string;
  translationNote: string;
  attribution: string;
  endorsement: string;
}

export function isArabicHighwayLanguage(language: string | null | undefined): boolean {
  return String(language || '').trim().toLowerCase() === 'ar';
}

/** One language on the card. Arabic is used only when a translation exists. */
export function highwayRuleDisplay(
  language: string | null | undefined,
  rule: { text_en: string; translation_ar?: string | null }
): { body: string; dir: 'ltr' | 'rtl'; lang: 'en' | 'ar'; fallback: boolean } {
  const translation = String(rule.translation_ar || '').trim();
  if (isArabicHighwayLanguage(language) && translation) {
    return { body: translation, dir: 'rtl', lang: 'ar', fallback: false };
  }
  return { body: rule.text_en, dir: 'ltr', lang: 'en', fallback: isArabicHighwayLanguage(language) };
}

/** The rule number stays visible, in the selected language only. */
export function highwayRuleHeading(
  language: string | null | undefined,
  rule: { id?: string; title: string }
): { text: string; dir: 'ltr' | 'rtl'; lang: 'en' | 'ar' } {
  if (isArabicHighwayLanguage(language)) {
    const id = String(rule.id || rule.title.replace(/^Rule\s+/i, '')).trim();
    return { text: `القاعدة ${id}`, dir: 'rtl', lang: 'ar' };
  }
  return { text: rule.title, dir: 'ltr', lang: 'en' };
}

export function highwayDialogCopy(language: string | null | undefined): HighwayDialogCopy {
  const attribution = HIGHWAY_CODE_ATTRIBUTION;
  const endorsement = 'LingoTheory is not endorsed by GOV.UK or DVSA.';
  if (isArabicHighwayLanguage(language)) {
    return {
      dir: 'rtl',
      lang: 'ar',
      triggerLabel: 'قانون الطريق',
      cardKicker: 'قانون الطريق',
      closeLabel: 'إغلاق',
      gotItLabel: 'فهمت',
      officialLabel: 'النص الرسمي',
      arabicLabel: 'الترجمة العربية',
      sourceLabel: 'النص الرسمي على GOV.UK',
      translationNote: 'النص العربي ترجمة. النص الإنجليزي هو صياغة قانون الطريق الرسمية.',
      attribution,
      endorsement,
    };
  }
  return {
    dir: 'ltr',
    lang: 'en',
    triggerLabel: 'Highway Code',
    cardKicker: 'Highway Code',
    closeLabel: 'Close',
    gotItLabel: 'Got it',
    officialLabel: 'Official text',
    arabicLabel: 'Arabic translation',
    sourceLabel: 'Official text on GOV.UK',
    translationNote: 'The Arabic text is a translation. The English text is the official Highway Code wording.',
    attribution,
    endorsement,
  };
}
