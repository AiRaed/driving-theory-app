/**
 * Development-only overlay of unreviewed Portuguese drafts.
 * Production keeps the published language list and stored translations.
 * This module never writes Supabase.
 */

import { isPortugueseReviewPreview } from '../languages';
import {
  loadPortugueseHighwayDrafts,
  loadPortugueseKeywordDrafts,
  loadPortugueseQuestionDrafts,
} from './loadDrafts';
import type { PortugueseHighwayDraft, PortugueseKeywordDraft, PortugueseQuestionDraft } from './types';

function termKey(term: string): string {
  return String(term || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

let questions: Map<string, PortugueseQuestionDraft> | null = null;
let keywords: Map<string, PortugueseKeywordDraft> | null = null;
let highways: Map<string, string> | null = null;

function questionsById(): Map<string, PortugueseQuestionDraft> {
  const next = new Map<string, PortugueseQuestionDraft>();
  for (const draft of loadPortugueseQuestionDrafts()?.questions || []) {
    if (draft.id && !next.has(draft.id)) next.set(draft.id, draft);
  }
  questions = next;
  return next;
}

function keywordsByTerm(): Map<string, PortugueseKeywordDraft> {
  const next = new Map<string, PortugueseKeywordDraft>();
  for (const draft of loadPortugueseKeywordDrafts()?.keywords || []) {
    const key = draft.term_normalized || termKey(draft.term_en);
    if (key && !next.has(key)) next.set(key, draft);
  }
  keywords = next;
  return next;
}

function highwaysById(): Map<string, string> {
  const next = new Map<string, string>();
  for (const draft of loadPortugueseHighwayDrafts()?.rules || []) {
    const text = String(draft.translation_pt || '').trim();
    if (draft.id && text && !next.has(draft.id)) next.set(draft.id, text);
  }
  highways = next;
  return next;
}

export interface PortugueseLocaleBucket {
  promptPt: string;
  options: Array<{ pt: string }>;
  explanationPt: string;
}

/** Locale shape Practice and Mock Test already read. Empty when the draft file is absent. */
export function portugueseQuestionLocale(): Record<string, Record<string, PortugueseLocaleBucket>> | null {
  const file = loadPortugueseQuestionDrafts();
  if (!file?.questions?.length) return null;
  const locale: Record<string, Record<string, PortugueseLocaleBucket>> = {};
  for (const draft of file.questions) {
    const topic = draft.topic || 'alertness';
    if (!locale[topic]) locale[topic] = {};
    locale[topic][draft.id] = {
      promptPt: draft.question,
      options: draft.answers.map((answer) => ({ pt: answer || '' })),
      explanationPt: draft.explanation,
    };
  }
  return locale;
}

export function developmentPortugueseExplanation(questionId: string): string {
  if (!isPortugueseReviewPreview()) return '';
  return String(questionsById().get(questionId)?.explanation || '').trim();
}

export interface KeywordPortugueseShape {
  term_en: string;
  translation_pt?: string | null;
  explanation_pt?: string | null;
  portuguese_review?: 'draft' | null;
}

export function applyDevelopmentKeywordPortuguese<T extends KeywordPortugueseShape>(card: T): T {
  if (!isPortugueseReviewPreview()) return card;
  if (String(card.translation_pt || '').trim() || String(card.explanation_pt || '').trim()) return card;
  const draft = keywordsByTerm().get(termKey(card.term_en));
  if (!draft) return card;
  return {
    ...card,
    translation_pt: draft.translation_pt,
    explanation_pt: draft.explanation_pt,
    portuguese_review: 'draft',
  };
}

export function developmentHighwayPortuguese(ruleId: string): string {
  if (!isPortugueseReviewPreview()) return '';
  return highwaysById().get(String(ruleId || '').trim()) || '';
}

export function attachDevelopmentHighwayPortuguese<T extends { id: string; translation_pt?: string | null }>(
  rules: T[]
): T[] {
  if (!isPortugueseReviewPreview()) return rules;
  return rules.map((rule) => {
    const existing = String(rule.translation_pt || '').trim();
    if (existing) return rule;
    const translation = developmentHighwayPortuguese(rule.id);
    if (!translation) return rule;
    return { ...rule, translation_pt: translation };
  });
}

export function resetPortuguesePreviewCache(): void {
  questions = null;
  keywords = null;
  highways = null;
}

export type { PortugueseHighwayDraft };
