/**
 * Merges translated batches into draft files.
 * Forces review_status draft and human_reviewed false.
 * Does not write Supabase.
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import {
  ARABIC_HINT_DRAFT_PATH,
  ARABIC_KEYWORD_DRAFT_PATH,
  ARABIC_QUESTION_DRAFT_PATH,
  loadEnglishHints,
} from '../lib/i18n/arabic/loadDrafts';

const root = path.join(process.cwd(), 'local-data', 'dvsa', 'staging', 'ar-work');

function readBatch(name: string): Array<Record<string, unknown>> {
  const file = path.join(root, name);
  if (!existsSync(file)) throw new Error(`Missing batch ${name}`);
  const parsed = JSON.parse(readFileSync(file, 'utf8')) as { items?: Array<Record<string, unknown>> };
  return parsed.items || [];
}

function files(prefix: string, count: number): string[] {
  return Array.from({ length: count }, (_, index) => `${prefix}-${String(index + 1).padStart(2, '0')}.json`);
}

function main() {
  const questionItems = files('out-q', 8).flatMap(readBatch);
  const questions = questionItems.map((row) => ({
    id: String(row.id || ''),
    question: String(row.question || ''),
    answers: Array.isArray(row.answers) ? row.answers.map(String) : [],
    explanation: String(row.explanation || ''),
    review_status: 'draft' as const,
    human_reviewed: false as const,
    published: false as const,
  }));
  writeFileSync(
    ARABIC_QUESTION_DRAFT_PATH,
    JSON.stringify(
      {
        schema: 'lingotheory.ar_question_drafts.v1',
        language: 'ar',
        review_status: 'draft',
        human_reviewed: false,
        published: false,
        do_not_write_database: true,
        do_not_publish: true,
        source: 'local-data/dvsa/staging/questions.v2.json',
        question_count: questions.length,
        note: 'Machine-assisted Arabic draft. Not human-reviewed. Does not replace preserved V1 Arabic and does not change official English.',
        questions,
      },
      null,
      2
    )
  );

  const englishHints = new Map(loadEnglishHints().map((row) => [row.question_id, row]));
  const hintItems = files('out-h', 4).flatMap(readBatch);
  const drafts = hintItems.map((row) => {
    const id = String(row.question_id || '');
    return {
      question_id: id,
      arabic: String(row.arabic || ''),
      provisional: englishHints.get(id)?.provisional === true,
      review_status: 'draft' as const,
      human_reviewed: false as const,
      published: false as const,
      dvsa_approved: false as const,
    };
  });
  const reviewLater = drafts.filter((row) => row.provisional).length;
  writeFileSync(
    ARABIC_HINT_DRAFT_PATH,
    JSON.stringify(
      {
        schema: 'lingotheory.ar_explanation_hint_drafts.v1',
        language: 'ar',
        review_status: 'draft',
        human_reviewed: false,
        published: false,
        do_not_write_database: true,
        do_not_publish: true,
        review_required: true,
        count: drafts.length,
        needs_explanation: drafts.length - reviewLater,
        review_later: reviewLater,
        note: 'Arabic teaching-hint drafts. Separate from the official DVSA explanation. review_later stays provisional. Not published.',
        drafts,
      },
      null,
      2
    )
  );

  const keywordItems = files('out-k', 2).flatMap(readBatch);
  const keywords = keywordItems.map((row) => ({
    draft_id: String(row.draft_id || ''),
    term_en: String(row.term_en || ''),
    term_normalized: String(row.term_normalized || ''),
    translation_ar: String(row.translation_ar || ''),
    explanation_ar: String(row.explanation_ar || ''),
    image_url: (row.image_url as string | null) ?? null,
    image_alt: (row.image_alt as string | null) ?? null,
    question_ids: Array.isArray(row.question_ids) ? row.question_ids.map(String) : [],
    review_status: 'draft' as const,
    human_reviewed: false as const,
    published: false as const,
  }));
  writeFileSync(
    ARABIC_KEYWORD_DRAFT_PATH,
    JSON.stringify(
      {
        schema: 'lingotheory.ar_keyword_drafts.v1',
        language: 'ar',
        review_status: 'draft',
        human_reviewed: false,
        published: false,
        do_not_write_database: true,
        do_not_publish: true,
        review_required: true,
        keyword_count: keywords.length,
        note: 'Arabic content for the existing canonical keyword cards. Not a second card. Not published.',
        keywords,
      },
      null,
      2
    )
  );

  console.log(JSON.stringify({ questions: questions.length, hints: drafts.length, keywords: keywords.length }));
}

main();
