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
  lang: 'en' | 'ar';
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
  return {
    text: 'AI-assisted educational illustration',
    dir: 'ltr',
    lang: 'en',
  };
}
