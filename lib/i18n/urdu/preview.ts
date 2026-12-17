/**
 * Development-only overlay of unreviewed Urdu drafts.
 * Production keeps the published language list and stored translations.
 * This module never writes Supabase.
 */

import { isUrduReviewPreview } from '../languages';
import { loadUrduHighwayDrafts, loadUrduKeywordDrafts, loadUrduQuestionDrafts } from './loadDrafts';
import type { UrduHighwayDraft, UrduKeywordDraft, UrduQuestionDraft } from './types';

function termKey(term: string): string {
  return String(term || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

let questions: Map<string, UrduQuestionDraft> | null = null;
let keywords: Map<string, UrduKeywordDraft> | null = null;
let highways: Map<string, string> | null = null;

function questionsById(): Map<string, UrduQuestionDraft> {
  if (!questions) {
    questions = new Map();
    for (const draft of loadUrduQuestionDrafts()?.questions || []) {
      if (draft.id && !questions.has(draft.id)) questions.set(draft.id, draft);
    }
  }
  return questions;
}

function keywordsByTerm(): Map<string, UrduKeywordDraft> {
  if (!keywords) {
    keywords = new Map();
    for (const draft of loadUrduKeywordDrafts()?.keywords || []) {
      const key = draft.term_normalized || termKey(draft.term_en);
      if (key && !keywords.has(key)) keywords.set(key, draft);
    }
  }
  return keywords;
}

function highwaysById(): Map<string, string> {
  if (!highways) {
    highways = new Map();
    for (const draft of loadUrduHighwayDrafts()?.rules || []) {
      const text = String(draft.translation_ur || '').trim();
      if (draft.id && text && !highways.has(draft.id)) highways.set(draft.id, text);
    }
  }
  return highways;
}

export interface UrduLocaleBucket {
  promptUr: string;
  options: Array<{ ur: string }>;
  explanationUr: string;
}

/** Locale shape Practice and Mock Test already read. Empty when the draft file is absent. */
export function urduQuestionLocale(): Record<string, Record<string, UrduLocaleBucket>> | null {
  const file = loadUrduQuestionDrafts();
  if (!file?.questions?.length) return null;
  const locale: Record<string, Record<string, UrduLocaleBucket>> = {};
  for (const draft of file.questions) {
    const topic = draft.topic || 'alertness';
    if (!locale[topic]) locale[topic] = {};
    locale[topic][draft.id] = {
      promptUr: draft.question,
      options: draft.answers.map((answer) => ({ ur: answer || '' })),
      explanationUr: draft.explanation,
    };
  }
  return locale;
}

export function developmentUrduExplanation(questionId: string): string {
  if (!isUrduReviewPreview()) return '';
  return String(questionsById().get(questionId)?.explanation || '').trim();
}

export interface KeywordUrduShape {
  term_en: string;
  translation_ur?: string | null;
  explanation_ur?: string | null;
  urdu_review?: 'draft' | null;
}

export function applyDevelopmentKeywordUrdu<T extends KeywordUrduShape>(card: T): T {
  if (!isUrduReviewPreview()) return card;
  const draft = keywordsByTerm().get(termKey(card.term_en));
  if (!draft) {
    return { ...card, translation_ur: '', explanation_ur: '', urdu_review: null };
  }
  return {
    ...card,
    translation_ur: draft.translation_ur,
    explanation_ur: draft.explanation_ur,
    urdu_review: 'draft',
  };
}

export function developmentHighwayUrdu(ruleId: string): string {
  if (!isUrduReviewPreview()) return '';
  return highwaysById().get(String(ruleId || '').trim()) || '';
}

export function attachDevelopmentHighwayUrdu<T extends { id: string; translation_ur?: string | null }>(
  rules: T[]
): T[] {
  if (!isUrduReviewPreview()) return rules;
  return rules.map((rule) => {
    const translation = developmentHighwayUrdu(rule.id);
    return { ...rule, translation_ur: translation };
  });
}

export function resetUrduPreviewCache(): void {
  questions = null;
  keywords = null;
  highways = null;
}

export type { UrduHighwayDraft };
