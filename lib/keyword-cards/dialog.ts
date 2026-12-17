/**
 * Practice Keyword dialog copy.
 * English blocks stay LTR. Arabic blocks stay RTL and use the app Arabic font
 * via the global [dir="rtl"] rule. This module does not publish cards.
 */

export interface KeywordDialogCopy {
  dir: 'ltr' | 'rtl';
  lang: string;
  title: string;
  cardKicker: string;
  triggerLabel: string;
  closeLabel: string;
  gotItLabel: string;
  saveLabel: string;
  unsaveLabel: string;
  previousLabel: string;
  nextLabel: string;
  chooseLabel: string;
  learnMoreLabel: string;
  imageAltFallback: string;
  englishHeading: string;
  arabicHeading: string;
  disclaimer: string;
  loginToSave: string;
}

export function isArabicKeywordLanguage(language: string | null | undefined): boolean {
  return String(language || '').trim().toLowerCase() === 'ar';
}

export function isPolishKeywordLanguage(language: string | null | undefined): boolean {
  return String(language || '').trim().toLowerCase() === 'pl';
}

export function isUrduKeywordLanguage(language: string | null | undefined): boolean {
  return String(language || '').trim().toLowerCase() === 'ur';
}

export function isRomanianKeywordLanguage(language: string | null | undefined): boolean {
  return String(language || '').trim().toLowerCase() === 'ro';
}

export function isBengaliKeywordLanguage(language: string | null | undefined): boolean {
  return String(language || '').trim().toLowerCase() === 'bn';
}

export function isPersianKeywordLanguage(language: string | null | undefined): boolean {
  return String(language || '').trim().toLowerCase() === 'fa';
}

export function isPortugueseKeywordLanguage(language: string | null | undefined): boolean {
  return String(language || '').trim().toLowerCase() === 'pt';
}

export function keywordDialogCopy(language: string | null | undefined): KeywordDialogCopy {
  if (isArabicKeywordLanguage(language)) {
    return {
      dir: 'rtl',
      lang: 'ar',
      title: 'كلمات',
      cardKicker: 'بطاقة كلمة',
      triggerLabel: 'كلمات',
      closeLabel: 'إغلاق',
      gotItLabel: 'فهمت',
      saveLabel: 'حفظ البطاقة',
      unsaveLabel: 'محفوظة',
      previousLabel: 'السابق',
      nextLabel: 'التالي',
      chooseLabel: 'اختر الكلمة',
      learnMoreLabel: 'اعرف المزيد',
      imageAltFallback: 'صورة الكلمة',
      englishHeading: 'English',
      arabicHeading: 'العربية',
      disclaimer:
        'أُعدّت بطاقة الكلمة هذه من قِبل LingoTheory كدعم تعليمي إضافي، وهي ليست جزءاً من مادة المراجعة الخاصة بـ DVSA.',
      loginToSave: 'سجّل الدخول لحفظ البطاقات.',
    };
  }
  if (isPolishKeywordLanguage(language)) {
    return {
      dir: 'ltr',
      lang: 'pl',
      title: 'Słownictwo',
      cardKicker: 'Karta słownictwa',
      triggerLabel: 'Słowa',
      closeLabel: 'Zamknij',
      gotItLabel: 'Rozumiem',
      saveLabel: 'Zapisz kartę',
      unsaveLabel: 'Zapisano',
      previousLabel: 'Poprzednia',
      nextLabel: 'Następna',
      chooseLabel: 'Wybierz słowo',
      learnMoreLabel: 'Dowiedz się więcej',
      imageAltFallback: 'Obraz słowa',
      englishHeading: 'English',
      arabicHeading: 'Polski',
      disclaimer:
        'Tę kartę słownictwa przygotowało LingoTheory jako dodatkową pomoc w nauce. Nie jest ona częścią materiałów powtórkowych DVSA.',
      loginToSave: 'Zaloguj się, aby zapisywać karty.',
    };
  }
  if (isRomanianKeywordLanguage(language)) {
    return {
      dir: 'ltr',
      lang: 'ro',
      title: 'Cuvinte',
      cardKicker: 'Card de vocabular',
      triggerLabel: 'Cuvinte',
      closeLabel: 'Închide',
      gotItLabel: 'Am înțeles',
      saveLabel: 'Salvează cardul',
      unsaveLabel: 'Salvat',
      previousLabel: 'Anterior',
      nextLabel: 'Următorul',
      chooseLabel: 'Alege cuvântul',
      learnMoreLabel: 'Află mai multe',
      imageAltFallback: 'Imaginea cuvântului',
      englishHeading: 'English',
      arabicHeading: 'Română',
      disclaimer:
        'Acest card de cuvânt a fost creat de LingoTheory ca sprijin suplimentar de învățare și nu face parte din materialul de revizuire DVSA.',
      loginToSave: 'Autentifică-te ca să salvezi carduri.',
    };
  }
  if (isBengaliKeywordLanguage(language)) {
    return {
      dir: 'ltr',
      lang: 'bn',
      title: 'শব্দ',
      cardKicker: 'শব্দার্থ কার্ড',
      triggerLabel: 'শব্দ',
      closeLabel: 'বন্ধ করুন',
      gotItLabel: 'বুঝেছি',
      saveLabel: 'কার্ড সংরক্ষণ করুন',
      unsaveLabel: 'সংরক্ষিত',
      previousLabel: 'আগের',
      nextLabel: 'পরের',
      chooseLabel: 'শব্দ বেছে নিন',
      learnMoreLabel: 'আরও জানুন',
      imageAltFallback: 'শব্দের ছবি',
      englishHeading: 'English',
      arabicHeading: 'বাংলা',
      disclaimer:
        'এই শব্দার্থ কার্ড LingoTheory অতিরিক্ত শেখার সহায়তা হিসেবে তৈরি করেছে, এবং এটি DVSA-এর রিভিশন উপকরণের অংশ নয়।',
      loginToSave: 'কার্ড সংরক্ষণ করতে লগ ইন করুন।',
    };
  }
  if (isPortugueseKeywordLanguage(language)) {
    return {
      dir: 'ltr',
      lang: 'pt',
      title: 'Palavras',
      cardKicker: 'Cartão de vocabulário',
      triggerLabel: 'Palavras',
      closeLabel: 'Fechar',
      gotItLabel: 'Percebi',
      saveLabel: 'Guardar cartão',
      unsaveLabel: 'Guardado',
      previousLabel: 'Anterior',
      nextLabel: 'Seguinte',
      chooseLabel: 'Escolher a palavra',
      learnMoreLabel: 'Saber mais',
      imageAltFallback: 'Imagem da palavra',
      englishHeading: 'English',
      arabicHeading: 'Português',
      disclaimer:
        'Este cartão de vocabulário foi criado pela LingoTheory como apoio extra de aprendizagem e não faz parte do material de revisão da DVSA.',
      loginToSave: 'Inicie sessão para guardar cartões.',
    };
  }
  if (isPersianKeywordLanguage(language)) {
    return {
      dir: 'rtl',
      lang: 'fa',
      title: 'واژه‌ها',
      cardKicker: 'کارت واژگان',
      triggerLabel: 'واژه‌ها',
      closeLabel: 'بستن',
      gotItLabel: 'متوجه شدم',
      saveLabel: 'ذخیره کارت',
      unsaveLabel: 'ذخیره‌شده',
      previousLabel: 'قبلی',
      nextLabel: 'بعدی',
      chooseLabel: 'واژه را انتخاب کنید',
      learnMoreLabel: 'بیشتر بدانید',
      imageAltFallback: 'تصویر واژه',
      englishHeading: 'English',
      arabicHeading: 'فارسی',
      disclaimer:
        'این کارت واژگان را LingoTheory به‌عنوان پشتیبانی یادگیری اضافی ساخته است و بخشی از مطالب بازبینی DVSA نیست.',
      loginToSave: 'برای ذخیره کارت‌ها وارد شوید.',
    };
  }
  if (isUrduKeywordLanguage(language)) {
    return {
      dir: 'rtl',
      lang: 'ur',
      title: 'الفاظ',
      cardKicker: 'اہم لفظ کا کارڈ',
      triggerLabel: 'الفاظ',
      closeLabel: 'بند کریں',
      gotItLabel: 'سمجھ گیا',
      saveLabel: 'کارڈ محفوظ کریں',
      unsaveLabel: 'محفوظ',
      previousLabel: 'پچھلا',
      nextLabel: 'اگلا',
      chooseLabel: 'لفظ منتخب کریں',
      learnMoreLabel: 'مزید جانیں',
      imageAltFallback: 'لفظ کی تصویر',
      englishHeading: 'English',
      arabicHeading: 'اردو',
      disclaimer:
        'یہ اہم لفظ کا کارڈ LingoTheory نے اضافی تعلیمی مدد کے طور پر بنایا ہے، اور یہ DVSA کے نظرثانی مواد کا حصہ نہیں۔',
      loginToSave: 'کارڈ محفوظ کرنے کے لیے لاگ ان کریں۔',
    };
  }
  return {
    dir: 'ltr',
    lang: 'en',
    title: 'Keywords',
    cardKicker: 'Keyword card',
    triggerLabel: 'Keywords',
    closeLabel: 'Close',
    gotItLabel: 'Got it',
    saveLabel: 'Save card',
    unsaveLabel: 'Saved',
    previousLabel: 'Previous',
    nextLabel: 'Next',
    chooseLabel: 'Choose keyword',
    learnMoreLabel: 'Learn more',
    imageAltFallback: 'Keyword image',
    englishHeading: 'English',
    arabicHeading: 'Arabic',
    disclaimer:
      'This keyword card has been created by LingoTheory as additional learning support and is not part of the DVSA revision material.',
    loginToSave: 'Log in to save cards.',
  };
}
