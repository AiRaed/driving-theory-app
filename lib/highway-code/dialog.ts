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

export function isPolishHighwayLanguage(language: string | null | undefined): boolean {
  return String(language || '').trim().toLowerCase() === 'pl';
}

export function isUrduHighwayLanguage(language: string | null | undefined): boolean {
  return String(language || '').trim().toLowerCase() === 'ur';
}

export function isRomanianHighwayLanguage(language: string | null | undefined): boolean {
  return String(language || '').trim().toLowerCase() === 'ro';
}

export function isBengaliHighwayLanguage(language: string | null | undefined): boolean {
  return String(language || '').trim().toLowerCase() === 'bn';
}

export function isPersianHighwayLanguage(language: string | null | undefined): boolean {
  return String(language || '').trim().toLowerCase() === 'fa';
}

export function isPortugueseHighwayLanguage(language: string | null | undefined): boolean {
  return String(language || '').trim().toLowerCase() === 'pt';
}

/** One language on the card. A translation is used only when that language is selected and the text exists. */
export function highwayRuleDisplay(
  language: string | null | undefined,
  rule: {
    text_en: string;
    translation_ar?: string | null;
    translation_pl?: string | null;
    translation_ur?: string | null;
    translation_ro?: string | null;
    translation_bn?: string | null;
    translation_fa?: string | null;
    translation_pt?: string | null;
  }
): { body: string; dir: 'ltr' | 'rtl'; lang: 'en' | 'ar' | 'pl' | 'ur' | 'ro' | 'bn' | 'fa' | 'pt'; fallback: boolean } {
  const arabic = String(rule.translation_ar || '').trim();
  if (isArabicHighwayLanguage(language) && arabic) {
    return { body: arabic, dir: 'rtl', lang: 'ar', fallback: false };
  }
  const polish = String(rule.translation_pl || '').trim();
  if (isPolishHighwayLanguage(language) && polish) {
    return { body: polish, dir: 'ltr', lang: 'pl', fallback: false };
  }
  const urdu = String(rule.translation_ur || '').trim();
  if (isUrduHighwayLanguage(language) && urdu) {
    return { body: urdu, dir: 'rtl', lang: 'ur', fallback: false };
  }
  const romanian = String(rule.translation_ro || '').trim();
  if (isRomanianHighwayLanguage(language) && romanian) {
    return { body: romanian, dir: 'ltr', lang: 'ro', fallback: false };
  }
  const bengali = String(rule.translation_bn || '').trim();
  if (isBengaliHighwayLanguage(language) && bengali) {
    return { body: bengali, dir: 'ltr', lang: 'bn', fallback: false };
  }
  const persian = String(rule.translation_fa || '').trim();
  if (isPersianHighwayLanguage(language) && persian) {
    return { body: persian, dir: 'rtl', lang: 'fa', fallback: false };
  }
  const portuguese = String(rule.translation_pt || '').trim();
  if (isPortugueseHighwayLanguage(language) && portuguese) {
    return { body: portuguese, dir: 'ltr', lang: 'pt', fallback: false };
  }
  const wantsTranslation =
    isArabicHighwayLanguage(language) ||
    isPolishHighwayLanguage(language) ||
    isUrduHighwayLanguage(language) ||
    isRomanianHighwayLanguage(language) ||
    isBengaliHighwayLanguage(language) ||
    isPersianHighwayLanguage(language) ||
    isPortugueseHighwayLanguage(language);
  return { body: rule.text_en, dir: 'ltr', lang: 'en', fallback: wantsTranslation };
}

/** The rule number stays visible, in the selected language only. */
export function highwayRuleHeading(
  language: string | null | undefined,
  rule: { id?: string; title: string }
): { text: string; dir: 'ltr' | 'rtl'; lang: 'en' | 'ar' | 'pl' | 'ur' | 'ro' | 'bn' | 'fa' | 'pt' } {
  if (isArabicHighwayLanguage(language)) {
    const id = String(rule.id || rule.title.replace(/^Rule\s+/i, '')).trim();
    return { text: `القاعدة ${id}`, dir: 'rtl', lang: 'ar' };
  }
  if (isPolishHighwayLanguage(language)) {
    const id = String(rule.id || rule.title.replace(/^Rule\s+/i, '')).trim();
    return { text: `Zasada ${id}`, dir: 'ltr', lang: 'pl' };
  }
  if (isUrduHighwayLanguage(language)) {
    const id = String(rule.id || rule.title.replace(/^Rule\s+/i, '')).trim();
    return { text: `قاعدہ ${id}`, dir: 'rtl', lang: 'ur' };
  }
  if (isRomanianHighwayLanguage(language)) {
    const id = String(rule.id || rule.title.replace(/^Rule\s+/i, '')).trim();
    return { text: `Regula ${id}`, dir: 'ltr', lang: 'ro' };
  }
  if (isBengaliHighwayLanguage(language)) {
    const id = String(rule.id || rule.title.replace(/^Rule\s+/i, '')).trim();
    return { text: `নিয়ম ${id}`, dir: 'ltr', lang: 'bn' };
  }
  if (isPersianHighwayLanguage(language)) {
    const id = String(rule.id || rule.title.replace(/^Rule\s+/i, '')).trim();
    return { text: `مقرره ${id}`, dir: 'rtl', lang: 'fa' };
  }
  if (isPortugueseHighwayLanguage(language)) {
    const id = String(rule.id || rule.title.replace(/^Rule\s+/i, '')).trim();
    return { text: `Regra ${id}`, dir: 'ltr', lang: 'pt' };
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
  if (isPolishHighwayLanguage(language)) {
    return {
      dir: 'ltr',
      lang: 'pl',
      triggerLabel: 'Kodeks drogowy',
      cardKicker: 'Kodeks drogowy',
      closeLabel: 'Zamknij',
      gotItLabel: 'Rozumiem',
      officialLabel: 'Tekst oficjalny',
      arabicLabel: 'Tłumaczenie',
      sourceLabel: 'Tekst oficjalny na GOV.UK',
      translationNote: 'Tekst polski jest tłumaczeniem. Tekst angielski jest oficjalnym brzmieniem Kodeksu drogowego.',
      attribution,
      endorsement,
    };
  }
  if (isRomanianHighwayLanguage(language)) {
    return {
      dir: 'ltr',
      lang: 'ro',
      triggerLabel: 'Codul rutier',
      cardKicker: 'Codul rutier',
      closeLabel: 'Închide',
      gotItLabel: 'Am înțeles',
      officialLabel: 'Text oficial',
      arabicLabel: 'Traducere',
      sourceLabel: 'Textul oficial pe GOV.UK',
      translationNote: 'Textul în română este o traducere. Textul în engleză este formularea oficială din Codul rutier.',
      attribution,
      endorsement,
    };
  }
  if (isBengaliHighwayLanguage(language)) {
    return {
      dir: 'ltr',
      lang: 'bn',
      triggerLabel: 'যুক্তরাজ্যের সড়ক চলাচলের নিয়মাবলি',
      cardKicker: 'যুক্তরাজ্যের সড়ক চলাচলের নিয়মাবলি',
      closeLabel: 'বন্ধ করুন',
      gotItLabel: 'বুঝেছি',
      officialLabel: 'অফিসিয়াল লেখা',
      arabicLabel: 'অনুবাদ',
      sourceLabel: 'GOV.UK-এ অফিসিয়াল লেখা',
      translationNote: 'বাংলা লেখা একটি অনুবাদ। ইংরেজি লেখা Highway Code-এর অফিসিয়াল ভাষ্য।',
      attribution,
      endorsement,
    };
  }
  if (isPersianHighwayLanguage(language)) {
    return {
      dir: 'rtl',
      lang: 'fa',
      triggerLabel: 'مقررات راهنمایی و رانندگی بریتانیا',
      cardKicker: 'مقررات راهنمایی و رانندگی بریتانیا',
      closeLabel: 'بستن',
      gotItLabel: 'متوجه شدم',
      officialLabel: 'متن رسمی',
      arabicLabel: 'ترجمه فارسی',
      sourceLabel: 'متن رسمی در GOV.UK',
      translationNote: 'متن فارسی ترجمه است. متن انگلیسی عبارت رسمی مقررات راهنمایی و رانندگی بریتانیا است.',
      attribution,
      endorsement,
    };
  }
  if (isPortugueseHighwayLanguage(language)) {
    return {
      dir: 'ltr',
      lang: 'pt',
      triggerLabel: 'Highway Code',
      cardKicker: 'Código da Estrada (Highway Code)',
      closeLabel: 'Fechar',
      gotItLabel: 'Percebi',
      officialLabel: 'Texto oficial',
      arabicLabel: 'Tradução',
      sourceLabel: 'Texto oficial em GOV.UK',
      translationNote: 'O texto em português é uma tradução. O texto em inglês é a redação oficial do Highway Code.',
      attribution,
      endorsement,
    };
  }
  if (isUrduHighwayLanguage(language)) {
    return {
      dir: 'rtl',
      lang: 'ur',
      triggerLabel: 'ہائی وے کوڈ',
      cardKicker: 'ہائی وے کوڈ',
      closeLabel: 'بند کریں',
      gotItLabel: 'سمجھ گیا',
      officialLabel: 'سرکاری متن',
      arabicLabel: 'اردو ترجمہ',
      sourceLabel: 'GOV.UK پر سرکاری متن',
      translationNote: 'اردو متن ترجمہ ہے۔ انگریزی متن ہائی وے کوڈ کا سرکاری متن ہے۔',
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
