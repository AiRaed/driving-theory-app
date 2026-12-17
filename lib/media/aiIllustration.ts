/**
 * Disclosure for LingoTheory educational illustrations.
 *
 * Confirmed AI-assisted illustrations are the files stored for Keyword Cards
 * and Explanation Hints. Official DVSA question media, sign artwork, videos,
 * and anything without that store path stay unlabeled.
 */

const CONFIRMED_STORES = ['keyword-cards/', 'learning-cards/'] as const;
const REJECTED_STORES = ['dvsa-v2/', 'theory-images/', '/uploads/'] as const;

export interface AiIllustrationCaption {
  text: string;
  dir: 'ltr' | 'rtl';
  lang: 'en' | 'ar' | 'ro' | 'pl' | 'ur' | 'pt' | 'fa' | 'bn';
}

function mediaPath(value: string | null | undefined): string {
  const raw = String(value || '').trim();
  if (!raw) return '';
  try {
    return decodeURIComponent(new URL(raw).pathname).toLowerCase();
  } catch {
    return decodeURIComponent(raw.split(/[?#]/)[0]).toLowerCase();
  }
}

export function isConfirmedAiAssistedIllustration(
  imageUrl: string | null | undefined,
  storagePath?: string | null
): boolean {
  const url = String(imageUrl || '').trim();
  if (!url || /\.(mp4|webm|ogg)(\?|#|$)/i.test(url)) return false;
  const path = `${mediaPath(storagePath)} ${mediaPath(url)}`;
  if (!path.trim()) return false;
  if (REJECTED_STORES.some((store) => path.includes(store))) return false;
  return CONFIRMED_STORES.some((store) => path.includes(store));
}

export function aiIllustrationCaption(language: string | null | undefined): AiIllustrationCaption {
  if (String(language || '').trim().toLowerCase() === 'ar') {
    return {
      text: 'صورة توضيحية تعليمية بمساعدة الذكاء الاصطناعي',
      dir: 'rtl',
      lang: 'ar',
    };
  }
  if (String(language || '').trim().toLowerCase() === 'ro') {
    return {
      text: 'Ilustrație educațională asistată de inteligența artificială',
      dir: 'ltr',
      lang: 'ro',
    };
  }
  if (String(language || '').trim().toLowerCase() === 'pl') {
    return {
      text: 'Ilustracja edukacyjna wspomagana przez sztuczną inteligencję',
      dir: 'ltr',
      lang: 'pl',
    };
  }
  if (String(language || '').trim().toLowerCase() === 'ur') {
    return {
      text: 'مصنوعی ذہانت سے معاون تعلیمی تصویر',
      dir: 'rtl',
      lang: 'ur',
    };
  }
  if (String(language || '').trim().toLowerCase() === 'pt') {
    return {
      text: 'Ilustração educativa assistida por inteligência artificial',
      dir: 'ltr',
      lang: 'pt',
    };
  }
  if (String(language || '').trim().toLowerCase() === 'bn') {
    return {
      text: 'কৃত্রিম বুদ্ধিমত্তার সহায়তায় তৈরি শিক্ষামূলক চিত্র',
      dir: 'ltr',
      lang: 'bn',
    };
  }
  if (String(language || '').trim().toLowerCase() === 'fa') {
    return {
      text: 'تصویر آموزشی با کمک هوش مصنوعی',
      dir: 'rtl',
      lang: 'fa',
    };
  }
  return {
    text: 'AI-assisted educational illustration',
    dir: 'ltr',
    lang: 'en',
  };
}
