/**
 * Import unreviewed Arabic V2 drafts into the existing Supabase rows.
 *
 * Authorized only with:
 *   --apply --confirm-shared-supabase --i-authorize-unreviewed-arabic-drafts
 *
 * Writes Arabic columns only. Does not publish, does not mark human-reviewed,
 * and does not change English text, correct answers, status, V1 rows,
 * payments, trial limits, saved cards, or keyword links.
 */

import fs from 'node:fs';
import path from 'node:path';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const EXPECTED_QUESTIONS = 758;
const EXPECTED_HINTS = 547;
const EXPECTED_REVIEW_LATER = 57;
const EXPECTED_KEYWORDS = 290;

type QuestionDraft = {
  id: string;
  question: string;
  answers: string[];
  explanation: string;
  human_reviewed?: boolean;
  published?: boolean;
  review_status?: string;
};

type HintDraft = {
  question_id: string;
  arabic: string;
  provisional?: boolean;
  human_reviewed?: boolean;
  published?: boolean;
  review_status?: string;
};

type KeywordDraft = {
  draft_id: string;
  term_en: string;
  term_normalized: string;
  translation_ar: string;
  explanation_ar: string;
  human_reviewed?: boolean;
  published?: boolean;
  review_status?: string;
  question_ids: string[];
};

type DbQuestion = {
  id: string;
  status: string;
  content_version: string | null;
  question_en: string;
  answer_1_en: string;
  answer_2_en: string;
  answer_3_en: string;
  answer_4_en: string;
  explanation_en: string | null;
  correct_answer: number;
  question_ar: string | null;
  answer_1_ar: string | null;
  answer_2_ar: string | null;
  answer_3_ar: string | null;
  answer_4_ar: string | null;
  explanation_ar: string | null;
  translations: Record<string, unknown> | null;
};

type StagingQuestion = {
  id: string;
  promptEn: string;
  explanationEn: string;
  correctAnswer: number;
  options: Array<{ en?: string }>;
};

function loadEnvLocal(cwd: string) {
  const envPath = path.join(cwd, '.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i <= 0) continue;
    const k = t.slice(0, i).trim();
    let v = t.slice(i + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    if (!process.env[k]) process.env[k] = v;
  }
}

function norm(value: string | null | undefined): string {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

async function fetchAll<T>(
  supabase: SupabaseClient,
  table: string,
  select: string,
  apply?: (query: ReturnType<SupabaseClient['from']> extends never ? never : any) => any
): Promise<T[]> {
  const pageSize = 1000;
  const rows: T[] = [];
  for (let from = 0; ; from += pageSize) {
    let query = supabase.from(table).select(select).range(from, from + pageSize - 1);
    if (apply) query = apply(query);
    const { data, error } = await query;
    if (error) throw new Error(`${table}: ${error.message}`);
    const batch = (data || []) as T[];
    rows.push(...batch);
    if (batch.length < pageSize) break;
  }
  return rows;
}

async function countRows(supabase: SupabaseClient, table: string): Promise<number | null> {
  const { count, error } = await supabase.from(table).select('*', { count: 'exact', head: true });
  if (error) return null;
  return count ?? 0;
}

async function pool<T>(items: T[], size: number, worker: (item: T) => Promise<void>) {
  let index = 0;
  async function run() {
    while (index < items.length) {
      const current = items[index];
      index += 1;
      await worker(current);
    }
  }
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, () => run()));
}

function assertAuthorized(argv: string[]) {
  const ok =
    argv.includes('--apply') &&
    argv.includes('--confirm-shared-supabase') &&
    argv.includes('--i-authorize-unreviewed-arabic-drafts');
  if (!ok) {
    throw new Error(
      'Refusing import. Required: --apply --confirm-shared-supabase --i-authorize-unreviewed-arabic-drafts'
    );
  }
}

async function main() {
  const argv = process.argv.slice(2);
  assertAuthorized(argv);
  loadEnvLocal(process.cwd());
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Missing Supabase service credentials');

  const root = process.cwd();
  const questionFile = JSON.parse(
    fs.readFileSync(path.join(root, 'local-data/dvsa/staging/ar-question-drafts.json'), 'utf8')
  ) as { questions: QuestionDraft[]; human_reviewed?: boolean; published?: boolean };
  const hintFile = JSON.parse(
    fs.readFileSync(path.join(root, 'data/ar-explanation-hint-drafts.json'), 'utf8')
  ) as { drafts: HintDraft[]; human_reviewed?: boolean; published?: boolean; review_later?: number };
  const keywordFile = JSON.parse(
    fs.readFileSync(path.join(root, 'data/ar-keyword-translations.json'), 'utf8')
  ) as { keywords: KeywordDraft[]; human_reviewed?: boolean; published?: boolean };
  const staging = JSON.parse(
    fs.readFileSync(path.join(root, 'local-data/dvsa/staging/questions.v2.json'), 'utf8')
  ) as { questions: StagingQuestion[] };
  const englishHints = JSON.parse(
    fs.readFileSync(path.join(root, 'data/explanation-hint-drafts.json'), 'utf8')
  ) as { drafts: Array<{ question_id: string; suggested_format?: string; provisional?: boolean }> };

  if (questionFile.human_reviewed !== false || questionFile.published !== false) {
    throw new Error('Question draft file is not an unreviewed unpublished draft');
  }
  if (questionFile.questions.length !== EXPECTED_QUESTIONS) {
    throw new Error(`Expected ${EXPECTED_QUESTIONS} question drafts`);
  }
  if (hintFile.drafts.length !== EXPECTED_HINTS || hintFile.review_later !== EXPECTED_REVIEW_LATER) {
    throw new Error('Hint draft counts are not 547 with 57 review_later');
  }
  if (keywordFile.keywords.length !== EXPECTED_KEYWORDS) {
    throw new Error(`Expected ${EXPECTED_KEYWORDS} keyword drafts`);
  }
  for (const row of [...questionFile.questions, ...hintFile.drafts, ...keywordFile.keywords]) {
    if (row.human_reviewed !== false || row.published !== false || row.review_status !== 'draft') {
      throw new Error('A draft row is marked reviewed or published');
    }
  }

  const stagingById = new Map(staging.questions.map((row) => [row.id, row]));
  const hintFormat = new Map(
    englishHints.drafts.map((row) => [row.question_id, row.suggested_format || 'text'])
  );
  const englishProvisional = new Map(
    englishHints.drafts.map((row) => [row.question_id, row.provisional === true])
  );
  for (const hint of hintFile.drafts) {
    if (Boolean(hint.provisional) !== englishProvisional.get(hint.question_id)) {
      throw new Error(`Provisional flag drifted for ${hint.question_id}`);
    }
  }

  const supabase = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const questions = await fetchAll<DbQuestion>(
    supabase,
    'questions',
    'id,status,content_version,question_en,answer_1_en,answer_2_en,answer_3_en,answer_4_en,explanation_en,correct_answer,question_ar,answer_1_ar,answer_2_ar,answer_3_ar,answer_4_ar,explanation_ar,translations'
  );
  const publishedV2 = questions.filter((row) => row.status === 'published' && row.content_version === 'v2');
  const archived = questions.filter((row) => row.status === 'archived');
  if (publishedV2.length !== EXPECTED_QUESTIONS) {
    throw new Error(`Published V2 count is ${publishedV2.length}, expected ${EXPECTED_QUESTIONS}`);
  }
  const archivedBefore = archived.length;

  const dbById = new Map(publishedV2.map((row) => [row.id, row]));
  const draftById = new Map(questionFile.questions.map((row) => [row.id, row]));
  if (draftById.size !== EXPECTED_QUESTIONS) throw new Error('Duplicate question draft ids');

  const questionConflicts: string[] = [];
  for (const draft of questionFile.questions) {
    const db = dbById.get(draft.id);
    const source = stagingById.get(draft.id);
    if (!db || !source) throw new Error(`Question ${draft.id} is not a published V2 row`);
    const answers = [db.answer_1_en, db.answer_2_en, db.answer_3_en, db.answer_4_en].map(norm);
    const sourceAnswers = (source.options || []).map((option) => norm(option.en));
    const aligned =
      norm(db.question_en) === norm(source.promptEn) &&
      answers.join('\n') === sourceAnswers.join('\n') &&
      norm(db.explanation_en) === norm(source.explanationEn) &&
      Number(db.correct_answer) === Number(source.correctAnswer);
    if (!aligned) throw new Error(`English alignment failed for ${draft.id}`);
    if (draft.answers.length !== 4) throw new Error(`${draft.id} does not have four answers`);
    const existingAr = [db.question_ar, db.answer_1_ar, db.answer_2_ar, db.answer_3_ar, db.answer_4_ar, db.explanation_ar]
      .map(norm)
      .filter(Boolean);
    const same =
      norm(db.question_ar) === norm(draft.question) &&
      [0, 1, 2, 3].every((index) => norm(db[`answer_${index + 1}_ar` as keyof DbQuestion] as string) === norm(draft.answers[index])) &&
      norm(db.explanation_ar) === norm(draft.explanation);
    if (existingAr.length && !same) questionConflicts.push(draft.id);
  }
  if (questionConflicts.length) {
    throw new Error(`Refusing to overwrite existing Arabic on ${questionConflicts.slice(0, 8).join(', ')}`);
  }

  const existingHints = await fetchAll<{
    id: string;
    question_id: string;
    language: string;
    explanation: string;
    status: string;
    notes: string | null;
    format: string;
    published_at: string | null;
  }>(supabase, 'explanation_cards', 'id,question_id,language,explanation,status,notes,format,published_at');
  const existingKeywords = await fetchAll<{
    id: string;
    term_en: string;
    term_normalized: string;
    translation_ar: string | null;
    explanation_ar: string | null;
    explanation_en: string | null;
    status: string;
  }>(supabase, 'keywords', 'id,term_en,term_normalized,translation_ar,explanation_ar,explanation_en,status');
  const linkCount = await countRows(supabase, 'keyword_question_links');
  const savedCount = await countRows(supabase, 'saved_cards');
  const profileCount = await countRows(supabase, 'profiles');
  const paymentCount = await countRows(supabase, 'payments');
  const keywordSaveCount = await countRows(supabase, 'keyword_saves');

  const keywordByTerm = new Map(existingKeywords.map((row) => [row.term_normalized, row]));
  const keywordConflicts: string[] = [];
  for (const draft of keywordFile.keywords) {
    const db = keywordByTerm.get(draft.term_normalized);
    if (!db) throw new Error(`Keyword not in database: ${draft.term_en}`);
    if (norm(db.term_en) !== norm(draft.term_en)) throw new Error(`Keyword term changed: ${draft.term_en}`);
    const existing = norm(db.translation_ar) || norm(db.explanation_ar);
    const same = norm(db.translation_ar) === norm(draft.translation_ar) && norm(db.explanation_ar) === norm(draft.explanation_ar);
    if (existing && !same) keywordConflicts.push(draft.term_en);
  }
  if (keywordConflicts.length) {
    throw new Error(`Refusing to overwrite keyword Arabic: ${keywordConflicts.slice(0, 8).join(', ')}`);
  }

  const missingHintIds = hintFile.drafts
    .map((row) => row.question_id)
    .filter((id) => !dbById.has(id));
  if (missingHintIds.length) {
    throw new Error(`Hint ids are not published V2 questions: ${missingHintIds.slice(0, 8).join(', ')}`);
  }

  const arHints = existingHints.filter((row) => row.language === 'ar');
  const ab2828 = arHints.find((row) => row.question_id === 'AB2828') || null;
  const abDraft = hintFile.drafts.find((row) => row.question_id === 'AB2828');
  if (!abDraft) throw new Error('AB2828 Arabic hint draft is missing');
  const ab2828Conflict = Boolean(ab2828 && norm(ab2828.explanation) && norm(ab2828.explanation) !== norm(abDraft.arabic));
  const otherAr = arHints.filter((row) => row.question_id !== 'AB2828');
  if (otherAr.length) {
    throw new Error(`Unexpected Arabic hints already stored: ${otherAr.map((row) => row.question_id).join(', ')}`);
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupDir = path.join(root, 'local-data/dvsa/backups', `arabic-import-${stamp}`);
  fs.mkdirSync(backupDir, { recursive: true });
  const untouched = {
    archived_questions: archivedBefore,
    keyword_question_links: linkCount,
    saved_cards: savedCount,
    profiles: profileCount,
    payments: paymentCount,
    keyword_saves: keywordSaveCount,
    explanation_cards: existingHints.length,
  };
  fs.writeFileSync(
    path.join(backupDir, 'published-v2-before.json'),
    JSON.stringify(
      publishedV2.map((row) => ({
        id: row.id,
        status: row.status,
        content_version: row.content_version,
        correct_answer: row.correct_answer,
        question_en: row.question_en,
        answer_1_en: row.answer_1_en,
        answer_2_en: row.answer_2_en,
        answer_3_en: row.answer_3_en,
        answer_4_en: row.answer_4_en,
        explanation_en: row.explanation_en,
        question_ar: row.question_ar,
        answer_1_ar: row.answer_1_ar,
        answer_2_ar: row.answer_2_ar,
        answer_3_ar: row.answer_3_ar,
        answer_4_ar: row.answer_4_ar,
        explanation_ar: row.explanation_ar,
        translations: row.translations,
      })),
      null,
      2
    )
  );
  fs.writeFileSync(path.join(backupDir, 'explanation-cards-before.json'), JSON.stringify(existingHints, null, 2));
  fs.writeFileSync(path.join(backupDir, 'keywords-before.json'), JSON.stringify(existingKeywords, null, 2));
  fs.writeFileSync(
    path.join(backupDir, 'manifest.json'),
    JSON.stringify(
      {
        created_at: new Date().toISOString(),
        human_reviewed: false,
        published_hints: false,
        ab2828_conflict: ab2828Conflict,
        ab2828_preserved: ab2828Conflict,
        untouched,
      },
      null,
      2
    )
  );

  let questionsWritten = 0;
  await pool(questionFile.questions, 8, async (draft) => {
    const db = dbById.get(draft.id);
    if (!db) throw new Error(`Missing ${draft.id} during write`);
    const already =
      norm(db.question_ar) === norm(draft.question) &&
      norm(db.explanation_ar) === norm(draft.explanation);
    if (already) return;
    const translations = {
      ...(db.translations && typeof db.translations === 'object' && !Array.isArray(db.translations) ? db.translations : {}),
      ar: {
        question: draft.question,
        answers: [draft.answers[0], draft.answers[1], draft.answers[2], draft.answers[3]],
        explanation: draft.explanation,
      },
    };
    const { data, error } = await supabase
      .from('questions')
      .update({
        question_ar: draft.question,
        answer_1_ar: draft.answers[0] || '',
        answer_2_ar: draft.answers[1] || '',
        answer_3_ar: draft.answers[2] || '',
        answer_4_ar: draft.answers[3] || '',
        explanation_ar: draft.explanation,
        translations,
      })
      .eq('id', draft.id)
      .eq('status', 'published')
      .eq('content_version', 'v2')
      .select('id,status,content_version,question_en,correct_answer,question_ar')
      .maybeSingle();
    if (error) throw new Error(`${draft.id}: ${error.message}`);
    if (!data || data.question_en !== db.question_en || Number(data.correct_answer) !== Number(db.correct_answer)) {
      throw new Error(`${draft.id}: English or correct answer changed, or the row was not updated`);
    }
    if (data.status !== 'published' || data.content_version !== 'v2') {
      throw new Error(`${draft.id}: status or content version changed`);
    }
    questionsWritten += 1;
  });

  let hintsInserted = 0;
  let hintsSkipped = 0;
  for (const draft of hintFile.drafts) {
    if (draft.question_id === 'AB2828' && ab2828Conflict) {
      hintsSkipped += 1;
      continue;
    }
    if (draft.question_id === 'AB2828' && ab2828 && norm(ab2828.explanation) === norm(draft.arabic)) {
      hintsSkipped += 1;
      continue;
    }
    const format = hintFormat.get(draft.question_id);
    const safeFormat = format === 'diagram' || format === 'image' || format === 'video' || format === 'text' ? format : 'text';
    const { error } = await supabase.from('explanation_cards').insert({
      question_id: draft.question_id,
      language: 'ar',
      explanation: draft.arabic,
      format: safeFormat,
      status: 'draft',
      published_at: null,
      notes: draft.provisional
        ? 'provisional=true; review_later; human_reviewed=false; not_published'
        : 'provisional=false; human_reviewed=false; not_published',
    });
    if (error) throw new Error(`hint ${draft.question_id}: ${error.message}`);
    hintsInserted += 1;
  }

  let keywordsWritten = 0;
  await pool(keywordFile.keywords, 8, async (draft) => {
    const db = keywordByTerm.get(draft.term_normalized);
    if (!db) throw new Error(`Missing keyword ${draft.term_en}`);
    if (norm(db.translation_ar) === norm(draft.translation_ar) && norm(db.explanation_ar) === norm(draft.explanation_ar)) {
      return;
    }
    const { data, error } = await supabase
      .from('keywords')
      .update({
        translation_ar: draft.translation_ar,
        explanation_ar: draft.explanation_ar,
      })
      .eq('id', db.id)
      .eq('term_normalized', draft.term_normalized)
      .select('id,status,term_en,translation_ar')
      .maybeSingle();
    if (error) throw new Error(`${draft.term_en}: ${error.message}`);
    if (!data || data.status !== db.status || norm(data.term_en) !== norm(db.term_en)) {
      throw new Error(`${draft.term_en}: status or English term changed`);
    }
    keywordsWritten += 1;
  });

  const afterQuestions = await fetchAll<DbQuestion>(
    supabase,
    'questions',
    'id,status,content_version,question_en,answer_1_en,answer_2_en,answer_3_en,answer_4_en,explanation_en,correct_answer,question_ar,answer_1_ar,answer_2_ar,answer_3_ar,answer_4_ar,explanation_ar,translations'
  );
  const afterV2 = afterQuestions.filter((row) => row.status === 'published' && row.content_version === 'v2');
  const afterArchived = afterQuestions.filter((row) => row.status === 'archived').length;
  if (afterV2.length !== EXPECTED_QUESTIONS || afterArchived !== archivedBefore) {
    throw new Error('Question status counts changed');
  }
  let arabicComplete = 0;
  let englishDrift = 0;
  for (const row of afterV2) {
    const before = dbById.get(row.id);
    const draft = draftById.get(row.id);
    if (!before || !draft) throw new Error(`Missing verification row ${row.id}`);
    if (
      norm(row.question_en) !== norm(before.question_en) ||
      norm(row.answer_1_en) !== norm(before.answer_1_en) ||
      norm(row.answer_2_en) !== norm(before.answer_2_en) ||
      norm(row.answer_3_en) !== norm(before.answer_3_en) ||
      norm(row.answer_4_en) !== norm(before.answer_4_en) ||
      norm(row.explanation_en) !== norm(before.explanation_en) ||
      Number(row.correct_answer) !== Number(before.correct_answer)
    ) {
      englishDrift += 1;
    }
    const answersOk = [0, 1, 2, 3].every(
      (index) => norm(row[`answer_${index + 1}_ar` as keyof DbQuestion] as string) === norm(draft.answers[index])
    );
    const translation = (row.translations || {}) as { ar?: { question?: string } };
    if (
      norm(row.question_ar) === norm(draft.question) &&
      answersOk &&
      norm(row.explanation_ar) === norm(draft.explanation) &&
      norm(translation.ar?.question) === norm(draft.question)
    ) {
      arabicComplete += 1;
    }
  }
  if (englishDrift) throw new Error(`English drifted on ${englishDrift} rows`);
  if (arabicComplete !== EXPECTED_QUESTIONS) {
    throw new Error(`Arabic complete on ${arabicComplete} of ${EXPECTED_QUESTIONS}`);
  }

  const afterHints = await fetchAll<{ question_id: string; language: string; status: string; notes: string | null; explanation: string }>(
    supabase,
    'explanation_cards',
    'question_id,language,status,notes,explanation'
  );
  const afterAr = afterHints.filter((row) => row.language === 'ar');
  const afterProvisional = afterAr.filter((row) => String(row.notes || '').includes('provisional=true')).length;
  const preserved = afterAr.find((row) => row.question_id === 'AB2828');
  if (!preserved) throw new Error('AB2828 Arabic hint is missing after import');
  if (ab2828Conflict && norm(preserved.explanation) !== norm(ab2828?.explanation)) {
    throw new Error('AB2828 conflict was not preserved');
  }
  if (afterAr.some((row) => row.status !== 'draft')) throw new Error('An Arabic hint is not draft');
  if (!ab2828Conflict && afterProvisional !== EXPECTED_REVIEW_LATER) {
    throw new Error(`Provisional notes count is ${afterProvisional}`);
  }

  const afterKeywords = await fetchAll<{ term_normalized: string; translation_ar: string | null; explanation_ar: string | null; status: string }>(
    supabase,
    'keywords',
    'term_normalized,translation_ar,explanation_ar,status'
  );
  let keywordArabic = 0;
  let keywordStatusDrift = 0;
  for (const draft of keywordFile.keywords) {
    const before = keywordByTerm.get(draft.term_normalized);
    const after = afterKeywords.find((row) => row.term_normalized === draft.term_normalized);
    if (!before || !after) throw new Error(`Keyword missing after import: ${draft.term_en}`);
    if (after.status !== before.status) keywordStatusDrift += 1;
    if (norm(after.translation_ar) === norm(draft.translation_ar) && norm(after.explanation_ar) === norm(draft.explanation_ar)) {
      keywordArabic += 1;
    }
  }

  const afterUntouched = {
    archived_questions: afterArchived,
    keyword_question_links: await countRows(supabase, 'keyword_question_links'),
    saved_cards: await countRows(supabase, 'saved_cards'),
    profiles: await countRows(supabase, 'profiles'),
    payments: await countRows(supabase, 'payments'),
    keyword_saves: await countRows(supabase, 'keyword_saves'),
    explanation_cards: afterHints.length,
  };

  const report = {
    ok: englishDrift === 0 && arabicComplete === EXPECTED_QUESTIONS && keywordArabic === EXPECTED_KEYWORDS && keywordStatusDrift === 0,
    human_reviewed: false,
    questions_written: questionsWritten,
    questions_arabic_complete: arabicComplete,
    hints_inserted: hintsInserted,
    hints_skipped: hintsSkipped,
    hints_arabic_draft: afterAr.length,
    hints_provisional_notes: afterProvisional,
    ab2828_conflict: ab2828Conflict,
    ab2828_preserved: ab2828Conflict,
    ab2828_status: preserved?.status,
    keywords_written: keywordsWritten,
    keywords_arabic_complete: keywordArabic,
    keyword_status_drift: keywordStatusDrift,
    english_drift: englishDrift,
    before: untouched,
    after: afterUntouched,
    backup: backupDir,
  };
  fs.writeFileSync(path.join(backupDir, 'result.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  if (!report.ok) process.exit(1);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
