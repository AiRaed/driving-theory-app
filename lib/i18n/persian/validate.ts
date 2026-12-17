/**
 * Persian draft checks. Read-only: nothing here writes Supabase
 * or marks a draft as reviewed.
 */

import type { PersianTranslationIssue } from './types';

export interface OfficialPersianSource {
  id: string;
  question: string;
  answers: string[];
  explanation: string;
}

export interface PersianAnswerDraft {
  id: string;
  question: string;
  answers: string[];
  explanation: string;
  review_status?: string;
  human_reviewed?: boolean;
  published?: boolean;
}

const PERSIAN = /[\u0600-\u06FF]/;
const PERSIAN_DIGITS = /[۰-۹٠-٩]/;
/** Urdu-only letters, Arabic teh marbuta / alef maqsura, and Arabic kaf / yeh. */
const NON_PERSIAN_LETTERS = /[ےٹڈڑںھةىكي]/;
const FOREIGN = /[\u0980-\u09FF\u0400-\u04FF\u0900-\u097F]/;
const ACRONYM = /\b(mph|kph|km\/h|abs|mot|gps|dvsa|dvla|aed|pcv|lgv|hgv|uk|gb|cpr|gov\.uk)\b/gi;

/** Thousands commas (6,500) count as one number, so 6500 still matches. */
export function numberTokens(text: string): string[] {
  let normalized = String(text || '');
  let previous = '';
  while (normalized !== previous) {
    previous = normalized;
    normalized = normalized.replace(/(\d),(\d{3})(?!\d)/g, '$1$2');
  }
  return normalized.match(/\d+(?:\.\d+)?/g) || [];
}

function multisetDiff(expected: string[], actual: string[]): { missing: string[]; extra: string[] } {
  const rest = [...actual];
  const missing: string[] = [];
  for (const token of expected) {
    const index = rest.indexOf(token);
    if (index === -1) missing.push(token);
    else rest.splice(index, 1);
  }
  return { missing, extra: rest };
}

function issue(
  severity: PersianTranslationIssue['severity'],
  code: string,
  target: string,
  message: string
): PersianTranslationIssue {
  return { severity, code, target, message };
}

export function countBySeverity(issues: PersianTranslationIssue[]): { errors: number; warnings: number } {
  return {
    errors: issues.filter((item) => item.severity === 'error').length,
    warnings: issues.filter((item) => item.severity === 'warning').length,
  };
}

const KEPT_LATIN = /^(toucan|puffin|pelican|zebra|sorn|blue badge|highway code|mot|stop)$/i;

function needsPersian(english: string, translated: string): boolean {
  if (PERSIAN.test(translated)) return false;
  if (KEPT_LATIN.test(translated.trim()) && translated.trim().toLowerCase() === english.trim().toLowerCase()) return false;
  const stripped = english
    .replace(/\d+(?:[.,]\d+)*/g, ' ')
    .replace(ACRONYM, ' ')
    .replace(/[^A-Za-z]+/g, ' ')
    .trim();
  return stripped.length > 2;
}

function scriptIssues(
  issues: PersianTranslationIssue[],
  target: string,
  english: string,
  translated: string
) {
  if (!english.trim()) return;
  if (PERSIAN_DIGITS.test(translated)) {
    issues.push(issue('error', 'persian_digits', target, 'Use Western digits, not Persian or Arabic-Indic digits'));
  }
  if (NON_PERSIAN_LETTERS.test(translated)) {
    issues.push(issue('error', 'non_persian_letters', target, 'Text uses Urdu or Arabic-only letters'));
  }
  if (FOREIGN.test(translated)) {
    issues.push(issue('error', 'wrong_script', target, 'Persian text contains Bengali, Hindi, or Cyrillic script'));
  }
  if (needsPersian(english, translated)) {
    issues.push(issue('error', 'missing_persian', target, 'Text is still English or has no Persian script'));
  }
}

export function validateQuestionDrafts(input: {
  official: OfficialPersianSource[];
  drafts: PersianAnswerDraft[];
}): PersianTranslationIssue[] {
  const issues: PersianTranslationIssue[] = [];
  const byId = new Map<string, PersianAnswerDraft>();
  for (const draft of input.drafts) {
    if (byId.has(draft.id)) {
      issues.push(issue('error', 'duplicate_id', draft.id, 'Duplicate question id'));
    }
    byId.set(draft.id, draft);
    if (draft.published !== false || draft.review_status === 'published') {
      issues.push(issue('error', 'published_draft', draft.id, 'Persian question draft is marked published'));
    }
    if (draft.human_reviewed) {
      issues.push(issue('error', 'marked_reviewed', draft.id, 'Persian question draft is marked human-reviewed'));
    }
  }
  if (input.drafts.length !== input.official.length) {
    issues.push(
      issue(
        'error',
        'count_mismatch',
        'questions',
        `Expected ${input.official.length} drafts, found ${input.drafts.length}`
      )
    );
  }
  for (const source of input.official) {
    const draft = byId.get(source.id);
    if (!draft) {
      issues.push(issue('error', 'missing_question', source.id, 'No Persian draft for this question'));
      continue;
    }
    if (!draft.question.trim()) {
      issues.push(issue('error', 'missing_persian', source.id, 'Question stem is empty'));
    }
    if (draft.answers.length !== source.answers.length) {
      issues.push(issue('error', 'answer_count', source.id, 'Answer count does not match English'));
    }
    scriptIssues(issues, source.id, source.question, draft.question);
    source.answers.forEach((english, index) => {
      const persian = draft.answers[index] || '';
      if (english.trim() && !persian.trim()) {
        issues.push(issue('error', 'missing_persian', `${source.id}#${index + 1}`, 'Answer option is empty'));
      }
      if (!english.trim() && persian.trim()) {
        issues.push(issue('error', 'added_text', `${source.id}#${index + 1}`, 'Persian was added to an empty option'));
      }
      scriptIssues(issues, `${source.id}#${index + 1}`, english, persian);
    });
    if (!draft.explanation.trim()) {
      issues.push(issue('error', 'missing_explanation', source.id, 'DVSA explanation is empty'));
    }
    scriptIssues(issues, `${source.id} explanation`, source.explanation, draft.explanation);
    const englishBullets = (source.explanation.match(/•/g) || []).length;
    const persianBullets = (draft.explanation.match(/•/g) || []).length;
    if (englishBullets !== persianBullets) {
      issues.push(issue('error', 'bullet_mismatch', source.id, 'Explanation bullet count does not match English'));
    }
    const expectedNumbers = numberTokens([source.question, ...source.answers, source.explanation].join('\n'));
    const actualNumbers = numberTokens([draft.question, ...draft.answers, draft.explanation].join('\n'));
    const diff = multisetDiff(expectedNumbers, actualNumbers);
    if (diff.missing.length || diff.extra.length) {
      issues.push(
        issue(
          'error',
          'number_mismatch',
          source.id,
          `Numbers changed. Missing ${diff.missing.join(', ') || 'none'}; extra ${diff.extra.join(', ') || 'none'}`
        )
      );
    }
  }
  return issues;
}

export function validateKeywordDrafts(input: {
  english: Array<{ draft_id: string; term_en: string; explanation_en: string }>;
  persian: Array<{
    draft_id: string;
    translation_fa: string;
    explanation_fa: string;
    published?: boolean;
    human_reviewed?: boolean;
  }>;
}): PersianTranslationIssue[] {
  const issues: PersianTranslationIssue[] = [];
  const byId = new Map(input.persian.map((row) => [row.draft_id, row]));
  if (input.persian.length !== input.english.length) {
    issues.push(
      issue('error', 'count_mismatch', 'keywords', `Expected ${input.english.length}, found ${input.persian.length}`)
    );
  }
  for (const source of input.english) {
    const draft = byId.get(source.draft_id);
    if (!draft) {
      issues.push(issue('error', 'missing_keyword', source.draft_id, `No Persian card for ${source.term_en}`));
      continue;
    }
    if (!draft.translation_fa.trim() || !draft.explanation_fa.trim()) {
      issues.push(issue('error', 'missing_persian', source.draft_id, 'Keyword term or explanation is empty'));
    }
    if (draft.published) {
      issues.push(issue('error', 'published_draft', source.draft_id, 'Keyword draft is marked published'));
    }
    if (draft.human_reviewed) {
      issues.push(issue('error', 'marked_reviewed', source.draft_id, 'Keyword draft is marked human-reviewed'));
    }
    scriptIssues(issues, source.draft_id, source.term_en, draft.translation_fa);
    scriptIssues(issues, `${source.draft_id} explanation`, source.explanation_en, draft.explanation_fa);
    const diff = multisetDiff(numberTokens(source.explanation_en), numberTokens(draft.explanation_fa));
    if (diff.missing.length || diff.extra.length) {
      issues.push(issue('error', 'number_mismatch', source.draft_id, 'Keyword explanation numbers changed'));
    }
  }
  return issues;
}

export function validateHighwayDrafts(input: {
  english: Array<{ id: string; text_en: string }>;
  persian: Array<{ id: string; translation_fa: string; published?: boolean; human_reviewed?: boolean }>;
}): PersianTranslationIssue[] {
  const issues: PersianTranslationIssue[] = [];
  const byId = new Map(input.persian.map((row) => [row.id, row]));
  if (input.persian.length !== input.english.length) {
    issues.push(
      issue('error', 'count_mismatch', 'highway', `Expected ${input.english.length}, found ${input.persian.length}`)
    );
  }
  for (const source of input.english) {
    const draft = byId.get(source.id);
    if (!draft || !draft.translation_fa.trim()) {
      issues.push(issue('error', 'missing_persian', source.id, 'Highway Code rule has no Persian text'));
      continue;
    }
    if (draft.published) {
      issues.push(issue('error', 'published_draft', source.id, 'Highway Code draft is marked published'));
    }
    if (draft.human_reviewed) {
      issues.push(issue('error', 'marked_reviewed', source.id, 'Highway Code draft is marked human-reviewed'));
    }
    scriptIssues(issues, source.id, source.text_en, draft.translation_fa);
    const englishBullets = (source.text_en.match(/•/g) || []).length;
    const persianBullets = (draft.translation_fa.match(/•/g) || []).length;
    if (englishBullets !== persianBullets) {
      issues.push(issue('error', 'bullet_mismatch', source.id, 'Bullet count does not match the English rule'));
    }
    const diff = multisetDiff(numberTokens(source.text_en), numberTokens(draft.translation_fa));
    if (diff.missing.length || diff.extra.length) {
      issues.push(issue('error', 'number_mismatch', source.id, 'Highway Code numbers changed'));
    }
  }
  return issues;
}
