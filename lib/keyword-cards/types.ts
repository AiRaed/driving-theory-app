/**
 * Keyword Cards (LingoTheory V2).
 *
 * One row per difficult term: canonical English, optional Arabic, one optional
 * image. Independent of per-language keyword_cards and of Explanation Hints.
 * Learners only see status = 'published'. Mock Test must not render these.
 */

import type { LearningCardStatus } from '../learning-cards/types';

export const KEYWORD_CARDS_MIGRATION = '0011_keyword_cards.sql';

export type KeywordCardStatus = LearningCardStatus;

export interface KeywordRecord {
  id: string;
  term_en: string;
  term_normalized: string;
  explanation_en: string;
  translation_ar: string;
  explanation_ar: string;
  image_url: string | null;
  image_alt: string | null;
  image_storage_path: string | null;
  status: KeywordCardStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
  published_at: string | null;
  reviewed_at: string | null;
  reviewed_by: string | null;
}

export interface KeywordQuestionLink {
  keyword_id: string;
  question_id: string;
  created_at: string;
  created_by: string | null;
}

export interface KeywordSave {
  id: string;
  user_id: string;
  keyword_id: string;
  created_at: string;
}

/** Fields a learner may see. No review notes and no answer key. */
export interface LearnerKeywordCard {
  id: string;
  term_en: string;
  translation_ar: string;
  explanation_en: string;
  explanation_ar: string;
  image_url: string | null;
  image_alt: string | null;
  /** Approved literal phrases for this term. Omitted from saved-card lists. */
  aliases?: string[];
  /** Present when Arabic on this response came from the development draft preview. */
  arabic_review?: 'approved' | 'draft';
  /** Unpublished Polish draft. Absent in production. */
  translation_pl?: string;
  explanation_pl?: string;
  polish_review?: 'draft';
  /** Unpublished Urdu draft. Absent in production. */
  translation_ur?: string;
  explanation_ur?: string;
  urdu_review?: 'draft';
  /** Unpublished Romanian draft. Absent in production. */
  translation_ro?: string;
  explanation_ro?: string;
  romanian_review?: 'draft';
  /** Unpublished Bengali draft. Absent in production. */
  translation_bn?: string;
  explanation_bn?: string;
  bengali_review?: 'draft';
  /** Unpublished Persian draft. Absent in production. */
  translation_fa?: string;
  explanation_fa?: string;
  persian_review?: 'draft';
  /** Unpublished Portuguese draft. Absent in production. */
  translation_pt?: string;
  explanation_pt?: string;
  portuguese_review?: 'draft';
}

export interface KeywordInput {
  term_en: string;
  explanation_en: string;
  translation_ar?: string | null;
  explanation_ar?: string | null;
  image_url?: string | null;
  image_alt?: string | null;
  notes?: string | null;
}

export interface KeywordImageInput {
  image_url: string | null;
  image_alt?: string | null;
  image_storage_path?: string | null;
}
