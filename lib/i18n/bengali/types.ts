/**
 * Bengali drafts for the 758-question bank.
 * They stay unpublished until a person reviews them. Nothing here
 * authorises a database write.
 */

export type BengaliReviewStatus = 'draft';

export interface BengaliQuestionDraft {
  id: string;
  topic: string;
  question: string;
  answers: [string, string, string, string];
  explanation: string;
  review_status: BengaliReviewStatus;
  human_reviewed: false;
  published: false;
}

export interface BengaliQuestionDraftFile {
  schema: 'lingotheory.bn_question_drafts.v1';
  language: 'bn';
  review_status: BengaliReviewStatus;
  human_reviewed: false;
  published: false;
  do_not_write_database: true;
  do_not_publish: true;
  question_count: number;
  reused_prompts: number;
  reused_options: number;
  note: string;
  questions: BengaliQuestionDraft[];
}

export interface BengaliKeywordDraft {
  draft_id: string;
  term_en: string;
  term_normalized: string;
  translation_bn: string;
  explanation_bn: string;
  question_ids: string[];
  review_status: BengaliReviewStatus;
  human_reviewed: false;
  published: false;
}

export interface BengaliKeywordDraftFile {
  schema: 'lingotheory.bn_keyword_drafts.v1';
  language: 'bn';
  review_status: BengaliReviewStatus;
  human_reviewed: false;
  published: false;
  do_not_write_database: true;
  do_not_publish: true;
  keyword_count: number;
  note: string;
  keywords: BengaliKeywordDraft[];
}

export interface BengaliHighwayDraft {
  id: string;
  translation_bn: string;
  review_status: BengaliReviewStatus;
  human_reviewed: false;
  published: false;
}

export interface BengaliHighwayDraftFile {
  schema: 'lingotheory.bn_highway_drafts.v1';
  language: 'bn';
  review_status: BengaliReviewStatus;
  human_reviewed: false;
  published: false;
  do_not_write_database: true;
  do_not_publish: true;
  rule_count: number;
  note: string;
  rules: BengaliHighwayDraft[];
}

export interface BengaliTranslationIssue {
  severity: 'error' | 'warning';
  code: string;
  target: string;
  message: string;
}
