/**
 * Splits local English sources into translation batches.
 * Does not write Supabase and does not modify the English source files.
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { loadEnglishHints, loadEnglishKeywords, loadOfficialV2Questions } from '../lib/i18n/arabic/loadDrafts';

const root = path.join(process.cwd(), 'local-data', 'dvsa', 'staging', 'ar-work');

function chunks<T>(rows: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < rows.length; i += size) out.push(rows.slice(i, i + size));
  return out;
}

function main() {
  mkdirSync(root, { recursive: true });
  const questions = loadOfficialV2Questions();
  if (!questions || questions.length !== 758) {
    throw new Error(`Expected 758 official questions, found ${questions?.length ?? 0}`);
  }
  const questionBatches = chunks(
    questions.map((row) => ({
      id: row.id,
      question: row.question,
      answers: row.answers,
      explanation: row.explanation,
    })),
    95
  );
  questionBatches.forEach((batch, index) => {
    const name = `source-q-${String(index + 1).padStart(2, '0')}.json`;
    writeFileSync(path.join(root, name), JSON.stringify({ items: batch }, null, 2));
  });

  const hints = loadEnglishHints();
  const hintBatches = chunks(hints, 137);
  hintBatches.forEach((batch, index) => {
    const name = `source-h-${String(index + 1).padStart(2, '0')}.json`;
    writeFileSync(path.join(root, name), JSON.stringify({ items: batch }, null, 2));
  });

  const keywords = loadEnglishKeywords().map((row) => ({
    draft_id: row.draft_id,
    term_en: row.term_en,
    term_normalized: row.term_normalized,
    explanation_en: row.explanation_en,
    image_url: row.image_url ?? null,
    question_ids: row.question_ids,
  }));
  const keywordBatches = chunks(keywords, 145);
  keywordBatches.forEach((batch, index) => {
    const name = `source-k-${String(index + 1).padStart(2, '0')}.json`;
    writeFileSync(path.join(root, name), JSON.stringify({ items: batch }, null, 2));
  });

  console.log(
    JSON.stringify({
      questions: questionBatches.length,
      hints: hintBatches.length,
      keywords: keywordBatches.length,
      root,
    })
  );
}

main();
