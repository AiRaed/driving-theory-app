/**
 * Practice Hint dialog copy, focus order, and scroll lock.
 * Presentation only. Does not publish cards or change stored hint text.
 */

export interface PracticeHintCard {
  id: string;
  explanation: string;
  format?: string;
  language?: string;
  image_url?: string | null;
  image_alt?: string | null;
  video_url?: string | null;
  explanation_ar?: string | null;
  explanation_pl?: string | null;
  explanation_ur?: string | null;
  explanation_ro?: string | null;
  explanation_bn?: string | null;
  explanation_fa?: string | null;
  explanation_pt?: string | null;
  arabic_review?: 'approved' | 'draft' | null;
}

export interface HintDialogCopy {
  dir: 'ltr' | 'rtl';
  lang: string;
  languageLabel: string;
  title: string;
  /** Arabic header line. The visible English title stays “Explanation Hint”. */
  cardKicker: string;
  closeLabel: string;
  gotItLabel: string;
  triggerLabel: string;
  videoTitle: string;
  imageAltFallback: string;
  saveLabel: string;
  savedLabel: string;
  loginToSave: string;
  /** Labels the official explanation text. */
  officialLabel: string;
  /** Labels a translation of that official text. */
  arabicTranslationLabel: string;
  disclaimer: string;
  /** Shown only beside LingoTheory images or videos, never as the explanation credit. */
  mediaDisclaimer: string;
}

export interface PageScrollStyle {
  overflow: string;
  position: string;
  top: string;
  left: string;
  right: string;
  width: string;
}

export interface PageScrollLockTarget {
  documentElement: { style: { overflow: string } };
  body: { style: PageScrollStyle };
}

const FORMAT_LABELS: Record<string, { en: string; ar: string }> = {
  text: { en: 'Text', ar: 'نص' },
  diagram: { en: 'Diagram', ar: 'رسم' },
  image: { en: 'Image', ar: 'صورة' },
  video: { en: 'Video', ar: 'فيديو' },
};

export const HINT_DIALOG_FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export function hintCardHasCopy(card: PracticeHintCard | null | undefined): boolean {
  if (!card) return false;
  return [
    card.explanation,
    card.explanation_ar,
    card.explanation_pl,
    card.explanation_ur,
    card.explanation_ro,
    card.explanation_bn,
    card.explanation_fa,
    card.explanation_pt,
  ].some((value) => String(value || '').trim());
}

export function isArabicHintLanguage(language: string | null | undefined): boolean {
  return String(language || '').trim().toLowerCase() === 'ar';
}

export function hintDialogCopy(language: string | null | undefined): HintDialogCopy {
  if (isArabicHintLanguage(language)) {
    return {
      dir: 'rtl',
      lang: 'ar',
      languageLabel: 'العربية',
      title: 'تلميح',
      cardKicker: 'تلميح الشرح',
      closeLabel: 'إغلاق',
      gotItLabel: 'فهمت',
      triggerLabel: 'تلميح',
      videoTitle: 'فيديو التلميح',
      imageAltFallback: 'صورة التلميح',
      saveLabel: 'حفظ البطاقة',
      savedLabel: 'محفوظة',
      loginToSave: 'سجّل الدخول لحفظ البطاقات.',
      officialLabel: 'شرح مراجعة DVSA',
      arabicTranslationLabel: 'ترجمة عربية',
      disclaimer: '',
      mediaDisclaimer:
        'الصور ومقاطع الفيديو مقدَّمة من LingoTheory وهي منفصلة عن مادة المراجعة الخاصة بـ DVSA.',
    };
  }
  if (String(language || '').trim().toLowerCase() === 'ro') {
    return {
      dir: 'ltr',
      lang: 'ro',
      languageLabel: 'Română',
      title: 'Ajutor',
      cardKicker: 'Indiciu de explicație',
      closeLabel: 'Închide',
      gotItLabel: 'Am înțeles',
      triggerLabel: 'Ajutor',
      videoTitle: 'Videoclip explicativ',
      imageAltFallback: 'Imaginea explicației',
      saveLabel: 'Salvează cardul',
      savedLabel: 'Salvat',
      loginToSave: 'Autentifică-te ca să salvezi carduri.',
      officialLabel: 'Explicație de revizuire DVSA',
      arabicTranslationLabel: 'Traducere',
      disclaimer: '',
      mediaDisclaimer:
        'Imaginile și videoclipurile sunt furnizate de LingoTheory și sunt separate de materialul de revizuire DVSA.',
    };
  }
  if (String(language || '').trim().toLowerCase() === 'pl') {
    return {
      dir: 'ltr',
      lang: 'pl',
      languageLabel: 'Polski',
      title: 'Wskazówka',
      cardKicker: 'Wskazówka',
      closeLabel: 'Zamknij',
      gotItLabel: 'Rozumiem',
      triggerLabel: 'Wskazówka',
      videoTitle: 'Wideo ze wskazówką',
      imageAltFallback: 'Obraz wskazówki',
      saveLabel: 'Zapisz kartę',
      savedLabel: 'Zapisano',
      loginToSave: 'Zaloguj się, aby zapisywać karty.',
      officialLabel: 'Wyjaśnienie do pytania DVSA',
      arabicTranslationLabel: 'Tłumaczenie',
      disclaimer: '',
      mediaDisclaimer:
        'Obrazy i filmy pochodzą od LingoTheory i są niezależne od materiałów powtórkowych DVSA.',
    };
  }
  if (String(language || '').trim().toLowerCase() === 'bn') {
    return {
      dir: 'ltr',
      lang: 'bn',
      languageLabel: 'বাংলা',
      title: 'সাহায্য',
      cardKicker: 'ব্যাখ্যামূলক সহায়তা',
      closeLabel: 'বন্ধ করুন',
      gotItLabel: 'বুঝেছি',
      triggerLabel: 'সাহায্য',
      videoTitle: 'ব্যাখ্যার ভিডিও',
      imageAltFallback: 'ব্যাখ্যার ছবি',
      saveLabel: 'কার্ড সংরক্ষণ করুন',
      savedLabel: 'সংরক্ষিত',
      loginToSave: 'কার্ড সংরক্ষণ করতে লগ ইন করুন।',
      officialLabel: 'DVSA রিভিশন ব্যাখ্যা',
      arabicTranslationLabel: 'অনুবাদ',
      disclaimer: '',
      mediaDisclaimer:
        'ছবি ও ভিডিও LingoTheory দিয়েছে, এবং এগুলো DVSA-এর রিভিশন উপকরণ থেকে আলাদা।',
    };
  }
  if (String(language || '').trim().toLowerCase() === 'pt') {
    return {
      dir: 'ltr',
      lang: 'pt',
      languageLabel: 'Português',
      title: 'Ajuda',
      cardKicker: 'Dica explicativa',
      closeLabel: 'Fechar',
      gotItLabel: 'Percebi',
      triggerLabel: 'Ajuda',
      videoTitle: 'Vídeo da explicação',
      imageAltFallback: 'Imagem da explicação',
      saveLabel: 'Guardar cartão',
      savedLabel: 'Guardado',
      loginToSave: 'Inicie sessão para guardar cartões.',
      officialLabel: 'Explicação de revisão da DVSA',
      arabicTranslationLabel: 'Tradução',
      disclaimer: '',
      mediaDisclaimer:
        'As imagens e os vídeos são da LingoTheory e são independentes do material de revisão da DVSA.',
    };
  }
  if (String(language || '').trim().toLowerCase() === 'fa') {
    return {
      dir: 'rtl',
      lang: 'fa',
      languageLabel: 'فارسی',
      title: 'راهنما',
      cardKicker: 'راهنمای توضیحی',
      closeLabel: 'بستن',
      gotItLabel: 'متوجه شدم',
      triggerLabel: 'راهنما',
      videoTitle: 'ویدیوی توضیح',
      imageAltFallback: 'تصویر توضیح',
      saveLabel: 'ذخیره کارت',
      savedLabel: 'ذخیره‌شده',
      loginToSave: 'برای ذخیره کارت‌ها وارد شوید.',
      officialLabel: 'توضیح بازبینی DVSA',
      arabicTranslationLabel: 'ترجمه فارسی',
      disclaimer: '',
      mediaDisclaimer:
        'تصاویر و ویدیوها را LingoTheory ارائه می‌کند و از مطالب بازبینی DVSA جدا هستند.',
    };
  }
  if (String(language || '').trim().toLowerCase() === 'ur') {
    return {
      dir: 'rtl',
      lang: 'ur',
      languageLabel: 'اردو',
      title: 'اشارہ',
      cardKicker: 'وضاحتی اشارہ',
      closeLabel: 'بند کریں',
      gotItLabel: 'سمجھ گیا',
      triggerLabel: 'اشارہ',
      videoTitle: 'اشارے کی ویڈیو',
      imageAltFallback: 'اشارے کی تصویر',
      saveLabel: 'کارڈ محفوظ کریں',
      savedLabel: 'محفوظ',
      loginToSave: 'کارڈ محفوظ کرنے کے لیے لاگ ان کریں۔',
      officialLabel: 'DVSA کی نظرثانی وضاحت',
      arabicTranslationLabel: 'اردو ترجمہ',
      disclaimer: '',
      mediaDisclaimer:
        'تصاویر اور ویڈیوز LingoTheory فراہم کرتا ہے، اور یہ DVSA کے نظرثانی مواد سے الگ ہیں۔',
    };
  }
  const lang = String(language || '').trim().toLowerCase();
  return {
    dir: 'ltr',
    lang: lang && lang !== 'en' ? lang : 'en',
    languageLabel: !lang || lang === 'en' ? 'English' : lang.toUpperCase(),
    title: 'Hint',
    cardKicker: 'Explanation Hint',
    closeLabel: 'Close',
    gotItLabel: 'Got it',
    triggerLabel: 'Hint',
    videoTitle: 'Explanation hint video',
    imageAltFallback: 'Explanation hint',
    saveLabel: 'Save card',
    savedLabel: 'Saved',
    loginToSave: 'Log in to save cards.',
    officialLabel: 'DVSA Revision Explanation',
    arabicTranslationLabel: 'Arabic translation',
    disclaimer: '',
    mediaDisclaimer:
      'Images and videos are provided by LingoTheory and are separate from the DVSA revision material.',
  };
}

/** Visible name for the stored media-type value. Does not change which media renders. */
export function hintFormatLabel(
  format: string | null | undefined,
  language: string | null | undefined
): string {
  const key = String(format || 'text').trim().toLowerCase() || 'text';
  const labels = FORMAT_LABELS[key];
  if (!labels) return key;
  return isArabicHintLanguage(language) ? labels.ar : labels.en;
}

/**
 * Attached media still renders when a URL is present.
 * The format field is a label and an admin override; it does not hide a saved URL.
 */
export function hintMediaVisibility(card: {
  image_url?: string | null;
  video_url?: string | null;
}): { image: boolean; video: boolean } {
  return {
    image: Boolean(card.image_url),
    video: Boolean(card.video_url),
  };
}

/** Next index in a trapped tab cycle. -1 means focus is on the dialog container. */
export function nextDialogFocusIndex(count: number, activeIndex: number, shiftKey: boolean): number {
  if (count <= 0) return -1;
  if (shiftKey) return activeIndex <= 0 ? count - 1 : activeIndex - 1;
  if (activeIndex < 0 || activeIndex >= count - 1) return 0;
  return activeIndex + 1;
}

export function lockPageScroll(
  target: PageScrollLockTarget,
  scrollY: number,
  scrollTo: (y: number) => void
): () => void {
  const htmlOverflow = target.documentElement.style.overflow;
  const prev: PageScrollStyle = {
    overflow: target.body.style.overflow,
    position: target.body.style.position,
    top: target.body.style.top,
    left: target.body.style.left,
    right: target.body.style.right,
    width: target.body.style.width,
  };
  target.documentElement.style.overflow = 'hidden';
  target.body.style.overflow = 'hidden';
  target.body.style.position = 'fixed';
  target.body.style.top = `-${scrollY}px`;
  target.body.style.left = '0';
  target.body.style.right = '0';
  target.body.style.width = '100%';
  return () => {
    target.documentElement.style.overflow = htmlOverflow;
    target.body.style.overflow = prev.overflow;
    target.body.style.position = prev.position;
    target.body.style.top = prev.top;
    target.body.style.left = prev.left;
    target.body.style.right = prev.right;
    target.body.style.width = prev.width;
    scrollTo(scrollY);
  };
}
