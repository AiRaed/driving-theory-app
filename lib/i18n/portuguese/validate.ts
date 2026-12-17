/**
 * Portuguese draft checks. Read-only: nothing here writes Supabase
 * or marks a draft as reviewed.
 */

import type { PortugueseTranslationIssue } from './types';

export interface OfficialPortugueseSource {
  id: string;
  question: string;
  answers: string[];
  explanation: string;
}

export interface PortugueseAnswerDraft {
  id: string;
  question: string;
  answers: string[];
  explanation: string;
  review_status?: string;
  human_reviewed?: boolean;
  published?: boolean;
}

const NON_LATIN = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\u0400-\u04FF\u0980-\u09FF\u0900-\u097F]/;
const ACRONYM = /\b(mph|kph|km\/h|abs|mot|gps|dvsa|dvla|aed|pcv|lgv|hgv|uk|gb|cpr|gov\.uk)\b/gi;
const KEPT_LATIN = /^(toucan|puffin|pelican|zebra|sorn|blue badge|highway code|mot|stop|dvsa|dvla|abs|gps|cpr|aed)$/i;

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
  severity: PortugueseTranslationIssue['severity'],
  code: string,
  target: string,
  message: string
): PortugueseTranslationIssue {
  return { severity, code, target, message };
}

export function countBySeverity(issues: PortugueseTranslationIssue[]): { errors: number; warnings: number } {
  return {
    errors: issues.filter((item) => item.severity === 'error').length,
    warnings: issues.filter((item) => item.severity === 'warning').length,
  };
}

function needsPortuguese(english: string, translated: string): boolean {
  const source = english.replace(/\s+/g, ' ').trim();
  const text = translated.replace(/\s+/g, ' ').trim();
  if (!source) return false;
  if (KEPT_LATIN.test(text) && text.toLowerCase() === source.toLowerCase()) return false;
  if (text.toLowerCase() !== source.toLowerCase()) return false;
  const stripped = source
    .replace(/\d+(?:[.,]\d+)*/g, ' ')
    .replace(ACRONYM, ' ')
    .replace(/[^A-Za-z]+/g, ' ')
    .trim();
  return stripped.length > 2;
}

function scriptIssues(
  issues: PortugueseTranslationIssue[],
  target: string,
  english: string,
  translated: string
) {
  if (!english.trim()) return;
  if (NON_LATIN.test(translated)) {
    issues.push(issue('error', 'wrong_script', target, 'Portuguese text contains a non-Latin script'));
  }
  if (needsPortuguese(english, translated)) {
    issues.push(issue('error', 'still_english', target, 'Text is still English'));
  }
}

export function validateQuestionDrafts(input: {
  official: OfficialPortugueseSource[];
  drafts: PortugueseAnswerDraft[];
}): PortugueseTranslationIssue[] {
  const issues: PortugueseTranslationIssue[] = [];
  const byId = new Map<string, PortugueseAnswerDraft>();
  for (const draft of input.drafts) {
    if (byId.has(draft.id)) {
      issues.push(issue('error', 'duplicate_id', draft.id, 'Duplicate question id'));
    }
    byId.set(draft.id, draft);
    if (draft.published !== false || draft.review_status === 'published') {
      issues.push(issue('error', 'published_draft', draft.id, 'Portuguese question draft is marked published'));
    }
    if (draft.human_reviewed) {
      issues.push(issue('error', 'marked_reviewed', draft.id, 'Portuguese question draft is marked human-reviewed'));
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
      issues.push(issue('error', 'missing_question', source.id, 'No Portuguese draft for this question'));
      continue;
    }
    if (!draft.question.trim()) {
      issues.push(issue('error', 'missing_portuguese', source.id, 'Question stem is empty'));
    }
    if (draft.answers.length !== source.answers.length) {
      issues.push(issue('error', 'answer_count', source.id, 'Answer count does not match English'));
    }
    scriptIssues(issues, source.id, source.question, draft.question);
    source.answers.forEach((english, index) => {
      const portuguese = draft.answers[index] || '';
      if (english.trim() && !portuguese.trim()) {
        issues.push(issue('error', 'missing_portuguese', `${source.id}#${index + 1}`, 'Answer option is empty'));
      }
      if (!english.trim() && portuguese.trim()) {
        issues.push(issue('error', 'added_text', `${source.id}#${index + 1}`, 'Portuguese was added to an empty option'));
      }
      scriptIssues(issues, `${source.id}#${index + 1}`, english, portuguese);
    });
    if (!draft.explanation.trim()) {
      issues.push(issue('error', 'missing_explanation', source.id, 'DVSA explanation is empty'));
    }
    scriptIssues(issues, `${source.id} explanation`, source.explanation, draft.explanation);
    const englishBullets = (source.explanation.match(/•/g) || []).length;
    const portugueseBullets = (draft.explanation.match(/•/g) || []).length;
    if (englishBullets !== portugueseBullets) {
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
  portuguese: Array<{
    draft_id: string;
    translation_pt: string;
    explanation_pt: string;
    published?: boolean;
    human_reviewed?: boolean;
  }>;
}): PortugueseTranslationIssue[] {
  const issues: PortugueseTranslationIssue[] = [];
  const byId = new Map(input.portuguese.map((row) => [row.draft_id, row]));
  if (input.portuguese.length !== input.english.length) {
    issues.push(
      issue('error', 'count_mismatch', 'keywords', `Expected ${input.english.length}, found ${input.portuguese.length}`)
    );
  }
  for (const source of input.english) {
    const draft = byId.get(source.draft_id);
    if (!draft) {
      issues.push(issue('error', 'missing_keyword', source.draft_id, `No Portuguese card for ${source.term_en}`));
      continue;
    }
    if (!draft.translation_pt.trim() || !draft.explanation_pt.trim()) {
      issues.push(issue('error', 'missing_portuguese', source.draft_id, 'Keyword term or explanation is empty'));
    }
    if (draft.published) {
      issues.push(issue('error', 'published_draft', source.draft_id, 'Keyword draft is marked published'));
    }
    if (draft.human_reviewed) {
      issues.push(issue('error', 'marked_reviewed', source.draft_id, 'Keyword draft is marked human-reviewed'));
    }
    scriptIssues(issues, source.draft_id, source.term_en, draft.translation_pt);
    scriptIssues(issues, `${source.draft_id} explanation`, source.explanation_en, draft.explanation_pt);
    const diff = multisetDiff(numberTokens(source.explanation_en), numberTokens(draft.explanation_pt));
    if (diff.missing.length || diff.extra.length) {
      issues.push(issue('error', 'number_mismatch', source.draft_id, 'Keyword explanation numbers changed'));
    }
  }
  return issues;
}

export function validateHighwayDrafts(input: {
  english: Array<{ id: string; text_en: string }>;
  portuguese: Array<{ id: string; translation_pt: string; published?: boolean; human_reviewed?: boolean }>;
}): PortugueseTranslationIssue[] {
  const issues: PortugueseTranslationIssue[] = [];
  const byId = new Map(input.portuguese.map((row) => [row.id, row]));
  if (input.portuguese.length !== input.english.length) {
    issues.push(
      issue('error', 'count_mismatch', 'highway', `Expected ${input.english.length}, found ${input.portuguese.length}`)
    );
  }
  for (const source of input.english) {
    const draft = byId.get(source.id);
    if (!draft || !draft.translation_pt.trim()) {
      issues.push(issue('error', 'missing_portuguese', source.id, 'Highway Code rule has no Portuguese text'));
      continue;
    }
    if (draft.published) {
      issues.push(issue('error', 'published_draft', source.id, 'Highway Code draft is marked published'));
    }
    if (draft.human_reviewed) {
      issues.push(issue('error', 'marked_reviewed', source.id, 'Highway Code draft is marked human-reviewed'));
    }
    scriptIssues(issues, source.id, source.text_en, draft.translation_pt);
    const englishBullets = (source.text_en.match(/•/g) || []).length;
    const portugueseBullets = (draft.translation_pt.match(/•/g) || []).length;
    if (englishBullets !== portugueseBullets) {
      issues.push(issue('error', 'bullet_mismatch', source.id, 'Bullet count does not match the English rule'));
    }
    const diff = multisetDiff(numberTokens(source.text_en), numberTokens(draft.translation_pt));
    if (diff.missing.length || diff.extra.length) {
      issues.push(issue('error', 'number_mismatch', source.id, 'Highway Code numbers changed'));
    }
  }
  return issues;
}
