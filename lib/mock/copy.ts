export type MockCopyKey =
  | 'timeRemaining'
  | 'finishTest'
  | 'unansweredTitle'
  | 'unansweredBody'
  | 'submitAnyway'
  | 'keepGoing'
  | 'pass'
  | 'fail'
  | 'correctCount'
  | 'incorrectCount'
  | 'incorrectLabel'
  | 'unansweredCount'
  | 'accuracy'
  | 'timeTaken'
  | 'passMotivation'
  | 'failMotivation'
  | 'perfectMotivation'
  | 'hazardNote'
  | 'reviewIncorrect'
  | 'newMock'
  | 'backToDashboard'
  | 'backToResults'
  | 'incorrectPosition'
  | 'unansweredPosition'
  | 'yourAnswer'
  | 'unanswered'
  | 'correctAnswer'
  | 'dvsaExplanation'
  | 'explanationMissing'
  | 'keywordSection'
  | 'congratsTitle'
  | 'congratsBody'
  | 'previous'
  | 'next'
  | 'submitting'
  | 'submitFailed'
  | 'startFailed'
  | 'retry';

const EN: Record<MockCopyKey, string> = {
  timeRemaining: 'Time remaining',
  finishTest: 'Finish Test',
  unansweredTitle: 'Unanswered questions',
  unansweredBody: 'You have {n} unanswered questions. Submit the test anyway?',
  submitAnyway: 'Submit test',
  keepGoing: 'Continue test',
  pass: 'PASS',
  fail: 'FAIL',
  correctCount: 'Correct answers',
  incorrectCount: 'Incorrect answers',
  incorrectLabel: 'Incorrect',
  unansweredCount: 'Unanswered',
  accuracy: 'Accuracy',
  timeTaken: 'Time taken',
  passMotivation: 'Well done. You reached the pass mark of 43 out of 50 for this multiple-choice mock.',
  failMotivation:
    'The pass mark for this multiple-choice mock is 43 out of 50. Review the questions you missed and try again.',
  perfectMotivation: 'A perfect score. You answered every question in this mock correctly.',
  hazardNote:
    'This mock covers multiple-choice questions only. The official theory test also includes a hazard perception part.',
  reviewIncorrect: 'Review Incorrect Questions ({n})',
  newMock: 'Start a New Mock Test',
  backToDashboard: 'Back to Dashboard',
  backToResults: 'Back to results',
  incorrectPosition: 'Incorrect question {current} of {total}',
  unansweredPosition: 'Unanswered question {current} of {total}',
  yourAnswer: 'Your answer',
  unanswered: 'Unanswered',
  correctAnswer: 'Correct answer',
  dvsaExplanation: 'DVSA Explanation',
  explanationMissing: 'The official explanation for this question is not available.',
  keywordSection: 'Related Keyword Cards',
  congratsTitle: 'Congratulations',
  congratsBody: 'You have no incorrect or unanswered questions.',
  previous: 'Previous',
  next: 'Next',
  submitting: 'Submitting…',
  submitFailed: 'The test could not be submitted. Please try again.',
  startFailed: 'The mock test could not be started. Please try again.',
  retry: 'Try again',
};

const AR: Record<MockCopyKey, string> = {
  timeRemaining: 'الوقت المتبقي',
  finishTest: 'إنهاء الاختبار',
  unansweredTitle: 'أسئلة بلا إجابة',
  unansweredBody: 'لديك {n} من الأسئلة بلا إجابة. هل تريد تسليم الاختبار؟',
  submitAnyway: 'تسليم الاختبار',
  keepGoing: 'متابعة الاختبار',
  pass: 'ناجح',
  fail: 'غير ناجح',
  correctCount: 'الإجابات الصحيحة',
  incorrectCount: 'الإجابات غير الصحيحة',
  incorrectLabel: 'غير صحيح',
  unansweredCount: 'بلا إجابة',
  accuracy: 'نسبة الدقة',
  timeTaken: 'الوقت المستغرق',
  passMotivation: 'أحسنت. وصلت إلى درجة النجاح في هذا الاختبار التجريبي متعدد الخيارات، وهي 43 من 50.',
  failMotivation:
    'درجة النجاح في هذا الاختبار التجريبي متعدد الخيارات هي 43 من 50. راجع الأسئلة التي فاتتك وحاول مرة أخرى.',
  perfectMotivation: 'نتيجة كاملة. أجبت عن كل أسئلة هذا الاختبار التجريبي إجابة صحيحة.',
  hazardNote:
    'يغطي هذا الاختبار أسئلة الاختيار من متعدد فقط. يتضمن الاختبار النظري الرسمي أيضاً قسماً لإدراك المخاطر.',
  reviewIncorrect: 'مراجعة الأسئلة غير الصحيحة ({n})',
  newMock: 'بدء اختبار تجريبي جديد',
  backToDashboard: 'العودة إلى لوحة المتابعة',
  backToResults: 'العودة إلى النتيجة',
  incorrectPosition: 'سؤال غير صحيح {current} من {total}',
  unansweredPosition: 'سؤال بلا إجابة {current} من {total}',
  yourAnswer: 'إجابتك',
  unanswered: 'بلا إجابة',
  correctAnswer: 'الإجابة الصحيحة',
  dvsaExplanation: 'شرح DVSA',
  explanationMissing: 'الشرح الرسمي لهذا السؤال غير متوفر.',
  keywordSection: 'بطاقات الكلمات ذات الصلة',
  congratsTitle: 'أحسنت',
  congratsBody: 'ليست لديك إجابات غير صحيحة أو أسئلة بلا إجابة.',
  previous: 'السابق',
  next: 'التالي',
  submitting: 'جارٍ التسليم…',
  submitFailed: 'تعذر تسليم الاختبار. حاول مرة أخرى.',
  startFailed: 'تعذر بدء الاختبار التجريبي. حاول مرة أخرى.',
  retry: 'حاول مرة أخرى',
};

const PL: Record<MockCopyKey, string> = {
  timeRemaining: 'Pozostały czas',
  finishTest: 'Zakończ test',
  unansweredTitle: 'Pytania bez odpowiedzi',
  unansweredBody: 'Masz {n} pytań bez odpowiedzi. Czy chcesz i tak oddać test?',
  submitAnyway: 'Oddaj test',
  keepGoing: 'Kontynuuj test',
  pass: 'ZALICZONE',
  fail: 'NIEZALICZONE',
  correctCount: 'Poprawne odpowiedzi',
  incorrectCount: 'Niepoprawne odpowiedzi',
  incorrectLabel: 'Niepoprawne',
  unansweredCount: 'Bez odpowiedzi',
  accuracy: 'Dokładność',
  timeTaken: 'Czas',
  passMotivation: 'Brawo. Osiągnięto próg 43 z 50 w tym teście wielokrotnego wyboru.',
  failMotivation:
    'Próg zdania tego testu wielokrotnego wyboru to 43 z 50. Przejrzyj pytania, które poszły źle, i spróbuj ponownie.',
  perfectMotivation: 'Wynik bezbłędny. Wszystkie pytania w tym teście są poprawne.',
  hazardNote:
    'Ten test obejmuje tylko pytania wielokrotnego wyboru. Oficjalny egzamin teoretyczny obejmuje też percepcję zagrożeń.',
  reviewIncorrect: 'Przejrzyj niepoprawne pytania ({n})',
  newMock: 'Zacznij nowy test próbny',
  backToDashboard: 'Powrót do panelu',
  backToResults: 'Powrót do wyniku',
  incorrectPosition: 'Niepoprawne pytanie {current} z {total}',
  unansweredPosition: 'Pytanie bez odpowiedzi {current} z {total}',
  yourAnswer: 'Twoja odpowiedź',
  unanswered: 'Bez odpowiedzi',
  correctAnswer: 'Poprawna odpowiedź',
  dvsaExplanation: 'Wyjaśnienie do pytania DVSA',
  explanationMissing: 'Oficjalne wyjaśnienie tego pytania nie jest dostępne.',
  keywordSection: 'Powiązane karty słownictwa',
  congratsTitle: 'Gratulacje',
  congratsBody: 'Nie masz niepoprawnych odpowiedzi ani pytań bez odpowiedzi.',
  previous: 'Poprzednie',
  next: 'Następne',
  submitting: 'Wysyłanie…',
  submitFailed: 'Nie udało się wysłać testu. Spróbuj ponownie.',
  startFailed: 'Nie udało się rozpocząć testu próbnego. Spróbuj ponownie.',
  retry: 'Spróbuj ponownie',
};

const RO: Record<MockCopyKey, string> = {
  timeRemaining: 'Timp rămas',
  finishTest: 'Încheie testul',
  unansweredTitle: 'Întrebări fără răspuns',
  unansweredBody: 'Ai {n} întrebări fără răspuns. Trimiți testul oricum?',
  submitAnyway: 'Trimite testul',
  keepGoing: 'Continuă testul',
  pass: 'ADMIS',
  fail: 'RESPINS',
  correctCount: 'Răspunsuri corecte',
  incorrectCount: 'Răspunsuri greșite',
  incorrectLabel: 'Greșit',
  unansweredCount: 'Fără răspuns',
  accuracy: 'Acuratețe',
  timeTaken: 'Timpul folosit',
  passMotivation: 'Bravo. Ai atins nota de promovare de 43 din 50 la acest test cu răspunsuri multiple.',
  failMotivation:
    'Nota de promovare pentru acest test cu răspunsuri multiple este 43 din 50. Revizuiește întrebările ratate și încearcă din nou.',
  perfectMotivation: 'Punctaj perfect. Ai răspuns corect la fiecare întrebare din acest test.',
  hazardNote:
    'Acest test acoperă doar întrebările cu răspunsuri multiple. Testul teoretic oficial include și percepția pericolelor.',
  reviewIncorrect: 'Revizuiește întrebările greșite ({n})',
  newMock: 'Începe un test simulare nou',
  backToDashboard: 'Înapoi la panou',
  backToResults: 'Înapoi la rezultat',
  incorrectPosition: 'Întrebare greșită {current} din {total}',
  unansweredPosition: 'Întrebare fără răspuns {current} din {total}',
  yourAnswer: 'Răspunsul tău',
  unanswered: 'Fără răspuns',
  correctAnswer: 'Răspuns corect',
  dvsaExplanation: 'Explicație DVSA',
  explanationMissing: 'Explicația oficială pentru această întrebare nu este disponibilă.',
  keywordSection: 'Carduri de cuvinte legate',
  congratsTitle: 'Felicitări',
  congratsBody: 'Nu ai răspunsuri greșite și nici întrebări fără răspuns.',
  previous: 'Anterior',
  next: 'Următoarea',
  submitting: 'Se trimite…',
  submitFailed: 'Testul nu a putut fi trimis. Încearcă din nou.',
  startFailed: 'Testul simulare nu a putut fi pornit. Încearcă din nou.',
  retry: 'Încearcă din nou',
};

const BN: Record<MockCopyKey, string> = {
  timeRemaining: 'বাকি সময়',
  finishTest: 'টেস্ট শেষ করুন',
  unansweredTitle: 'উত্তরহীন প্রশ্ন',
  unansweredBody: 'আপনার {n}টি প্রশ্নের উত্তর বাকি। তারপরও টেস্ট জমা দেবেন?',
  submitAnyway: 'টেস্ট জমা দিন',
  keepGoing: 'টেস্ট চালিয়ে যান',
  pass: 'পাস',
  fail: 'ফেল',
  correctCount: 'সঠিক উত্তর',
  incorrectCount: 'ভুল উত্তর',
  incorrectLabel: 'ভুল',
  unansweredCount: 'উত্তর হয়নি',
  accuracy: 'নির্ভুলতা',
  timeTaken: 'সময় লেগেছে',
  passMotivation: 'সাবাশ। এই বহুনির্বাচনি মক টেস্টে আপনি 50টির মধ্যে 43 পাস নম্বরে পৌঁছেছেন।',
  failMotivation:
    'এই বহুনির্বাচনি মক টেস্টের পাস নম্বর 50টির মধ্যে 43। যে প্রশ্নগুলো ভুল হয়েছে সেগুলো দেখে আবার চেষ্টা করুন।',
  perfectMotivation: 'নিখুঁত স্কোর। এই মক টেস্টের প্রতিটি প্রশ্নের উত্তর সঠিক।',
  hazardNote:
    'এই মক টেস্ট শুধু বহুনির্বাচনি প্রশ্ন কভার করে। অফিসিয়াল থিওরি টেস্টে হ্যাজার্ড পারসেপশনও থাকে।',
  reviewIncorrect: 'ভুল প্রশ্ন দেখুন ({n})',
  newMock: 'নতুন মক টেস্ট শুরু করুন',
  backToDashboard: 'ড্যাশবোর্ডে ফিরে যান',
  backToResults: 'ফলাফলে ফিরে যান',
  incorrectPosition: 'ভুল প্রশ্ন {current} / {total}',
  unansweredPosition: 'উত্তরহীন প্রশ্ন {current} / {total}',
  yourAnswer: 'আপনার উত্তর',
  unanswered: 'উত্তর হয়নি',
  correctAnswer: 'সঠিক উত্তর',
  dvsaExplanation: 'DVSA ব্যাখ্যা',
  explanationMissing: 'এই প্রশ্নের অফিসিয়াল ব্যাখ্যা পাওয়া যায়নি।',
  keywordSection: 'সম্পর্কিত শব্দার্থ কার্ড',
  congratsTitle: 'অভিনন্দন',
  congratsBody: 'আপনার কোনো ভুল উত্তর বা উত্তরহীন প্রশ্ন নেই।',
  previous: 'আগের',
  next: 'পরের',
  submitting: 'জমা হচ্ছে…',
  submitFailed: 'টেস্ট জমা দেওয়া যায়নি। আবার চেষ্টা করুন।',
  startFailed: 'মক টেস্ট শুরু করা যায়নি। আবার চেষ্টা করুন।',
  retry: 'আবার চেষ্টা করুন',
};

const UR: Record<MockCopyKey, string> = {
  timeRemaining: 'باقی وقت',
  finishTest: 'ٹیسٹ ختم کریں',
  unansweredTitle: 'جواب نہ دیے گئے سوالات',
  unansweredBody: 'آپ کے {n} سوالات کے جواب باقی ہیں۔ کیا پھر بھی ٹیسٹ جمع کریں؟',
  submitAnyway: 'ٹیسٹ جمع کریں',
  keepGoing: 'ٹیسٹ جاری رکھیں',
  pass: 'کامیابی',
  fail: 'ناکامی',
  correctCount: 'درست جواب',
  incorrectCount: 'غلط جواب',
  incorrectLabel: 'غلط',
  unansweredCount: 'جواب نہیں',
  accuracy: 'درستگی',
  timeTaken: 'لگا وقت',
  passMotivation: 'شاباش۔ اس کثیر الانتخابی فرضی ٹیسٹ میں آپ 50 میں سے 43 کے پاس نمبر تک پہنچ گئے۔',
  failMotivation:
    'اس کثیر الانتخابی فرضی ٹیسٹ کا پاس نمبر 50 میں سے 43 ہے۔ جو سوال چھوٹ گئے انہیں دیکھیں اور دوبارہ کوشش کریں۔',
  perfectMotivation: 'مکمل نمبر۔ آپ نے اس فرضی ٹیسٹ کے ہر سوال کا درست جواب دیا۔',
  hazardNote:
    'یہ فرضی ٹیسٹ صرف کثیر الانتخابی سوالات پر ہے۔ سرکاری تھیوری ٹیسٹ میں خطرے کی پہچان بھی شامل ہے۔',
  reviewIncorrect: 'غلط سوالات دیکھیں ({n})',
  newMock: 'نیا فرضی ٹیسٹ شروع کریں',
  backToDashboard: 'ڈیش بورڈ پر واپس',
  backToResults: 'نتیجے پر واپس',
  incorrectPosition: 'غلط سوال {current} از {total}',
  unansweredPosition: 'جواب نہ دیا گیا سوال {current} از {total}',
  yourAnswer: 'آپ کا جواب',
  unanswered: 'جواب نہیں',
  correctAnswer: 'درست جواب',
  dvsaExplanation: 'DVSA کی وضاحت',
  explanationMissing: 'اس سوال کی سرکاری وضاحت دستیاب نہیں۔',
  keywordSection: 'متعلقہ لفظ کارڈ',
  congratsTitle: 'مبارک ہو',
  congratsBody: 'آپ کا کوئی جواب غلط نہیں اور کوئی سوال جواب کے بغیر نہیں۔',
  previous: 'پچھلا',
  next: 'اگلا',
  submitting: 'جمع ہو رہا ہے…',
  submitFailed: 'ٹیسٹ جمع نہیں ہو سکا۔ دوبارہ کوشش کریں۔',
  startFailed: 'فرضی ٹیسٹ شروع نہیں ہو سکا۔ دوبارہ کوشش کریں۔',
  retry: 'دوبارہ کوشش',
};

const PT: Record<MockCopyKey, string> = {
  timeRemaining: 'Tempo restante',
  finishTest: 'Terminar teste',
  unansweredTitle: 'Perguntas sem resposta',
  unansweredBody: 'Tem {n} perguntas sem resposta. Enviar o teste mesmo assim?',
  submitAnyway: 'Enviar teste',
  keepGoing: 'Continuar o teste',
  pass: 'APROVADO',
  fail: 'REPROVADO',
  correctCount: 'Respostas corretas',
  incorrectCount: 'Respostas incorretas',
  incorrectLabel: 'Incorreta',
  unansweredCount: 'Sem resposta',
  accuracy: 'Exatidão',
  timeTaken: 'Tempo gasto',
  passMotivation: 'Muito bem. Atingiu a nota de aprovação de 43 em 50 neste teste simulado de escolha múltipla.',
  failMotivation:
    'A nota de aprovação deste teste simulado de escolha múltipla é 43 em 50. Reveja as perguntas que errou e tente outra vez.',
  perfectMotivation: 'Pontuação perfeita. Respondeu corretamente a todas as perguntas deste teste simulado.',
  hazardNote:
    'Este teste simulado cobre apenas perguntas de escolha múltipla. O exame teórico oficial inclui também uma parte de perceção de perigos.',
  reviewIncorrect: 'Rever perguntas incorretas ({n})',
  newMock: 'Começar um novo teste simulado',
  backToDashboard: 'Voltar ao painel',
  backToResults: 'Voltar aos resultados',
  incorrectPosition: 'Pergunta incorreta {current} de {total}',
  unansweredPosition: 'Pergunta sem resposta {current} de {total}',
  yourAnswer: 'A sua resposta',
  unanswered: 'Sem resposta',
  correctAnswer: 'Resposta correta',
  dvsaExplanation: 'Explicação da DVSA',
  explanationMissing: 'A explicação oficial desta pergunta não está disponível.',
  keywordSection: 'Cartões de palavra relacionados',
  congratsTitle: 'Parabéns',
  congratsBody: 'Não tem perguntas incorretas nem sem resposta.',
  previous: 'Anterior',
  next: 'Seguinte',
  submitting: 'A enviar…',
  submitFailed: 'Não foi possível enviar o teste. Tente novamente.',
  startFailed: 'Não foi possível iniciar o teste simulado. Tente novamente.',
  retry: 'Tentar novamente',
};

const FA: Record<MockCopyKey, string> = {
  timeRemaining: 'زمان باقی‌مانده',
  finishTest: 'پایان آزمون',
  unansweredTitle: 'سؤال‌های بی‌پاسخ',
  unansweredBody: '{n} سؤال هنوز بی‌پاسخ است. باز هم آزمون را ارسال کنید؟',
  submitAnyway: 'ارسال آزمون',
  keepGoing: 'ادامه آزمون',
  pass: 'قبول',
  fail: 'مردود',
  correctCount: 'پاسخ درست',
  incorrectCount: 'پاسخ نادرست',
  incorrectLabel: 'نادرست',
  unansweredCount: 'بی‌پاسخ',
  accuracy: 'دقت',
  timeTaken: 'زمان صرف‌شده',
  passMotivation: 'آفرین. در این آزمون آزمایشی چندگزینه‌ای به نمره قبولی 43 از 50 رسیدید.',
  failMotivation:
    'نمره قبولی این آزمون آزمایشی چندگزینه‌ای 43 از 50 است. سؤال‌هایی را که اشتباه بودند مرور کنید و دوباره تلاش کنید.',
  perfectMotivation: 'نمره کامل. به هر سؤال این آزمون آزمایشی درست پاسخ دادید.',
  hazardNote:
    'این آزمون آزمایشی فقط سؤال‌های چندگزینه‌ای را پوشش می‌دهد. آزمون رسمی تئوری تشخیص خطر را هم شامل می‌شود.',
  reviewIncorrect: 'مرور سؤال‌های نادرست ({n})',
  newMock: 'شروع آزمون آزمایشی جدید',
  backToDashboard: 'بازگشت به داشبورد',
  backToResults: 'بازگشت به نتیجه',
  incorrectPosition: 'سؤال نادرست {current} از {total}',
  unansweredPosition: 'سؤال بی‌پاسخ {current} از {total}',
  yourAnswer: 'پاسخ شما',
  unanswered: 'بی‌پاسخ',
  correctAnswer: 'پاسخ درست',
  dvsaExplanation: 'توضیح DVSA',
  explanationMissing: 'توضیح رسمی این سؤال در دسترس نیست.',
  keywordSection: 'کارت‌های واژه مرتبط',
  congratsTitle: 'تبریک',
  congratsBody: 'هیچ پاسخ نادرست یا سؤال بی‌پاسخی ندارید.',
  previous: 'قبلی',
  next: 'بعدی',
  submitting: 'در حال ارسال…',
  submitFailed: 'آزمون ارسال نشد. دوباره تلاش کنید.',
  startFailed: 'آزمون آزمایشی شروع نشد. دوباره تلاش کنید.',
  retry: 'تلاش دوباره',
};

export function mockCopy(
  lang: string,
  key: MockCopyKey,
  vars?: Record<string, string | number>
): string {
  const table = lang === 'ar' ? AR : lang === 'pl' ? PL : lang === 'ur' ? UR : lang === 'ro' ? RO : lang === 'bn' ? BN : lang === 'pt' ? PT : lang === 'fa' ? FA : EN;
  let text = table[key] || EN[key];
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.replaceAll(`{${name}}`, String(value));
    }
  }
  return text;
}

export function mockDir(lang: string): 'rtl' | 'ltr' {
  return lang === 'ar' || lang === 'ur' || lang === 'fa' ? 'rtl' : 'ltr';
}
