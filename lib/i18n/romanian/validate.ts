/**
 * Romanian draft checks. Read-only: nothing here writes Supabase
 * or marks a draft as reviewed.
 */

import type { RomanianTranslationIssue } from './types';

export interface OfficialRomanianSource {
  id: string;
  question: string;
  answers: string[];
  explanation: string;
}

export interface RomanianAnswerDraft {
  id: string;
  question: string;
  answers: string[];
  explanation: string;
  review_status?: string;
  human_reviewed?: boolean;
  published?: boolean;
}

const NON_LATIN = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\u0400-\u04FF]/;

/** Thousands commas (6,500), Romanian thousands dots (10.000) and decimal commas (1,6) count as one number. */
export function numberTokens(text: string): string[] {
  let normalized = String(text || '');
  let previous = '';
  while (normalized !== previous) {
    previous = normalized;
    normalized = normalized
      .replace(/(\d),(\d{3})(?!\d)/g, '$1$2')
      .replace(/(\d)\.(\d{3})(?!\d)/g, '$1$2')
      .replace(/(\d),(\d{1,2})(?!\d)/g, '$1.$2');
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
  severity: RomanianTranslationIssue['severity'],
  code: string,
  target: string,
  message: string
): RomanianTranslationIssue {
  return { severity, code, target, message };
}

export function countBySeverity(issues: RomanianTranslationIssue[]): { errors: number; warnings: number } {
  return {
    errors: issues.filter((item) => item.severity === 'error').length,
    warnings: issues.filter((item) => item.severity === 'warning').length,
  };
}

export function validateQuestionDrafts(input: {
  official: OfficialRomanianSource[];
  drafts: RomanianAnswerDraft[];
}): RomanianTranslationIssue[] {
  const issues: RomanianTranslationIssue[] = [];
  const byId = new Map<string, RomanianAnswerDraft>();
  for (const draft of input.drafts) {
    if (byId.has(draft.id)) {
      issues.push(issue('error', 'duplicate_id', draft.id, 'Duplicate question id'));
    }
    byId.set(draft.id, draft);
    if (draft.published !== false || draft.review_status === 'published') {
      issues.push(issue('error', 'published_draft', draft.id, 'Romanian question draft is marked published'));
    }
    if (draft.human_reviewed) {
      issues.push(issue('error', 'marked_reviewed', draft.id, 'Romanian question draft is marked human-reviewed'));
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
      issues.push(issue('error', 'missing_question', source.id, 'No Romanian draft for this question'));
      continue;
    }
    if (!draft.question.trim()) {
      issues.push(issue('error', 'missing_romanian', source.id, 'Question stem is empty'));
    }
    if (draft.answers.length !== source.answers.length) {
      issues.push(issue('error', 'answer_count', source.id, 'Answer count does not match English'));
    }
    source.answers.forEach((english, index) => {
      const romanian = draft.answers[index] || '';
      if (english.trim() && !romanian.trim()) {
        issues.push(issue('error', 'missing_romanian', `${source.id}#${index + 1}`, 'Answer option is empty'));
      }
      if (!english.trim() && romanian.trim()) {
        issues.push(issue('error', 'added_text', `${source.id}#${index + 1}`, 'Romanian was added to an empty option'));
      }
    });
    if (!draft.explanation.trim()) {
      issues.push(issue('error', 'missing_explanation', source.id, 'DVSA explanation is empty'));
    }
    const combined = [draft.question, ...draft.answers, draft.explanation].join('\n');
    if (NON_LATIN.test(combined)) {
      issues.push(issue('error', 'wrong_script', source.id, 'Romanian text contains a non-Latin script'));
    }
    const expectedNumbers = numberTokens([source.question, ...source.answers, source.explanation].join('\n'));
    const actualNumbers = numberTokens(combined);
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
  romanian: Array<{
    draft_id: string;
    translation_ro: string;
    explanation_ro: string;
    published?: boolean;
    human_reviewed?: boolean;
  }>;
}): RomanianTranslationIssue[] {
  const issues: RomanianTranslationIssue[] = [];
  const byId = new Map(input.romanian.map((row) => [row.draft_id, row]));
  if (input.romanian.length !== input.english.length) {
    issues.push(
      issue('error', 'count_mismatch', 'keywords', `Expected ${input.english.length}, found ${input.romanian.length}`)
    );
  }
  for (const source of input.english) {
    const draft = byId.get(source.draft_id);
    if (!draft) {
      issues.push(issue('error', 'missing_keyword', source.draft_id, `No Romanian card for ${source.term_en}`));
      continue;
    }
    if (!draft.translation_ro.trim() || !draft.explanation_ro.trim()) {
      issues.push(issue('error', 'missing_romanian', source.draft_id, 'Keyword term or explanation is empty'));
    }
    if (draft.published) {
      issues.push(issue('error', 'published_draft', source.draft_id, 'Keyword draft is marked published'));
    }
    if (draft.human_reviewed) {
      issues.push(issue('error', 'marked_reviewed', source.draft_id, 'Keyword draft is marked human-reviewed'));
    }
    const text = `${draft.translation_ro}\n${draft.explanation_ro}`;
    if (NON_LATIN.test(text)) {
      issues.push(issue('error', 'wrong_script', source.draft_id, 'Keyword Romanian contains a non-Latin script'));
    }
    const diff = multisetDiff(numberTokens(source.explanation_en), numberTokens(draft.explanation_ro));
    if (diff.missing.length || diff.extra.length) {
      issues.push(issue('error', 'number_mismatch', source.draft_id, 'Keyword explanation numbers changed'));
    }
  }
  return issues;
}

export function validateHighwayDrafts(input: {
  english: Array<{ id: string; text_en: string }>;
  romanian: Array<{ id: string; translation_ro: string; published?: boolean; human_reviewed?: boolean }>;
}): RomanianTranslationIssue[] {
  const issues: RomanianTranslationIssue[] = [];
  const byId = new Map(input.romanian.map((row) => [row.id, row]));
  if (input.romanian.length !== input.english.length) {
    issues.push(
      issue('error', 'count_mismatch', 'highway', `Expected ${input.english.length}, found ${input.romanian.length}`)
    );
  }
  for (const source of input.english) {
    const draft = byId.get(source.id);
    if (!draft || !draft.translation_ro.trim()) {
      issues.push(issue('error', 'missing_romanian', source.id, 'Highway Code rule has no Romanian text'));
      continue;
    }
    if (draft.published) {
      issues.push(issue('error', 'published_draft', source.id, 'Highway Code draft is marked published'));
    }
    if (draft.human_reviewed) {
      issues.push(issue('error', 'marked_reviewed', source.id, 'Highway Code draft is marked human-reviewed'));
    }
    if (NON_LATIN.test(draft.translation_ro)) {
      issues.push(issue('error', 'wrong_script', source.id, 'Highway Code Romanian contains a non-Latin script'));
    }
    const englishBullets = (source.text_en.match(/•/g) || []).length;
    const romanianBullets = (draft.translation_ro.match(/•/g) || []).length;
    if (englishBullets !== romanianBullets) {
      issues.push(issue('error', 'bullet_mismatch', source.id, 'Bullet count does not match the English rule'));
    }
    const diff = multisetDiff(numberTokens(source.text_en), numberTokens(draft.translation_ro));
    if (diff.missing.length || diff.extra.length) {
      issues.push(issue('error', 'number_mismatch', source.id, 'Highway Code numbers changed'));
    }
  }
  return issues;
}
