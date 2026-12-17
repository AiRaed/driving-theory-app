/**
 * Development-only overlay of unreviewed Bengali drafts.
 * Production keeps the published language list and stored translations.
 * This module never writes Supabase.
 */

import { isBengaliReviewPreview } from '../languages';
import {
  loadBengaliHighwayDrafts,
  loadBengaliKeywordDrafts,
  loadBengaliQuestionDrafts,
} from './loadDrafts';
import type { BengaliHighwayDraft, BengaliKeywordDraft, BengaliQuestionDraft } from './types';

function termKey(term: string): string {
  return String(term || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

let questions: Map<string, BengaliQuestionDraft> | null = null;
let keywords: Map<string, BengaliKeywordDraft> | null = null;
let highways: Map<string, string> | null = null;

function questionsById(): Map<string, BengaliQuestionDraft> {
  if (!questions) {
    questions = new Map();
    for (const draft of loadBengaliQuestionDrafts()?.questions || []) {
      if (draft.id && !questions.has(draft.id)) questions.set(draft.id, draft);
    }
  }
  return questions;
}

function keywordsByTerm(): Map<string, BengaliKeywordDraft> {
  if (!keywords) {
    keywords = new Map();
    for (const draft of loadBengaliKeywordDrafts()?.keywords || []) {
      const key = draft.term_normalized || termKey(draft.term_en);
      if (key && !keywords.has(key)) keywords.set(key, draft);
    }
  }
  return keywords;
}

function highwaysById(): Map<string, string> {
  if (!highways) {
    highways = new Map();
    for (const draft of loadBengaliHighwayDrafts()?.rules || []) {
      const text = String(draft.translation_bn || '').trim();
      if (draft.id && text && !highways.has(draft.id)) highways.set(draft.id, text);
    }
  }
  return highways;
}

export interface BengaliLocaleBucket {
  promptBn: string;
  options: Array<{ bn: string }>;
  explanationBn: string;
}

/** Locale shape Practice and Mock Test already read. Empty when the draft file is absent. */
export function bengaliQuestionLocale(): Record<string, Record<string, BengaliLocaleBucket>> | null {
  const file = loadBengaliQuestionDrafts();
  if (!file?.questions?.length) return null;
  const locale: Record<string, Record<string, BengaliLocaleBucket>> = {};
  for (const draft of file.questions) {
    const topic = draft.topic || 'alertness';
    if (!locale[topic]) locale[topic] = {};
    locale[topic][draft.id] = {
      promptBn: draft.question,
      options: draft.answers.map((answer) => ({ bn: answer || '' })),
      explanationBn: draft.explanation,
    };
  }
  return locale;
}

export function developmentBengaliExplanation(questionId: string): string {
  if (!isBengaliReviewPreview()) return '';
  return String(questionsById().get(questionId)?.explanation || '').trim();
}

export interface KeywordBengaliShape {
  term_en: string;
  translation_bn?: string | null;
  explanation_bn?: string | null;
  bengali_review?: 'draft' | null;
}

export function applyDevelopmentKeywordBengali<T extends KeywordBengaliShape>(card: T): T {
  if (!isBengaliReviewPreview()) return card;
  if (String(card.translation_bn || '').trim() || String(card.explanation_bn || '').trim()) return card;
  const draft = keywordsByTerm().get(termKey(card.term_en));
  if (!draft) return card;
  return {
    ...card,
    translation_bn: draft.translation_bn,
    explanation_bn: draft.explanation_bn,
    bengali_review: 'draft',
  };
}

export function developmentHighwayBengali(ruleId: string): string {
  if (!isBengaliReviewPreview()) return '';
  return highwaysById().get(String(ruleId || '').trim()) || '';
}

export function attachDevelopmentHighwayBengali<T extends { id: string; translation_bn?: string | null }>(
  rules: T[]
): T[] {
  if (!isBengaliReviewPreview()) return rules;
  return rules.map((rule) => {
    const existing = String(rule.translation_bn || '').trim();
    if (existing) return rule;
    const translation = developmentHighwayBengali(rule.id);
    if (!translation) return rule;
    return { ...rule, translation_bn: translation };
  });
}

export function resetBengaliPreviewCache(): void {
  questions = null;
  keywords = null;
  highways = null;
}

export type { BengaliHighwayDraft };
