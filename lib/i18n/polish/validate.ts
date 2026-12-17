/**
 * Polish draft checks. Read-only: nothing here writes Supabase
 * or marks a draft as reviewed.
 */

import type { PolishTranslationIssue } from './types';

export interface OfficialPolishSource {
  id: string;
  question: string;
  answers: string[];
  explanation: string;
}

export interface PolishAnswerDraft {
  id: string;
  question: string;
  answers: string[];
  explanation: string;
  review_status?: string;
  human_reviewed?: boolean;
  published?: boolean;
}

const NON_LATIN = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\u0400-\u04FF]/;

/** Thousands commas (6,500) count as one number, so reused Polish 6500 still matches. */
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
  severity: PolishTranslationIssue['severity'],
  code: string,
  target: string,
  message: string
): PolishTranslationIssue {
  return { severity, code, target, message };
}

export function countBySeverity(issues: PolishTranslationIssue[]): { errors: number; warnings: number } {
  return {
    errors: issues.filter((item) => item.severity === 'error').length,
    warnings: issues.filter((item) => item.severity === 'warning').length,
  };
}

export function validateQuestionDrafts(input: {
  official: OfficialPolishSource[];
  drafts: PolishAnswerDraft[];
}): PolishTranslationIssue[] {
  const issues: PolishTranslationIssue[] = [];
  const byId = new Map<string, PolishAnswerDraft>();
  for (const draft of input.drafts) {
    if (byId.has(draft.id)) {
      issues.push(issue('error', 'duplicate_id', draft.id, 'Duplicate question id'));
    }
    byId.set(draft.id, draft);
    if (draft.published !== false || draft.review_status === 'published') {
      issues.push(issue('error', 'published_draft', draft.id, 'Polish question draft is marked published'));
    }
    if (draft.human_reviewed) {
      issues.push(issue('error', 'marked_reviewed', draft.id, 'Polish question draft is marked human-reviewed'));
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
      issues.push(issue('error', 'missing_question', source.id, 'No Polish draft for this question'));
      continue;
    }
    if (!draft.question.trim()) {
      issues.push(issue('error', 'missing_polish', source.id, 'Question stem is empty'));
    }
    if (draft.answers.length !== source.answers.length) {
      issues.push(issue('error', 'answer_count', source.id, 'Answer count does not match English'));
    }
    source.answers.forEach((english, index) => {
      const polish = draft.answers[index] || '';
      if (english.trim() && !polish.trim()) {
        issues.push(issue('error', 'missing_polish', `${source.id}#${index + 1}`, 'Answer option is empty'));
      }
      if (!english.trim() && polish.trim()) {
        issues.push(issue('error', 'added_text', `${source.id}#${index + 1}`, 'Polish was added to an empty option'));
      }
    });
    if (!draft.explanation.trim()) {
      issues.push(issue('error', 'missing_explanation', source.id, 'DVSA explanation is empty'));
    }
    const combined = [draft.question, ...draft.answers, draft.explanation].join('\n');
    if (NON_LATIN.test(combined)) {
      issues.push(issue('error', 'wrong_script', source.id, 'Polish text contains a non-Latin script'));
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
  polish: Array<{
    draft_id: string;
    translation_pl: string;
    explanation_pl: string;
    published?: boolean;
    human_reviewed?: boolean;
  }>;
}): PolishTranslationIssue[] {
  const issues: PolishTranslationIssue[] = [];
  const byId = new Map(input.polish.map((row) => [row.draft_id, row]));
  if (input.polish.length !== input.english.length) {
    issues.push(
      issue('error', 'count_mismatch', 'keywords', `Expected ${input.english.length}, found ${input.polish.length}`)
    );
  }
  for (const source of input.english) {
    const draft = byId.get(source.draft_id);
    if (!draft) {
      issues.push(issue('error', 'missing_keyword', source.draft_id, `No Polish card for ${source.term_en}`));
      continue;
    }
    if (!draft.translation_pl.trim() || !draft.explanation_pl.trim()) {
      issues.push(issue('error', 'missing_polish', source.draft_id, 'Keyword term or explanation is empty'));
    }
    if (draft.published) {
      issues.push(issue('error', 'published_draft', source.draft_id, 'Keyword draft is marked published'));
    }
    if (draft.human_reviewed) {
      issues.push(issue('error', 'marked_reviewed', source.draft_id, 'Keyword draft is marked human-reviewed'));
    }
    const text = `${draft.translation_pl}\n${draft.explanation_pl}`;
    if (NON_LATIN.test(text)) {
      issues.push(issue('error', 'wrong_script', source.draft_id, 'Keyword Polish contains a non-Latin script'));
    }
    const diff = multisetDiff(numberTokens(source.explanation_en), numberTokens(draft.explanation_pl));
    if (diff.missing.length || diff.extra.length) {
      issues.push(issue('error', 'number_mismatch', source.draft_id, 'Keyword explanation numbers changed'));
    }
  }
  return issues;
}

export function validateHighwayDrafts(input: {
  english: Array<{ id: string; text_en: string }>;
  polish: Array<{ id: string; translation_pl: string; published?: boolean; human_reviewed?: boolean }>;
}): PolishTranslationIssue[] {
  const issues: PolishTranslationIssue[] = [];
  const byId = new Map(input.polish.map((row) => [row.id, row]));
  if (input.polish.length !== input.english.length) {
    issues.push(
      issue('error', 'count_mismatch', 'highway', `Expected ${input.english.length}, found ${input.polish.length}`)
    );
  }
  for (const source of input.english) {
    const draft = byId.get(source.id);
    if (!draft || !draft.translation_pl.trim()) {
      issues.push(issue('error', 'missing_polish', source.id, 'Highway Code rule has no Polish text'));
      continue;
    }
    if (draft.published) {
      issues.push(issue('error', 'published_draft', source.id, 'Highway Code draft is marked published'));
    }
    if (draft.human_reviewed) {
      issues.push(issue('error', 'marked_reviewed', source.id, 'Highway Code draft is marked human-reviewed'));
    }
    if (NON_LATIN.test(draft.translation_pl)) {
      issues.push(issue('error', 'wrong_script', source.id, 'Highway Code Polish contains a non-Latin script'));
    }
    const englishBullets = (source.text_en.match(/•/g) || []).length;
    const polishBullets = (draft.translation_pl.match(/•/g) || []).length;
    if (englishBullets !== polishBullets) {
      issues.push(issue('error', 'bullet_mismatch', source.id, 'Bullet count does not match the English rule'));
    }
    const diff = multisetDiff(numberTokens(source.text_en), numberTokens(draft.translation_pl));
    if (diff.missing.length || diff.extra.length) {
      issues.push(issue('error', 'number_mismatch', source.id, 'Highway Code numbers changed'));
    }
  }
  return issues;
}
