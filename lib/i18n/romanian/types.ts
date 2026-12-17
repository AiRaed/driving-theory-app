/**
 * Romanian drafts for the 758-question bank.
 * They stay unpublished until a person reviews them. Nothing here
 * authorises a database write.
 */

export type RomanianReviewStatus = 'draft';

export interface RomanianQuestionDraft {
  id: string;
  topic: string;
  question: string;
  answers: [string, string, string, string];
  explanation: string;
  review_status: RomanianReviewStatus;
  human_reviewed: false;
  published: false;
}

export interface RomanianQuestionDraftFile {
  schema: 'lingotheory.ro_question_drafts.v1';
  language: 'ro';
  review_status: RomanianReviewStatus;
  human_reviewed: false;
  published: false;
  do_not_write_database: true;
  do_not_publish: true;
  question_count: number;
  reused_prompts: number;
  reused_options: number;
  note: string;
  questions: RomanianQuestionDraft[];
}

export interface RomanianKeywordDraft {
  draft_id: string;
  term_en: string;
  term_normalized: string;
  translation_ro: string;
  explanation_ro: string;
  question_ids: string[];
  review_status: RomanianReviewStatus;
  human_reviewed: false;
  published: false;
}

export interface RomanianKeywordDraftFile {
  schema: 'lingotheory.ro_keyword_drafts.v1';
  language: 'ro';
  review_status: RomanianReviewStatus;
  human_reviewed: false;
  published: false;
  do_not_write_database: true;
  do_not_publish: true;
  keyword_count: number;
  note: string;
  keywords: RomanianKeywordDraft[];
}

export interface RomanianHighwayDraft {
  id: string;
  translation_ro: string;
  review_status: RomanianReviewStatus;
  human_reviewed: false;
  published: false;
}

export interface RomanianHighwayDraftFile {
  schema: 'lingotheory.ro_highway_drafts.v1';
  language: 'ro';
  review_status: RomanianReviewStatus;
  human_reviewed: false;
  published: false;
  do_not_write_database: true;
  do_not_publish: true;
  rule_count: number;
  note: string;
  rules: RomanianHighwayDraft[];
}

export interface RomanianTranslationIssue {
  severity: 'error' | 'warning';
  code: string;
  target: string;
  message: string;
}
