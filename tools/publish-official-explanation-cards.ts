/**
 * Publish one English Explanation Card per published V2 question.
 * The card text is the exact questions.explanation_en value.
 *
 * Dry run:
 *   npx ts-node --compiler-options '{"module":"commonjs"}' tools/publish-official-explanation-cards.ts
 *
 * Apply:
 *   npx ts-node --compiler-options '{"module":"commonjs"}' tools/publish-official-explanation-cards.ts --apply --confirm-shared-supabase
 *
 * Does not deploy, does not change questions, and does not change keyword tables.
 * Previous explanation-card rows are written to local-data before any update.
 */

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { createHash, randomUUID } from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

const OFFICIAL_NOTES =
  'Official DVSA explanation text from questions.explanation_en. Images, videos and AI-assisted illustration labels are LingoTheory media and stay separate.';

const CARD_COLUMNS =
  'id, question_id, language, explanation, format, image_url, image_alt, video_url, status, notes, created_at, updated_at, created_by, updated_by, published_at';

const COUNT_TABLES = [
  'keywords',
  'keyword_cards',
  'keyword_terms',
  'keyword_card_questions',
  'explanation_card_recommendations',
];

type QuestionRow = {
  id: string;
  explanation_en: string | null;
  explanation_ar: string | null;
};

type CardRow = {
  id: string;
  question_id: string;
  language: string;
  explanation: string;
  format: string;
  image_url: string | null;
  image_alt: string | null;
  video_url: string | null;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
  published_at: string | null;
};

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const index = trimmed.indexOf('=');
    if (index <= 0) continue;
    const key = trimmed.slice(0, index).trim();
    let value = trimmed.slice(index + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

function numberTokens(text: string): string[] {
  return String(text || '').match(/\d+(?:\.\d+)?/g) || [];
}

function multisetDiff(expected: string[], actual: string[]) {
  const rest = [...actual];
  const missing: string[] = [];
  for (const token of expected) {
    const index = rest.indexOf(token);
    if (index === -1) missing.push(token);
    else rest.splice(index, 1);
  }
  return { missing, extra: rest };
}

function hashRows(rows: CardRow[]): string {
  const stable = rows
    .map((row) =>
      [
        row.id,
        row.question_id,
        row.language,
        row.status,
        row.explanation,
        row.image_url,
        row.image_alt,
        row.video_url,
        row.format,
        row.notes,
      ].join('\u0001')
    )
    .sort()
    .join('\n');
  return createHash('sha256').update(stable).digest('hex');
}

async function fetchAll<T>(
  supabase: SupabaseClient,
  table: string,
  columns: string,
  filters?: Record<string, string>
): Promise<T[]> {
  const pageSize = 500;
  const rows: T[] = [];
  for (let from = 0; ; from += pageSize) {
    let query = supabase.from(table).select(columns).order('id', { ascending: true });
    for (const [key, value] of Object.entries(filters || {})) {
      query = query.eq(key, value);
    }
    const { data, error } = await query.range(from, from + pageSize - 1);
    if (error) throw new Error(`${table}: ${error.message}`);
    const batch = (data || []) as T[];
    rows.push(...batch);
    if (batch.length < pageSize) break;
  }
  return rows;
}

async function counts(supabase: SupabaseClient): Promise<Record<string, number | string>> {
  const out: Record<string, number | string> = {};
  for (const table of COUNT_TABLES) {
    const { count, error } = await supabase.from(table).select('*', { count: 'exact', head: true });
    out[table] = error ? error.message : count ?? 0;
  }
  return out;
}

function arabicReport(questions: QuestionRow[]) {
  const empty: string[] = [];
  const noArabicLetters: string[] = [];
  const sameAsEnglish: string[] = [];
  const numberMismatches: Array<{ id: string; missing: string[]; extra: string[] }> = [];
  const short: string[] = [];
  for (const question of questions) {
    const english = typeof question.explanation_en === 'string' ? question.explanation_en : '';
    const arabic = typeof question.explanation_ar === 'string' ? question.explanation_ar : '';
    if (!arabic.trim()) {
      empty.push(question.id);
      continue;
    }
    if (!/[\u0600-\u06FF]/.test(arabic)) noArabicLetters.push(question.id);
    if (arabic.trim() === english.trim()) sameAsEnglish.push(question.id);
    const diff = multisetDiff(numberTokens(english), numberTokens(arabic));
    if (diff.missing.length || diff.extra.length) {
      numberMismatches.push({ id: question.id, missing: diff.missing, extra: diff.extra });
    }
    if (english.trim().length > 80 && arabic.trim().length < english.trim().length * 0.35) {
      short.push(question.id);
    }
  }
  return {
    questions: questions.length,
    explanation_ar_present: questions.length - empty.length,
    empty,
    noArabicLetters,
    sameAsEnglish,
    numberMismatches,
    possiblyShort: short,
  };
}

function mediaKey(card: CardRow) {
  return [card.format, card.image_url, card.image_alt, card.video_url].join('\u0001');
}

async function main() {
  loadEnvLocal();
  const apply = process.argv.includes('--apply');
  const confirmed = process.argv.includes('--confirm-shared-supabase');
  if (apply && !confirmed) {
    console.error('Refusing to write. Re-run with --apply --confirm-shared-supabase');
    process.exit(1);
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
  }
  const supabase = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const questions = await fetchAll<QuestionRow>(
    supabase,
    'questions',
    'id, explanation_en, explanation_ar',
    { status: 'published', content_version: 'v2' }
  );
  const cards = await fetchAll<CardRow>(supabase, 'explanation_cards', CARD_COLUMNS);
  const beforeCounts = await counts(supabase);
  const arabicCards = cards.filter((card) => card.language === 'ar');
  const arabicHash = hashRows(arabicCards);
  const englishCards = cards.filter((card) => card.language === 'en');
  const englishByQuestion = new Map(englishCards.map((card) => [card.question_id, card]));
  const questionIds = new Set(questions.map((question) => question.id));
  const emptyEnglish = questions.filter((question) => !String(question.explanation_en || '').length);
  const arabic = arabicReport(questions);

  const now = new Date().toISOString();
  const payloads = questions.map((question) => {
    const existing = englishByQuestion.get(question.id);
    const row: Record<string, unknown> = {
      question_id: question.id,
      language: 'en',
      explanation: question.explanation_en,
      format: existing?.format || 'text',
      image_url: existing?.image_url ?? null,
      image_alt: existing?.image_alt ?? null,
      video_url: existing?.video_url ?? null,
      status: 'published',
      notes: OFFICIAL_NOTES,
      published_at: existing?.status === 'published' && existing.published_at ? existing.published_at : now,
    };
    row.id = existing?.id || randomUUID();
    return row;
  });

  console.log(
    JSON.stringify(
      {
        mode: apply ? 'apply' : 'dry-run',
        publishedV2Questions: questions.length,
        emptyExplanationEn: emptyEnglish.map((question) => question.id),
        existingExplanationCards: cards.length,
        existingEnglishCards: englishCards.length,
        existingArabicCards: arabicCards.length,
        englishCardsToCreate: questions.filter((question) => !englishByQuestion.has(question.id)).length,
        englishCardsToUpdate: questions.filter((question) => englishByQuestion.has(question.id)).length,
        englishCardsOutsideV2: englishCards.filter((card) => !questionIds.has(card.question_id)).map((card) => card.question_id),
        cardsWithImage: englishCards.filter((card) => card.image_url).length,
        cardsWithVideo: englishCards.filter((card) => card.video_url).length,
        untouchedCounts: beforeCounts,
        arabic,
      },
      null,
      2
    )
  );

  if (!apply) return;
  if (questions.length !== 758) {
    throw new Error(`Expected 758 published V2 questions, found ${questions.length}`);
  }
  if (emptyEnglish.length) {
    throw new Error(`Refusing to publish empty official text: ${emptyEnglish.map((q) => q.id).join(', ')}`);
  }

  const stamp = now.replace(/[:.]/g, '-');
  const backupDir = path.join(process.cwd(), 'local-data', 'dvsa', 'backups');
  fs.mkdirSync(backupDir, { recursive: true });
  const backupPath = path.join(backupDir, `explanation-cards-before-official-${stamp}.json`);
  fs.writeFileSync(
    backupPath,
    JSON.stringify(
      {
        created_at: now,
        purpose: 'Previous Explanation Card rows before official DVSA explanation text replaced the card body.',
        explanation_cards: cards,
        arabic_audit: arabic,
      },
      null,
      2
    )
  );
  console.log(`Backup written: ${backupPath}`);

  const chunkSize = 40;
  for (let index = 0; index < payloads.length; index += chunkSize) {
    const chunk = payloads.slice(index, index + chunkSize);
    const { error } = await supabase.from('explanation_cards').upsert(chunk, {
      onConflict: 'question_id,language',
    });
    if (error) throw new Error(`Upsert failed at ${index}: ${error.message}`);
  }

  const afterCards = await fetchAll<CardRow>(supabase, 'explanation_cards', CARD_COLUMNS);
  const afterCounts = await counts(supabase);
  const afterArabic = afterCards.filter((card) => card.language === 'ar');
  const afterEnglish = afterCards.filter((card) => card.language === 'en' && questionIds.has(card.question_id));
  const afterByQuestion = new Map(afterEnglish.map((card) => [card.question_id, card]));
  const mismatches: string[] = [];
  const mediaChanges: string[] = [];
  for (const question of questions) {
    const card = afterByQuestion.get(question.id);
    if (!card) {
      mismatches.push(`${question.id}: missing card`);
      continue;
    }
    if (card.status !== 'published') mismatches.push(`${question.id}: status ${card.status}`);
    if (card.explanation !== question.explanation_en) mismatches.push(`${question.id}: text differs`);
    const previous = englishByQuestion.get(question.id);
    if (previous && mediaKey(previous) !== mediaKey(card)) mediaChanges.push(question.id);
    if (previous && previous.id !== card.id) mismatches.push(`${question.id}: id changed`);
  }
  const publishedOfficial = questions.filter((question) => {
    const card = afterByQuestion.get(question.id);
    return card?.status === 'published' && card.explanation === question.explanation_en;
  }).length;
  const countDrift = COUNT_TABLES.filter((table) => beforeCounts[table] !== afterCounts[table]);
  const arabicUnchanged = hashRows(afterArabic) === arabicHash;

  if (!arabicUnchanged || countDrift.length || mismatches.length || mediaChanges.length || publishedOfficial !== 758) {
    console.error(
      JSON.stringify(
        {
          publishedOfficial,
          mismatches: mismatches.slice(0, 30),
          mediaChanges,
          countDrift,
          arabicUnchanged,
          beforeCounts,
          afterCounts,
        },
        null,
        2
      )
    );
    throw new Error('Verification failed. Backup is still on disk. No keyword rows were intentionally written.');
  }

  const storePath = path.join(process.cwd(), 'local-data', 'learning-cards', 'store.json');
  if (fs.existsSync(storePath)) {
    const store = JSON.parse(fs.readFileSync(storePath, 'utf8')) as {
      explanation_cards: CardRow[];
      [key: string]: unknown;
    };
    const preserved = JSON.stringify({
      keyword_terms: store.keyword_terms,
      keyword_cards: store.keyword_cards,
      keyword_card_questions: store.keyword_card_questions,
      saved_cards: store.saved_cards,
      overrides: store.overrides,
    });
    const localEnglish = new Map(
      store.explanation_cards.filter((card) => card.language === 'en').map((card) => [card.question_id, card])
    );
    const localOther = store.explanation_cards.filter((card) => card.language !== 'en');
    store.explanation_cards = [
      ...questions.map((question) => {
        const remote = afterByQuestion.get(question.id)!;
        const existing = localEnglish.get(question.id);
        return {
          id: existing?.id || remote.id,
          question_id: remote.question_id,
          language: 'en',
          explanation: remote.explanation,
          format: remote.format,
          image_url: remote.image_url,
          image_alt: remote.image_alt,
          video_url: remote.video_url,
          status: 'published',
          notes: remote.notes,
          created_at: existing?.created_at || remote.created_at,
          updated_at: remote.updated_at,
          created_by: existing?.created_by ?? remote.created_by,
          updated_by: remote.updated_by,
          published_at: remote.published_at,
        };
      }),
      ...localOther,
    ];
    const preservedAfter = JSON.stringify({
      keyword_terms: store.keyword_terms,
      keyword_cards: store.keyword_cards,
      keyword_card_questions: store.keyword_card_questions,
      saved_cards: store.saved_cards,
      overrides: store.overrides,
    });
    if (preserved !== preservedAfter) {
      throw new Error('Local keyword or saved-card data changed while preparing the local explanation cards.');
    }
    fs.writeFileSync(storePath, `${JSON.stringify(store, null, 2)}\n`);
  }

  console.log(
    JSON.stringify(
      {
        confirmedPublishedOfficialCards: publishedOfficial,
        textMatchesExplanationEn: publishedOfficial,
        mediaPreserved: mediaChanges.length === 0,
        arabicCardsUnchanged: arabicUnchanged,
        keywordTablesUnchanged: countDrift.length === 0,
        backupPath,
      },
      null,
      2
    )
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
