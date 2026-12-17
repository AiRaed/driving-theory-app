/**
 * Bengali draft checks. Read-only: nothing here writes Supabase
 * or marks a draft as reviewed.
 */

import type { BengaliTranslationIssue } from './types';

export interface OfficialBengaliSource {
  id: string;
  question: string;
  answers: string[];
  explanation: string;
}

export interface BengaliAnswerDraft {
  id: string;
  question: string;
  answers: string[];
  explanation: string;
  review_status?: string;
  human_reviewed?: boolean;
  published?: boolean;
}

const BENGALI = /[\u0980-\u09FF]/;
const FOREIGN = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\u0400-\u04FF\u0900-\u0963\u0966-\u097F]/;
const ACRONYM = /\b(mph|kph|km\/h|abs|mot|gps|dvsa|aed|pcv|lgv|uk|gb|cpr|gov\.uk)\b/gi;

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
  severity: BengaliTranslationIssue['severity'],
  code: string,
  target: string,
  message: string
): BengaliTranslationIssue {
  return { severity, code, target, message };
}

export function countBySeverity(issues: BengaliTranslationIssue[]): { errors: number; warnings: number } {
  return {
    errors: issues.filter((item) => item.severity === 'error').length,
    warnings: issues.filter((item) => item.severity === 'warning').length,
  };
}

const KEPT_LATIN = /^(toucan|puffin|pelican|zebra|sorn|blue badge|highway code|mot)$/i;

function needsBengali(english: string, translated: string): boolean {
  if (BENGALI.test(translated)) return false;
  if (KEPT_LATIN.test(translated.trim()) && translated.trim().toLowerCase() === english.trim().toLowerCase()) return false;
  const stripped = english
    .replace(/\d+(?:[.,]\d+)*/g, ' ')
    .replace(ACRONYM, ' ')
    .replace(/[^A-Za-z]+/g, ' ')
    .trim();
  return stripped.length > 2;
}

function scriptIssues(
  issues: BengaliTranslationIssue[],
  target: string,
  english: string,
  translated: string
) {
  if (!english.trim()) return;
  if (FOREIGN.test(translated)) {
    issues.push(issue('error', 'wrong_script', target, 'Bengali text contains Arabic, Urdu, Hindi, or Cyrillic script'));
  }
  if (needsBengali(english, translated)) {
    issues.push(issue('error', 'missing_bengali', target, 'Text is still English or has no Bengali script'));
  }
}

export function validateQuestionDrafts(input: {
  official: OfficialBengaliSource[];
  drafts: BengaliAnswerDraft[];
}): BengaliTranslationIssue[] {
  const issues: BengaliTranslationIssue[] = [];
  const byId = new Map<string, BengaliAnswerDraft>();
  for (const draft of input.drafts) {
    if (byId.has(draft.id)) {
      issues.push(issue('error', 'duplicate_id', draft.id, 'Duplicate question id'));
    }
    byId.set(draft.id, draft);
    if (draft.published !== false || draft.review_status === 'published') {
      issues.push(issue('error', 'published_draft', draft.id, 'Bengali question draft is marked published'));
    }
    if (draft.human_reviewed) {
      issues.push(issue('error', 'marked_reviewed', draft.id, 'Bengali question draft is marked human-reviewed'));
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
      issues.push(issue('error', 'missing_question', source.id, 'No Bengali draft for this question'));
      continue;
    }
    if (!draft.question.trim()) {
      issues.push(issue('error', 'missing_bengali', source.id, 'Question stem is empty'));
    }
    if (draft.answers.length !== source.answers.length) {
      issues.push(issue('error', 'answer_count', source.id, 'Answer count does not match English'));
    }
    scriptIssues(issues, source.id, source.question, draft.question);
    source.answers.forEach((english, index) => {
      const bengali = draft.answers[index] || '';
      if (english.trim() && !bengali.trim()) {
        issues.push(issue('error', 'missing_bengali', `${source.id}#${index + 1}`, 'Answer option is empty'));
      }
      if (!english.trim() && bengali.trim()) {
        issues.push(issue('error', 'added_text', `${source.id}#${index + 1}`, 'Bengali was added to an empty option'));
      }
      scriptIssues(issues, `${source.id}#${index + 1}`, english, bengali);
    });
    if (!draft.explanation.trim()) {
      issues.push(issue('error', 'missing_explanation', source.id, 'DVSA explanation is empty'));
    }
    scriptIssues(issues, `${source.id} explanation`, source.explanation, draft.explanation);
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
  bengali: Array<{
    draft_id: string;
    translation_bn: string;
    explanation_bn: string;
    published?: boolean;
    human_reviewed?: boolean;
  }>;
}): BengaliTranslationIssue[] {
  const issues: BengaliTranslationIssue[] = [];
  const byId = new Map(input.bengali.map((row) => [row.draft_id, row]));
  if (input.bengali.length !== input.english.length) {
    issues.push(
      issue('error', 'count_mismatch', 'keywords', `Expected ${input.english.length}, found ${input.bengali.length}`)
    );
  }
  for (const source of input.english) {
    const draft = byId.get(source.draft_id);
    if (!draft) {
      issues.push(issue('error', 'missing_keyword', source.draft_id, `No Bengali card for ${source.term_en}`));
      continue;
    }
    if (!draft.translation_bn.trim() || !draft.explanation_bn.trim()) {
      issues.push(issue('error', 'missing_bengali', source.draft_id, 'Keyword term or explanation is empty'));
    }
    if (draft.published) {
      issues.push(issue('error', 'published_draft', source.draft_id, 'Keyword draft is marked published'));
    }
    if (draft.human_reviewed) {
      issues.push(issue('error', 'marked_reviewed', source.draft_id, 'Keyword draft is marked human-reviewed'));
    }
    scriptIssues(issues, source.draft_id, source.term_en, draft.translation_bn);
    scriptIssues(issues, `${source.draft_id} explanation`, source.explanation_en, draft.explanation_bn);
    const diff = multisetDiff(numberTokens(source.explanation_en), numberTokens(draft.explanation_bn));
    if (diff.missing.length || diff.extra.length) {
      issues.push(issue('error', 'number_mismatch', source.draft_id, 'Keyword explanation numbers changed'));
    }
  }
  return issues;
}

export function validateHighwayDrafts(input: {
  english: Array<{ id: string; text_en: string }>;
  bengali: Array<{ id: string; translation_bn: string; published?: boolean; human_reviewed?: boolean }>;
}): BengaliTranslationIssue[] {
  const issues: BengaliTranslationIssue[] = [];
  const byId = new Map(input.bengali.map((row) => [row.id, row]));
  if (input.bengali.length !== input.english.length) {
    issues.push(
      issue('error', 'count_mismatch', 'highway', `Expected ${input.english.length}, found ${input.bengali.length}`)
    );
  }
  for (const source of input.english) {
    const draft = byId.get(source.id);
    if (!draft || !draft.translation_bn.trim()) {
      issues.push(issue('error', 'missing_bengali', source.id, 'Highway Code rule has no Bengali text'));
      continue;
    }
    if (draft.published) {
      issues.push(issue('error', 'published_draft', source.id, 'Highway Code draft is marked published'));
    }
    if (draft.human_reviewed) {
      issues.push(issue('error', 'marked_reviewed', source.id, 'Highway Code draft is marked human-reviewed'));
    }
    scriptIssues(issues, source.id, source.text_en, draft.translation_bn);
    const englishBullets = (source.text_en.match(/•/g) || []).length;
    const bengaliBullets = (draft.translation_bn.match(/•/g) || []).length;
    if (englishBullets !== bengaliBullets) {
      issues.push(issue('error', 'bullet_mismatch', source.id, 'Bullet count does not match the English rule'));
    }
    const diff = multisetDiff(numberTokens(source.text_en), numberTokens(draft.translation_bn));
    if (diff.missing.length || diff.extra.length) {
      issues.push(issue('error', 'number_mismatch', source.id, 'Highway Code numbers changed'));
    }
  }
  return issues;
}
