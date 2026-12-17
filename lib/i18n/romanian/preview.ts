/**
 * Development-only overlay of unreviewed Romanian drafts.
 * Production keeps the published language list and stored translations.
 * This module never writes Supabase.
 */

import { isRomanianReviewPreview } from '../languages';
import {
  loadRomanianHighwayDrafts,
  loadRomanianKeywordDrafts,
  loadRomanianQuestionDrafts,
} from './loadDrafts';
import type { RomanianHighwayDraft, RomanianKeywordDraft, RomanianQuestionDraft } from './types';

function termKey(term: string): string {
  return String(term || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

let questions: Map<string, RomanianQuestionDraft> | null = null;
let keywords: Map<string, RomanianKeywordDraft> | null = null;
let highways: Map<string, string> | null = null;

function questionsById(): Map<string, RomanianQuestionDraft> {
  if (!questions) {
    questions = new Map();
    for (const draft of loadRomanianQuestionDrafts()?.questions || []) {
      if (draft.id && !questions.has(draft.id)) questions.set(draft.id, draft);
    }
  }
  return questions;
}

function keywordsByTerm(): Map<string, RomanianKeywordDraft> {
  if (!keywords) {
    keywords = new Map();
    for (const draft of loadRomanianKeywordDrafts()?.keywords || []) {
      const key = draft.term_normalized || termKey(draft.term_en);
      if (key && !keywords.has(key)) keywords.set(key, draft);
    }
  }
  return keywords;
}

function highwaysById(): Map<string, string> {
  if (!highways) {
    highways = new Map();
    for (const draft of loadRomanianHighwayDrafts()?.rules || []) {
      const text = String(draft.translation_ro || '').trim();
      if (draft.id && text && !highways.has(draft.id)) highways.set(draft.id, text);
    }
  }
  return highways;
}

export interface RomanianLocaleBucket {
  promptRo: string;
  options: Array<{ ro: string }>;
  explanationRo: string;
}

/** Locale shape Practice and Mock Test already read. Empty when the draft file is absent. */
export function romanianQuestionLocale(): Record<string, Record<string, RomanianLocaleBucket>> | null {
  const file = loadRomanianQuestionDrafts();
  if (!file?.questions?.length) return null;
  const locale: Record<string, Record<string, RomanianLocaleBucket>> = {};
  for (const draft of file.questions) {
    const topic = draft.topic || 'alertness';
    if (!locale[topic]) locale[topic] = {};
    locale[topic][draft.id] = {
      promptRo: draft.question,
      options: draft.answers.map((answer) => ({ ro: answer || '' })),
      explanationRo: draft.explanation,
    };
  }
  return locale;
}

export function developmentRomanianExplanation(questionId: string): string {
  if (!isRomanianReviewPreview()) return '';
  return String(questionsById().get(questionId)?.explanation || '').trim();
}

export interface KeywordRomanianShape {
  term_en: string;
  translation_ro?: string | null;
  explanation_ro?: string | null;
  romanian_review?: 'draft' | null;
}

export function applyDevelopmentKeywordRomanian<T extends KeywordRomanianShape>(card: T): T {
  if (!isRomanianReviewPreview()) return card;
  if (String(card.translation_ro || '').trim() || String(card.explanation_ro || '').trim()) return card;
  const draft = keywordsByTerm().get(termKey(card.term_en));
  if (!draft) return card;
  return {
    ...card,
    translation_ro: draft.translation_ro,
    explanation_ro: draft.explanation_ro,
    romanian_review: 'draft',
  };
}

export function developmentHighwayRomanian(ruleId: string): string {
  if (!isRomanianReviewPreview()) return '';
  return highwaysById().get(String(ruleId || '').trim()) || '';
}

export function attachDevelopmentHighwayRomanian<T extends { id: string; translation_ro?: string | null }>(
  rules: T[]
): T[] {
  if (!isRomanianReviewPreview()) return rules;
  return rules.map((rule) => {
    const existing = String(rule.translation_ro || '').trim();
    if (existing) return rule;
    const translation = developmentHighwayRomanian(rule.id);
    if (!translation) return rule;
    return { ...rule, translation_ro: translation };
  });
}

export function resetRomanianPreviewCache(): void {
  questions = null;
  keywords = null;
  highways = null;
}

export type { RomanianHighwayDraft };
