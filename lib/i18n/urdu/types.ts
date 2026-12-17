/**
 * Urdu drafts for the 758-question bank.
 * They stay unpublished until a person reviews them. Nothing here
 * authorises a database write.
 */

export type UrduReviewStatus = 'draft';

export interface UrduQuestionDraft {
  id: string;
  topic: string;
  question: string;
  answers: [string, string, string, string];
  explanation: string;
  review_status: UrduReviewStatus;
  human_reviewed: false;
  published: false;
}

export interface UrduQuestionDraftFile {
  schema: 'lingotheory.ur_question_drafts.v1';
  language: 'ur';
  review_status: UrduReviewStatus;
  human_reviewed: false;
  published: false;
  do_not_write_database: true;
  do_not_publish: true;
  question_count: number;
  reused_prompts: number;
  reused_options: number;
  note: string;
  questions: UrduQuestionDraft[];
}

export interface UrduKeywordDraft {
  draft_id: string;
  term_en: string;
  term_normalized: string;
  translation_ur: string;
  explanation_ur: string;
  question_ids: string[];
  review_status: UrduReviewStatus;
  human_reviewed: false;
  published: false;
}

export interface UrduKeywordDraftFile {
  schema: 'lingotheory.ur_keyword_drafts.v1';
  language: 'ur';
  review_status: UrduReviewStatus;
  human_reviewed: false;
  published: false;
  do_not_write_database: true;
  do_not_publish: true;
  keyword_count: number;
  reused_terms: number;
  note: string;
  keywords: UrduKeywordDraft[];
}

export interface UrduHighwayDraft {
  id: string;
  translation_ur: string;
  review_status: UrduReviewStatus;
  human_reviewed: false;
  published: false;
}

export interface UrduHighwayDraftFile {
  schema: 'lingotheory.ur_highway_drafts.v1';
  language: 'ur';
  review_status: UrduReviewStatus;
  human_reviewed: false;
  published: false;
  do_not_write_database: true;
  do_not_publish: true;
  rule_count: number;
  note: string;
  rules: UrduHighwayDraft[];
}

export interface UrduTranslationIssue {
  severity: 'error' | 'warning';
  code: string;
  target: string;
  message: string;
}
