/**
 * Development-only overlay of unreviewed Persian drafts.
 * Production keeps the published language list and stored translations.
 * This module never writes Supabase.
 */

import { isPersianReviewPreview } from '../languages';
import {
  loadPersianHighwayDrafts,
  loadPersianKeywordDrafts,
  loadPersianQuestionDrafts,
} from './loadDrafts';
import type { PersianHighwayDraft, PersianKeywordDraft, PersianQuestionDraft } from './types';

function termKey(term: string): string {
  return String(term || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

let questions: Map<string, PersianQuestionDraft> | null = null;
let keywords: Map<string, PersianKeywordDraft> | null = null;
let highways: Map<string, string> | null = null;

function questionsById(): Map<string, PersianQuestionDraft> {
  if (!questions) {
    questions = new Map();
    for (const draft of loadPersianQuestionDrafts()?.questions || []) {
      if (draft.id && !questions.has(draft.id)) questions.set(draft.id, draft);
    }
  }
  return questions;
}

function keywordsByTerm(): Map<string, PersianKeywordDraft> {
  if (!keywords) {
    keywords = new Map();
    for (const draft of loadPersianKeywordDrafts()?.keywords || []) {
      const key = draft.term_normalized || termKey(draft.term_en);
      if (key && !keywords.has(key)) keywords.set(key, draft);
    }
  }
  return keywords;
}

function highwaysById(): Map<string, string> {
  if (!highways) {
    highways = new Map();
    for (const draft of loadPersianHighwayDrafts()?.rules || []) {
      const text = String(draft.translation_fa || '').trim();
      if (draft.id && text && !highways.has(draft.id)) highways.set(draft.id, text);
    }
  }
  return highways;
}

export interface PersianLocaleBucket {
  promptFa: string;
  options: Array<{ fa: string }>;
  explanationFa: string;
}

/** Locale shape Practice and Mock Test already read. Empty when the draft file is absent. */
export function persianQuestionLocale(): Record<string, Record<string, PersianLocaleBucket>> | null {
  const file = loadPersianQuestionDrafts();
  if (!file?.questions?.length) return null;
  const locale: Record<string, Record<string, PersianLocaleBucket>> = {};
  for (const draft of file.questions) {
    const topic = draft.topic || 'alertness';
    if (!locale[topic]) locale[topic] = {};
    locale[topic][draft.id] = {
      promptFa: draft.question,
      options: draft.answers.map((answer) => ({ fa: answer || '' })),
      explanationFa: draft.explanation,
    };
  }
  return locale;
}

export function developmentPersianExplanation(questionId: string): string {
  if (!isPersianReviewPreview()) return '';
  return String(questionsById().get(questionId)?.explanation || '').trim();
}

export interface KeywordPersianShape {
  term_en: string;
  translation_fa?: string | null;
  explanation_fa?: string | null;
  persian_review?: 'draft' | null;
}

export function applyDevelopmentKeywordPersian<T extends KeywordPersianShape>(card: T): T {
  if (!isPersianReviewPreview()) return card;
  if (String(card.translation_fa || '').trim() || String(card.explanation_fa || '').trim()) return card;
  const draft = keywordsByTerm().get(termKey(card.term_en));
  if (!draft) return card;
  return {
    ...card,
    translation_fa: draft.translation_fa,
    explanation_fa: draft.explanation_fa,
    persian_review: 'draft',
  };
}

export function developmentHighwayPersian(ruleId: string): string {
  if (!isPersianReviewPreview()) return '';
  return highwaysById().get(String(ruleId || '').trim()) || '';
}

export function attachDevelopmentHighwayPersian<T extends { id: string; translation_fa?: string | null }>(
  rules: T[]
): T[] {
  if (!isPersianReviewPreview()) return rules;
  return rules.map((rule) => {
    const existing = String(rule.translation_fa || '').trim();
    if (existing) return rule;
    const translation = developmentHighwayPersian(rule.id);
    if (!translation) return rule;
    return { ...rule, translation_fa: translation };
  });
}

export function resetPersianPreviewCache(): void {
  questions = null;
  keywords = null;
  highways = null;
}

export type { PersianHighwayDraft };
