/**
 * Copy the corrected V2 question packs onto the existing published rows.
 * Backs up translation columns first. Does not insert questions, and does not
 * change ids, English text, correct answers, images, status, purchases, or progress.
 * Does not read locales/*.json.
 */
import { createClient } from '@supabase/supabase-js';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';

const PACKS = {
  ar: 'local-data/dvsa/staging/ar-question-drafts.json',
  ur: 'data/ur-question-drafts.json',
  ro: 'data/ro-question-drafts.json',
  pl: 'data/pl-question-drafts.json',
  pt: 'data/pt-question-drafts.json',
  bn: 'data/bn-question-drafts.json',
  fa: 'data/fa-question-drafts.json',
};

const PROTECTED = [
  'id',
  'topic_id',
  'status',
  'content_version',
  'correct_answer',
  'question_en',
  'answer_1_en',
  'answer_2_en',
  'answer_3_en',
  'answer_4_en',
  'explanation_en',
  'image_url',
  'image_alt',
  'answer_1_image_url',
  'answer_2_image_url',
  'answer_3_image_url',
  'answer_4_image_url',
];

function loadEnv(cwd) {
  const envPath = path.join(cwd, '.env.local');
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const index = trimmed.indexOf('=');
    if (index <= 0) continue;
    const key = trimmed.slice(0, index).trim();
    let value = trimmed.slice(index + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

function four(answers) {
  const list = Array.isArray(answers) ? answers : [];
  return [0, 1, 2, 3].map((index) => String(list[index] || ''));
}

function packMap(file) {
  const data = JSON.parse(readFileSync(file, 'utf8'));
  const rows = data.questions || [];
  if (rows.length !== 758) throw new Error(`${file} has ${rows.length} questions`);
  const byId = new Map();
  for (const row of rows) {
    if (!row.id || byId.has(row.id)) throw new Error(`${file} bad id ${row.id}`);
    const answers = four(row.answers);
    if (!String(row.question || '').trim()) throw new Error(`${file} ${row.id} missing question`);
    byId.set(row.id, {
      question: String(row.question),
      answers,
      explanation: String(row.explanation || ''),
    });
  }
  return byId;
}

async function fetchAll(supabase, table, select) {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from(table).select(select).range(from, from + 999);
    if (error) throw new Error(`${table}: ${error.message}`);
    rows.push(...(data || []));
    if (!data || data.length < 1000) break;
  }
  return rows;
}

async function count(supabase, table) {
  const { count: total, error } = await supabase.from(table).select('*', { count: 'exact', head: true });
  if (error) return `${table}: ${error.message}`;
  return total ?? 0;
}

async function main() {
  loadEnv(process.cwd());
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Missing Supabase service credentials');
  const supabase = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });

  const packs = Object.fromEntries(Object.entries(PACKS).map(([lang, file]) => [lang, packMap(file)]));
  const beforeCounts = {
    profiles: await count(supabase, 'profiles'),
    payments: await count(supabase, 'payments'),
    learner_question_progress: await count(supabase, 'learner_question_progress'),
    learner_attempt_history: await count(supabase, 'learner_attempt_history'),
  };

  const questions = await fetchAll(
    supabase,
    'questions',
    [
      ...PROTECTED,
      'question_ar',
      'question_ur',
      'answer_1_ar',
      'answer_1_ur',
      'answer_2_ar',
      'answer_2_ur',
      'answer_3_ar',
      'answer_3_ur',
      'answer_4_ar',
      'answer_4_ur',
      'explanation_ar',
      'explanation_ur',
      'translations',
    ].join(',')
  );
  const published = questions.filter((row) => row.status === 'published' && row.content_version === 'v2');
  if (published.length !== 758) throw new Error(`Published V2 count is ${published.length}`);

  const backupPath = path.join(process.env.HOME || '/tmp', 'lingotheory-translation-backup-2026-12-17.json');
  writeFileSync(
    backupPath,
    JSON.stringify(
      {
        backed_up_at: new Date().toISOString(),
        counts: beforeCounts,
        questions: published.map((row) => ({
          id: row.id,
          topic_id: row.topic_id,
          status: row.status,
          content_version: row.content_version,
          correct_answer: row.correct_answer,
          question_en: row.question_en,
          answer_1_en: row.answer_1_en,
          answer_2_en: row.answer_2_en,
          answer_3_en: row.answer_3_en,
          answer_4_en: row.answer_4_en,
          explanation_en: row.explanation_en,
          image_url: row.image_url,
          image_alt: row.image_alt,
          answer_1_image_url: row.answer_1_image_url,
          answer_2_image_url: row.answer_2_image_url,
          answer_3_image_url: row.answer_3_image_url,
          answer_4_image_url: row.answer_4_image_url,
          question_ar: row.question_ar,
          question_ur: row.question_ur,
          answer_1_ar: row.answer_1_ar,
          answer_1_ur: row.answer_1_ur,
          answer_2_ar: row.answer_2_ar,
          answer_2_ur: row.answer_2_ur,
          answer_3_ar: row.answer_3_ar,
          answer_3_ur: row.answer_3_ur,
          answer_4_ar: row.answer_4_ar,
          answer_4_ur: row.answer_4_ur,
          explanation_ar: row.explanation_ar,
          explanation_ur: row.explanation_ur,
          translations: row.translations,
        })),
      },
      null,
      2
    )
  );
  console.log(`backup ${backupPath} rows ${published.length}`);

  const liveIds = new Set(published.map((row) => row.id));
  for (const [lang, pack] of Object.entries(packs)) {
    const missing = [...liveIds].filter((id) => !pack.has(id));
    if (missing.length) throw new Error(`${lang} missing ${missing.length} live ids, first ${missing[0]}`);
  }

  let updated = 0;
  const queue = published.slice();
  async function importOne(row) {
    const translations = {
      ...(row.translations && typeof row.translations === 'object' && !Array.isArray(row.translations) ? row.translations : {}),
    };
    for (const [lang, pack] of Object.entries(packs)) {
      const draft = pack.get(row.id);
      translations[lang] = {
        question: draft.question,
        answers: draft.answers,
        explanation: draft.explanation,
      };
    }
    const arabic = translations.ar;
    const urdu = translations.ur;
    const payload = {
      translations,
      question_ar: arabic.question,
      explanation_ar: arabic.explanation,
      answer_1_ar: arabic.answers[0],
      answer_2_ar: arabic.answers[1],
      answer_3_ar: arabic.answers[2],
      answer_4_ar: arabic.answers[3],
      question_ur: urdu.question,
      explanation_ur: urdu.explanation,
      answer_1_ur: urdu.answers[0],
      answer_2_ur: urdu.answers[1],
      answer_3_ur: urdu.answers[2],
      answer_4_ur: urdu.answers[3],
    };
    const { error } = await supabase.from('questions').update(payload).eq('id', row.id).eq('content_version', 'v2').eq('status', 'published');
    if (error) throw new Error(`${row.id}: ${error.message}`);
    updated += 1;
    if (updated % 100 === 0) console.log(`updated ${updated}`);
  }
  const workers = Array.from({ length: 12 }, async () => {
    while (queue.length) {
      const row = queue.shift();
      if (!row) break;
      await importOne(row);
    }
  });
  await Promise.all(workers);

  const after = await fetchAll(
    supabase,
    'questions',
    ['id', 'status', 'content_version', 'correct_answer', 'question_en', 'answer_1_en', 'answer_2_en', 'answer_3_en', 'answer_4_en', 'image_url', 'translations'].join(',')
  );
  const afterPublished = after.filter((row) => row.status === 'published' && row.content_version === 'v2');
  const backupById = new Map(published.map((row) => [row.id, row]));
  if (afterPublished.length !== 758) throw new Error(`After update, published V2 is ${afterPublished.length}`);
  for (const row of afterPublished) {
    const before = backupById.get(row.id);
    if (!before) throw new Error(`New id appeared: ${row.id}`);
    for (const field of ['correct_answer', 'question_en', 'answer_1_en', 'answer_2_en', 'answer_3_en', 'answer_4_en', 'image_url']) {
      if (row[field] !== before[field]) throw new Error(`${row.id} ${field} changed`);
    }
    for (const lang of Object.keys(PACKS)) {
      const text = row.translations?.[lang]?.question;
      if (!text) throw new Error(`${row.id} missing ${lang}`);
    }
  }
  const afterCounts = {
    profiles: await count(supabase, 'profiles'),
    payments: await count(supabase, 'payments'),
    learner_question_progress: await count(supabase, 'learner_question_progress'),
    learner_attempt_history: await count(supabase, 'learner_attempt_history'),
  };
  for (const key of Object.keys(beforeCounts)) {
    if (beforeCounts[key] !== afterCounts[key]) throw new Error(`${key} count changed ${beforeCounts[key]} -> ${afterCounts[key]}`);
  }
  console.log(JSON.stringify({ updated, backupPath, beforeCounts, afterCounts }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
