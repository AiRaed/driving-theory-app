export type ProgressCopyLang = 'en' | 'ar' | 'pl' | 'ur' | 'ro' | 'bn' | 'pt' | 'fa';

export interface ProgressCopy {
  title: string;
  completion: string;
  completedOf: string;
  correct: string;
  incorrect: string;
  remaining: string;
  unavailable: string;
  saveFailed: string;
  loading: string;
  restartTitle: string;
  practiseAgain: string;
  totalQuestions: string;
  retryIncorrect: string;
  retryIncorrectHelp: string;
  retryNone: string;
  restartAll: string;
  restartAllHelp: string;
  cancel: string;
  retrySessionLabel: string;
  reviewed: string;
  corrected: string;
  remainingIncorrect: string;
  retryRemaining: string;
  backToTopics: string;
  allCorrected: string;
  motivateStart: string;
  motivateContinue: string;
  motivateComplete: string;
  motivateReview: string;
  motivateEmptyBank: string;
}

const EN: ProgressCopy = {
  title: 'Your Learning Progress',
  completion: 'Completion',
  completedOf: '{answered} of {total}',
  correct: 'Correct',
  incorrect: 'Incorrect',
  remaining: 'Remaining',
  unavailable: 'Progress could not be loaded.',
  saveFailed: 'Progress could not be saved. You can submit this answer again.',
  loading: 'Loading progress',
  restartTitle: 'Restart Practice',
  practiseAgain: 'Practise {topic} Again',
  totalQuestions: 'Total questions',
  retryIncorrect: 'Retry Incorrect Questions ({n})',
  retryIncorrectHelp: 'Focus on the questions you got wrong.',
  retryNone: 'No incorrect questions to retry.',
  restartAll: 'Restart All Questions ({n})',
  restartAllHelp: 'Practise the entire topic again.',
  cancel: 'Cancel',
  retrySessionLabel: 'Retry Incorrect Questions',
  reviewed: 'Questions reviewed',
  corrected: 'Questions corrected during this session',
  remainingIncorrect: 'Incorrect questions remaining in this topic',
  retryRemaining: 'Retry Remaining Incorrect Questions ({n})',
  backToTopics: 'Back to Practice Topics',
  allCorrected: 'Great work! You have corrected all your incorrect answers in this topic.',
  motivateStart: 'Start with one question. Each answer moves this forward.',
  motivateContinue: 'You are building momentum. Keep going.',
  motivateComplete: 'Every published question is answered. Excellent work.',
  motivateReview: 'Every question is answered. Review the ones you missed.',
  motivateEmptyBank: 'Published questions will appear here when they are available.',
};

const AR: ProgressCopy = {
  title: 'تقدّمك في التعلّم',
  completion: 'نسبة الإكمال',
  completedOf: '{answered} من {total}',
  correct: 'صحيحة',
  incorrect: 'غير صحيحة',
  remaining: 'متبقية',
  unavailable: 'تعذّر تحميل التقدّم.',
  saveFailed: 'تعذّر حفظ التقدّم. يمكنك إرسال هذه الإجابة مرة أخرى.',
  loading: 'جارٍ تحميل التقدّم',
  restartTitle: 'إعادة التدريب',
  practiseAgain: 'تدرّب على {topic} مرة أخرى',
  totalQuestions: 'إجمالي الأسئلة',
  retryIncorrect: 'إعادة الأسئلة غير الصحيحة ({n})',
  retryIncorrectHelp: 'ركّز على الأسئلة التي أخطأت فيها.',
  retryNone: 'لا توجد أسئلة غير صحيحة لإعادتها.',
  restartAll: 'إعادة كل الأسئلة ({n})',
  restartAllHelp: 'تدرّب على الموضوع كاملاً مرة أخرى.',
  cancel: 'إلغاء',
  retrySessionLabel: 'إعادة الأسئلة غير الصحيحة',
  reviewed: 'الأسئلة التي راجعتها',
  corrected: 'الأسئلة التي صحّحتها في هذه الجلسة',
  remainingIncorrect: 'الأسئلة غير الصحيحة المتبقية في هذا الموضوع',
  retryRemaining: 'إعادة الأسئلة غير الصحيحة المتبقية ({n})',
  backToTopics: 'العودة إلى مواضيع التدريب',
  allCorrected: 'أحسنت! لقد صحّحت كل إجاباتك غير الصحيحة في هذا الموضوع.',
  motivateStart: 'ابدأ بسؤال واحد. كل إجابة تحرّك هذا التقدّم.',
  motivateContinue: 'أنت تتقدّم بثبات. واصل التدريب.',
  motivateComplete: 'أجبت عن كل الأسئلة المنشورة. أحسنت.',
  motivateReview: 'أجبت عن كل الأسئلة. راجع ما لم تكن إجابته صحيحة.',
  motivateEmptyBank: 'ستظهر الأسئلة المنشورة هنا عندما تصبح متاحة.',
};

const PL: ProgressCopy = {
  title: 'Twój postęp w nauce',
  completion: 'Ukończenie',
  completedOf: '{answered} z {total}',
  correct: 'Poprawne',
  incorrect: 'Niepoprawne',
  remaining: 'Pozostałe',
  unavailable: 'Nie udało się wczytać postępu.',
  saveFailed: 'Nie udało się zapisać postępu. Możesz wysłać tę odpowiedź ponownie.',
  loading: 'Wczytywanie postępu',
  restartTitle: 'Zacznij ćwiczenie od nowa',
  practiseAgain: 'Ćwicz {topic} ponownie',
  totalQuestions: 'Wszystkie pytania',
  retryIncorrect: 'Powtórz niepoprawne pytania ({n})',
  retryIncorrectHelp: 'Skup się na pytaniach, które poszły źle.',
  retryNone: 'Brak niepoprawnych pytań do powtórki.',
  restartAll: 'Zacznij wszystkie pytania od nowa ({n})',
  restartAllHelp: 'Przećwicz cały temat jeszcze raz.',
  cancel: 'Anuluj',
  retrySessionLabel: 'Powtórka niepoprawnych pytań',
  reviewed: 'Przejrzane pytania',
  corrected: 'Poprawione w tej sesji',
  remainingIncorrect: 'Pozostałe niepoprawne pytania w tym temacie',
  retryRemaining: 'Powtórz pozostałe niepoprawne pytania ({n})',
  backToTopics: 'Powrót do tematów ćwiczeń',
  allCorrected: 'Świetna robota. Poprawiono wszystkie niepoprawne odpowiedzi w tym temacie.',
  motivateStart: 'Zacznij od jednego pytania. Każda odpowiedź przesuwa ten postęp.',
  motivateContinue: 'Nabierasz tempa. Tak trzymaj.',
  motivateComplete: 'Odpowiedziano na wszystkie opublikowane pytania. Doskonała praca.',
  motivateReview: 'Odpowiedziano na wszystkie pytania. Przejrzyj te, które poszły źle.',
  motivateEmptyBank: 'Opublikowane pytania pojawią się tutaj, gdy będą dostępne.',
};

const RO: ProgressCopy = {
  title: 'Progresul tău la învățare',
  completion: 'Finalizare',
  completedOf: '{answered} din {total}',
  correct: 'Corecte',
  incorrect: 'Greșite',
  remaining: 'Rămase',
  unavailable: 'Progresul nu a putut fi încărcat.',
  saveFailed: 'Progresul nu a putut fi salvat. Poți trimite din nou acest răspuns.',
  loading: 'Se încarcă progresul',
  restartTitle: 'Reia exersarea',
  practiseAgain: 'Exersează din nou {topic}',
  totalQuestions: 'Total întrebări',
  retryIncorrect: 'Reia întrebările greșite ({n})',
  retryIncorrectHelp: 'Concentrează-te pe întrebările la care ai greșit.',
  retryNone: 'Nu există întrebări greșite de reluat.',
  restartAll: 'Reia toate întrebările ({n})',
  restartAllHelp: 'Exersează din nou întreaga temă.',
  cancel: 'Anulează',
  retrySessionLabel: 'Reluarea întrebărilor greșite',
  reviewed: 'Întrebări revăzute',
  corrected: 'Corectate în această sesiune',
  remainingIncorrect: 'Întrebări greșite rămase la această temă',
  retryRemaining: 'Reia întrebările greșite rămase ({n})',
  backToTopics: 'Înapoi la temele de exersare',
  allCorrected: 'Foarte bine. Ai corectat toate răspunsurile greșite la această temă.',
  motivateStart: 'Începe cu o întrebare. Fiecare răspuns mută acest progres.',
  motivateContinue: 'Prinzi ritm. Continuă.',
  motivateComplete: 'Ai răspuns la toate întrebările publicate. Excelent.',
  motivateReview: 'Ai răspuns la toate întrebările. Revizuiește-le pe cele greșite.',
  motivateEmptyBank: 'Întrebările publicate vor apărea aici când sunt disponibile.',
};

const BN: ProgressCopy = {
  title: 'আপনার শেখার অগ্রগতি',
  completion: 'সম্পন্ন',
  completedOf: '{total}টির মধ্যে {answered}',
  correct: 'সঠিক',
  incorrect: 'ভুল',
  remaining: 'বাকি',
  unavailable: 'অগ্রগতি লোড করা যায়নি।',
  saveFailed: 'অগ্রগতি সংরক্ষণ করা যায়নি। আপনি এই উত্তর আবার জমা দিতে পারেন।',
  loading: 'অগ্রগতি লোড হচ্ছে',
  restartTitle: 'অনুশীলন আবার শুরু করুন',
  practiseAgain: '{topic} আবার অনুশীলন করুন',
  totalQuestions: 'মোট প্রশ্ন',
  retryIncorrect: 'ভুল প্রশ্ন আবার করুন ({n})',
  retryIncorrectHelp: 'যে প্রশ্নগুলোর উত্তর ভুল হয়েছে, সেগুলোতে মনোযোগ দিন।',
  retryNone: 'আবার করার মতো কোনো ভুল প্রশ্ন নেই।',
  restartAll: 'সব প্রশ্ন আবার শুরু করুন ({n})',
  restartAllHelp: 'পুরো বিষয়টি আবার অনুশীলন করুন।',
  cancel: 'বাতিল',
  retrySessionLabel: 'ভুল প্রশ্ন আবার করা',
  reviewed: 'দেখা প্রশ্ন',
  corrected: 'এই সেশনে শুধরে নেওয়া প্রশ্ন',
  remainingIncorrect: 'এই বিষয়ে বাকি ভুল প্রশ্ন',
  retryRemaining: 'বাকি ভুল প্রশ্ন আবার করুন ({n})',
  backToTopics: 'অনুশীলনের বিষয়ে ফিরে যান',
  allCorrected: 'দারুণ। আপনি এই বিষয়ের সব ভুল উত্তর শুধরে নিয়েছেন।',
  motivateStart: 'একটি প্রশ্ন দিয়ে শুরু করুন। প্রতিটি উত্তর এই অগ্রগতি এগিয়ে নেয়।',
  motivateContinue: 'আপনি গতি পাচ্ছেন। চালিয়ে যান।',
  motivateComplete: 'প্রতিটি প্রকাশিত প্রশ্নের উত্তর দেওয়া হয়েছে। চমৎকার।',
  motivateReview: 'প্রতিটি প্রশ্নের উত্তর দেওয়া হয়েছে। যেগুলো ভুল হয়েছে সেগুলো দেখে নিন।',
  motivateEmptyBank: 'প্রকাশিত প্রশ্ন পাওয়া গেলে এখানে দেখা যাবে।',
};

const UR: ProgressCopy = {
  title: 'آپ کی سیکھنے کی پیش رفت',
  completion: 'تکمیل',
  completedOf: '{answered} از {total}',
  correct: 'درست',
  incorrect: 'غلط',
  remaining: 'باقی',
  unavailable: 'پیش رفت لوڈ نہیں ہو سکی۔',
  saveFailed: 'پیش رفت محفوظ نہیں ہو سکی۔ آپ یہ جواب دوبارہ جمع کر سکتے ہیں۔',
  loading: 'پیش رفت لوڈ ہو رہی ہے',
  restartTitle: 'مشق دوبارہ شروع کریں',
  practiseAgain: '{topic} کی مشق دوبارہ کریں',
  totalQuestions: 'کل سوالات',
  retryIncorrect: 'غلط سوالات دوبارہ حل کریں ({n})',
  retryIncorrectHelp: 'جن سوالات کے جواب غلط تھے، ان پر توجہ دیں۔',
  retryNone: 'دوبارہ حل کرنے کے لیے کوئی غلط سوال نہیں۔',
  restartAll: 'تمام سوالات دوبارہ شروع کریں ({n})',
  restartAllHelp: 'پورا موضوع دوبارہ مشق کریں۔',
  cancel: 'منسوخ',
  retrySessionLabel: 'غلط سوالات کی دہرائی',
  reviewed: 'دیکھے گئے سوالات',
  corrected: 'اس سیشن میں درست کیے گئے سوالات',
  remainingIncorrect: 'اس موضوع میں باقی غلط سوالات',
  retryRemaining: 'باقی غلط سوالات دوبارہ حل کریں ({n})',
  backToTopics: 'مشق کے موضوعات پر واپس',
  allCorrected: 'شاباش! آپ نے اس موضوع کے تمام غلط جواب درست کر لیے۔',
  motivateStart: 'ایک سوال سے شروع کریں۔ ہر جواب اس پیش رفت کو آگے بڑھاتا ہے۔',
  motivateContinue: 'آپ رفتار پکڑ رہے ہیں۔ جاری رکھیں۔',
  motivateComplete: 'ہر شائع شدہ سوال کا جواب دے دیا گیا ہے۔ بہترین کام۔',
  motivateReview: 'ہر سوال کا جواب دے دیا گیا ہے۔ جنہیں چھوڑ دیا، انہیں دوبارہ دیکھیں۔',
  motivateEmptyBank: 'شائع شدہ سوالات دستیاب ہونے پر یہاں نظر آئیں گے۔',
};

const PT: ProgressCopy = {
  title: 'O seu progresso de aprendizagem',
  completion: 'Conclusão',
  completedOf: '{answered} de {total}',
  correct: 'Corretas',
  incorrect: 'Incorretas',
  remaining: 'Por responder',
  unavailable: 'Não foi possível carregar o progresso.',
  saveFailed: 'Não foi possível guardar o progresso. Pode enviar esta resposta outra vez.',
  loading: 'A carregar o progresso',
  restartTitle: 'Recomeçar a prática',
  practiseAgain: 'Praticar {topic} outra vez',
  totalQuestions: 'Total de perguntas',
  retryIncorrect: 'Repetir perguntas incorretas ({n})',
  retryIncorrectHelp: 'Concentre-se nas perguntas que errou.',
  retryNone: 'Não há perguntas incorretas para repetir.',
  restartAll: 'Recomeçar todas as perguntas ({n})',
  restartAllHelp: 'Pratique o tema inteiro outra vez.',
  cancel: 'Cancelar',
  retrySessionLabel: 'Repetir perguntas incorretas',
  reviewed: 'Perguntas revistas',
  corrected: 'Perguntas corrigidas nesta sessão',
  remainingIncorrect: 'Perguntas incorretas que restam neste tema',
  retryRemaining: 'Repetir as perguntas incorretas restantes ({n})',
  backToTopics: 'Voltar aos temas de prática',
  allCorrected: 'Muito bem. Corrigiu todas as respostas incorretas deste tema.',
  motivateStart: 'Comece por uma pergunta. Cada resposta faz este progresso avançar.',
  motivateContinue: 'Está a ganhar ritmo. Continue.',
  motivateComplete: 'Todas as perguntas publicadas estão respondidas. Excelente.',
  motivateReview: 'Todas as perguntas estão respondidas. Reveja as que errou.',
  motivateEmptyBank: 'As perguntas publicadas aparecem aqui quando estiverem disponíveis.',
};

const FA: ProgressCopy = {
  title: 'پیشرفت یادگیری شما',
  completion: 'تکمیل',
  completedOf: '{answered} از {total}',
  correct: 'درست',
  incorrect: 'نادرست',
  remaining: 'باقی‌مانده',
  unavailable: 'پیشرفت بارگذاری نشد.',
  saveFailed: 'پیشرفت ذخیره نشد. می‌توانید این پاسخ را دوباره ارسال کنید.',
  loading: 'در حال بارگذاری پیشرفت',
  restartTitle: 'شروع دوباره تمرین',
  practiseAgain: 'تمرین دوباره {topic}',
  totalQuestions: 'کل سؤال‌ها',
  retryIncorrect: 'حل دوباره سؤال‌های نادرست ({n})',
  retryIncorrectHelp: 'روی سؤال‌هایی تمرکز کنید که پاسخ نادرست داشتند.',
  retryNone: 'سؤال نادرستی برای تکرار نیست.',
  restartAll: 'شروع دوباره همه سؤال‌ها ({n})',
  restartAllHelp: 'کل موضوع را دوباره تمرین کنید.',
  cancel: 'لغو',
  retrySessionLabel: 'تکرار سؤال‌های نادرست',
  reviewed: 'سؤال‌های مرورشده',
  corrected: 'درست‌شده در این نشست',
  remainingIncorrect: 'سؤال‌های نادرست باقی‌مانده در این موضوع',
  retryRemaining: 'تکرار سؤال‌های نادرست باقی‌مانده ({n})',
  backToTopics: 'بازگشت به موضوع‌های تمرین',
  allCorrected: 'آفرین. همه پاسخ‌های نادرست این موضوع را درست کردید.',
  motivateStart: 'با یک سؤال شروع کنید. هر پاسخ این پیشرفت را جلو می‌برد.',
  motivateContinue: 'ریتم گرفته‌اید. ادامه دهید.',
  motivateComplete: 'به همه سؤال‌های منتشرشده پاسخ دادید. عالی است.',
  motivateReview: 'به همه سؤال‌ها پاسخ دادید. آن‌هایی را که اشتباه بودند مرور کنید.',
  motivateEmptyBank: 'سؤال‌های منتشرشده وقتی در دسترس باشند اینجا دیده می‌شوند.',
};

export function progressCopy(lang: string): ProgressCopy {
  if (lang === 'ar') return AR;
  if (lang === 'pl') return PL;
  if (lang === 'ur') return UR;
  if (lang === 'ro') return RO;
  if (lang === 'bn') return BN;
  if (lang === 'pt') return PT;
  if (lang === 'fa') return FA;
  return EN;
}

export function progressDir(lang: string): 'rtl' | 'ltr' {
  return lang === 'ar' || lang === 'ur' || lang === 'fa' ? 'rtl' : 'ltr';
}

export function progressDocumentLang(lang: string): 'en' | 'ar' | 'pl' | 'ur' | 'ro' | 'bn' | 'pt' | 'fa' {
  if (lang === 'ar') return 'ar';
  if (lang === 'pl') return 'pl';
  if (lang === 'ur') return 'ur';
  if (lang === 'ro') return 'ro';
  if (lang === 'bn') return 'bn';
  if (lang === 'pt') return 'pt';
  if (lang === 'fa') return 'fa';
  return 'en';
}

export function fillProgress(template: string, values: Record<string, number | string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));
}

/** Supportive line for the dashboard card. Uses the real counts only. */
export function progressMotivation(
  lang: string,
  progress: { total: number; answered: number; incorrect: number }
): string {
  const copy = progressCopy(lang);
  if (progress.total <= 0) return copy.motivateEmptyBank;
  if (progress.answered <= 0) return copy.motivateStart;
  if (progress.answered >= progress.total) {
    return progress.incorrect > 0 ? copy.motivateReview : copy.motivateComplete;
  }
  return copy.motivateContinue;
}
