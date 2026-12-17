/**
 * Urdu draft checks. Read-only: nothing here writes Supabase
 * or marks a draft as reviewed.
 */

import type { UrduTranslationIssue } from './types';

export interface OfficialUrduSource {
  id: string;
  question: string;
  answers: string[];
  explanation: string;
}

export interface UrduAnswerDraft {
  id: string;
  question: string;
  answers: string[];
  explanation: string;
  review_status?: string;
  human_reviewed?: boolean;
  published?: boolean;
}

const URDU_LETTER = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const KEPT_TOKEN =
  /\b(?:mph|mm|kg|cc|km\/h|ABS|ESC|MOT|DVLA|DVSA|Puffin|Pelican|Zebra|Toucan|STOP|Van|UK|GOV\.UK|LingoTheory)\b/gi;

/** Thousands commas (6,500) count as one number, so reused Urdu 6500 still matches. */
export function numberTokens(text: string): string[] {
  let normalized = String(text || '');
  let previous = '';
  while (normalized !== previous) {
    previous = normalized;
    normalized = normalized.replace(/(\d),(\d{3})(?!\d)/g, '$1$2');
  }
  return normalized.match(/\d+(?:\.\d+)?/g) || [];
}

function needsUrduScript(text: string): boolean {
  const stripped = String(text || '')
    .replace(KEPT_TOKEN, '')
    .replace(/\d+(?:[.,]\d+)*/g, '');
  return /[A-Za-z]/.test(stripped);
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
  severity: UrduTranslationIssue['severity'],
  code: string,
  target: string,
  message: string
): UrduTranslationIssue {
  return { severity, code, target, message };
}

export function countBySeverity(issues: UrduTranslationIssue[]): { errors: number; warnings: number } {
  return {
    errors: issues.filter((item) => item.severity === 'error').length,
    warnings: issues.filter((item) => item.severity === 'warning').length,
  };
}

function requireUrdu(text: string, target: string, issues: UrduTranslationIssue[], english: string) {
  const urdu = String(text || '');
  if (needsUrduScript(english) && !URDU_LETTER.test(urdu)) {
    issues.push(issue('error', 'missing_script', target, 'Urdu text is missing Arabic script'));
  }
  if (english.trim() && urdu.trim() === english.trim() && needsUrduScript(english)) {
    issues.push(issue('error', 'untranslated', target, 'Urdu text is still the English source'));
  }
}

export function validateQuestionDrafts(input: {
  official: OfficialUrduSource[];
  drafts: UrduAnswerDraft[];
}): UrduTranslationIssue[] {
  const issues: UrduTranslationIssue[] = [];
  const byId = new Map<string, UrduAnswerDraft>();
  for (const draft of input.drafts) {
    if (byId.has(draft.id)) {
      issues.push(issue('error', 'duplicate_id', draft.id, 'Duplicate question id'));
    }
    byId.set(draft.id, draft);
    if (draft.published !== false || draft.review_status === 'published') {
      issues.push(issue('error', 'published_draft', draft.id, 'Urdu question draft is marked published'));
    }
    if (draft.human_reviewed) {
      issues.push(issue('error', 'marked_reviewed', draft.id, 'Urdu question draft is marked human-reviewed'));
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
      issues.push(issue('error', 'missing_question', source.id, 'No Urdu draft for this question'));
      continue;
    }
    if (!draft.question.trim()) {
      issues.push(issue('error', 'missing_urdu', source.id, 'Question stem is empty'));
    }
    if (draft.answers.length !== source.answers.length) {
      issues.push(issue('error', 'answer_count', source.id, 'Answer count does not match English'));
    }
    requireUrdu(draft.question, source.id, issues, source.question);
    source.answers.forEach((english, index) => {
      const urdu = draft.answers[index] || '';
      if (english.trim() && !urdu.trim()) {
        issues.push(issue('error', 'missing_urdu', `${source.id}#${index + 1}`, 'Answer option is empty'));
      }
      if (!english.trim() && urdu.trim()) {
        issues.push(issue('error', 'added_text', `${source.id}#${index + 1}`, 'Urdu was added to an empty option'));
      }
      if (english.trim()) requireUrdu(urdu, `${source.id}#${index + 1}`, issues, english);
    });
    if (!draft.explanation.trim()) {
      issues.push(issue('error', 'missing_explanation', source.id, 'DVSA explanation is empty'));
    }
    requireUrdu(draft.explanation, `${source.id}#explanation`, issues, source.explanation);
    const combined = [draft.question, ...draft.answers, draft.explanation].join('\n');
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
  urdu: Array<{
    draft_id: string;
    translation_ur: string;
    explanation_ur: string;
    published?: boolean;
    human_reviewed?: boolean;
  }>;
}): UrduTranslationIssue[] {
  const issues: UrduTranslationIssue[] = [];
  const byId = new Map(input.urdu.map((row) => [row.draft_id, row]));
  if (input.urdu.length !== input.english.length) {
    issues.push(
      issue('error', 'count_mismatch', 'keywords', `Expected ${input.english.length}, found ${input.urdu.length}`)
    );
  }
  for (const source of input.english) {
    const draft = byId.get(source.draft_id);
    if (!draft) {
      issues.push(issue('error', 'missing_keyword', source.draft_id, `No Urdu card for ${source.term_en}`));
      continue;
    }
    if (!draft.translation_ur.trim() || !draft.explanation_ur.trim()) {
      issues.push(issue('error', 'missing_urdu', source.draft_id, 'Keyword term or explanation is empty'));
    }
    if (draft.published) {
      issues.push(issue('error', 'published_draft', source.draft_id, 'Keyword draft is marked published'));
    }
    if (draft.human_reviewed) {
      issues.push(issue('error', 'marked_reviewed', source.draft_id, 'Keyword draft is marked human-reviewed'));
    }
    requireUrdu(draft.translation_ur, source.draft_id, issues, source.term_en);
    requireUrdu(draft.explanation_ur, `${source.draft_id}#explanation`, issues, source.explanation_en);
    const diff = multisetDiff(numberTokens(source.explanation_en), numberTokens(draft.explanation_ur));
    if (diff.missing.length || diff.extra.length) {
      issues.push(issue('error', 'number_mismatch', source.draft_id, 'Keyword explanation numbers changed'));
    }
  }
  return issues;
}

export function validateHighwayDrafts(input: {
  english: Array<{ id: string; text_en: string }>;
  urdu: Array<{ id: string; translation_ur: string; published?: boolean; human_reviewed?: boolean }>;
}): UrduTranslationIssue[] {
  const issues: UrduTranslationIssue[] = [];
  const byId = new Map(input.urdu.map((row) => [row.id, row]));
  if (input.urdu.length !== input.english.length) {
    issues.push(
      issue('error', 'count_mismatch', 'highway', `Expected ${input.english.length}, found ${input.urdu.length}`)
    );
  }
  for (const source of input.english) {
    const draft = byId.get(source.id);
    if (!draft || !draft.translation_ur.trim()) {
      issues.push(issue('error', 'missing_urdu', source.id, 'Highway Code rule has no Urdu text'));
      continue;
    }
    if (draft.published) {
      issues.push(issue('error', 'published_draft', source.id, 'Highway Code draft is marked published'));
    }
    if (draft.human_reviewed) {
      issues.push(issue('error', 'marked_reviewed', source.id, 'Highway Code draft is marked human-reviewed'));
    }
    requireUrdu(draft.translation_ur, source.id, issues, source.text_en);
    const englishBullets = (source.text_en.match(/•/g) || []).length;
    const urduBullets = (draft.translation_ur.match(/•/g) || []).length;
    if (englishBullets !== urduBullets) {
      issues.push(issue('error', 'bullet_mismatch', source.id, 'Bullet count does not match the English rule'));
    }
    const diff = multisetDiff(numberTokens(source.text_en), numberTokens(draft.translation_ur));
    if (diff.missing.length || diff.extra.length) {
      issues.push(issue('error', 'number_mismatch', source.id, 'Highway Code numbers changed'));
    }
  }
  return issues;
}
