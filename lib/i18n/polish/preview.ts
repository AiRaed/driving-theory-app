/**
 * Development-only overlay of unreviewed Polish drafts.
 * Production keeps the published language list and stored translations.
 * This module never writes Supabase.
 */

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { isPolishReviewPreview } from '../languages';
import {
  loadPolishHighwayDrafts,
  loadPolishKeywordDrafts,
  loadPolishQuestionDrafts,
} from './loadDrafts';
import type { PolishHighwayDraft, PolishKeywordDraft, PolishQuestionDraft } from './types';

function termKey(term: string): string {
  return String(term || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

let questions: Map<string, PolishQuestionDraft> | null = null;
let keywords: Map<string, PolishKeywordDraft> | null = null;
let highways: Map<string, string> | null = null;
let officialEnglish: Map<string, string> | null = null;

function questionsById(): Map<string, PolishQuestionDraft> {
  if (!questions) {
    questions = new Map();
    for (const draft of loadPolishQuestionDrafts()?.questions || []) {
      if (draft.id && !questions.has(draft.id)) questions.set(draft.id, draft);
    }
  }
  return questions;
}

function keywordsByTerm(): Map<string, PolishKeywordDraft> {
  if (!keywords) {
    keywords = new Map();
    for (const draft of loadPolishKeywordDrafts()?.keywords || []) {
      const key = draft.term_normalized || termKey(draft.term_en);
      if (key && !keywords.has(key)) keywords.set(key, draft);
    }
  }
  return keywords;
}

function highwaysById(): Map<string, string> {
  if (!highways) {
    highways = new Map();
    for (const draft of loadPolishHighwayDrafts()?.rules || []) {
      const text = String(draft.translation_pl || '').trim();
      if (draft.id && text && !highways.has(draft.id)) highways.set(draft.id, text);
    }
  }
  return highways;
}

export interface PolishLocaleBucket {
  promptPl: string;
  options: Array<{ pl: string }>;
  explanationPl: string;
}

/** Locale shape Practice and Mock Test already read. Empty when the draft file is absent. */
export function polishQuestionLocale(): Record<string, Record<string, PolishLocaleBucket>> | null {
  const file = loadPolishQuestionDrafts();
  if (!file?.questions?.length) return null;
  const locale: Record<string, Record<string, PolishLocaleBucket>> = {};
  for (const draft of file.questions) {
    const topic = draft.topic || 'alertness';
    if (!locale[topic]) locale[topic] = {};
    locale[topic][draft.id] = {
      promptPl: draft.question,
      options: draft.answers.map((answer) => ({ pl: answer || '' })),
      explanationPl: draft.explanation,
    };
  }
  return locale;
}

function officialEnglishById(): Map<string, string> {
  if (!officialEnglish) {
    officialEnglish = new Map();
    const file = path.join(process.cwd(), 'local-data/dvsa/staging/questions.v2.json');
    if (existsSync(file)) {
      const parsed = JSON.parse(readFileSync(file, 'utf8')) as {
        questions?: Array<{ id?: string; explanationEn?: string }>;
      };
      for (const row of parsed.questions || []) {
        const id = String(row.id || '').trim();
        const text = String(row.explanationEn || '').trim();
        if (id && text && !officialEnglish.has(id)) officialEnglish.set(id, text);
      }
    }
  }
  return officialEnglish;
}

export function developmentPolishExplanation(questionId: string): string {
  if (!isPolishReviewPreview()) return '';
  return String(questionsById().get(questionId)?.explanation || '').trim();
}

/** Official DVSA wording for a hint that has no stored English card. Does not write the bank. */
export function officialEnglishExplanation(questionId: string): string {
  if (!isPolishReviewPreview()) return '';
  return officialEnglishById().get(String(questionId || '').trim()) || '';
}

export interface KeywordPolishShape {
  term_en: string;
  translation_pl?: string | null;
  explanation_pl?: string | null;
  polish_review?: 'draft' | null;
}

export function applyDevelopmentKeywordPolish<T extends KeywordPolishShape>(card: T): T {
  if (!isPolishReviewPreview()) return card;
  if (String(card.translation_pl || '').trim() || String(card.explanation_pl || '').trim()) return card;
  const draft = keywordsByTerm().get(termKey(card.term_en));
  if (!draft) return card;
  return {
    ...card,
    translation_pl: draft.translation_pl,
    explanation_pl: draft.explanation_pl,
    polish_review: 'draft',
  };
}

export function developmentHighwayPolish(ruleId: string): string {
  if (!isPolishReviewPreview()) return '';
  return highwaysById().get(String(ruleId || '').trim()) || '';
}

export function attachDevelopmentHighwayPolish<T extends { id: string; translation_pl?: string | null }>(
  rules: T[]
): T[] {
  if (!isPolishReviewPreview()) return rules;
  return rules.map((rule) => {
    const existing = String(rule.translation_pl || '').trim();
    if (existing) return rule;
    const translation = developmentHighwayPolish(rule.id);
    if (!translation) return rule;
    return { ...rule, translation_pl: translation };
  });
}

/** Clears the in-memory draft maps after a local wording edit. */
export function resetPolishPreviewCache(): void {
  questions = null;
  keywords = null;
  highways = null;
  officialEnglish = null;
}

export type { PolishHighwayDraft };
