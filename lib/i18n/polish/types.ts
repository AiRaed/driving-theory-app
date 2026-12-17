/**
 * Polish drafts for the 758-question bank.
 * They stay unpublished until a person reviews them. Nothing here
 * authorises a database write.
 */

export type PolishReviewStatus = 'draft';

export interface PolishQuestionDraft {
  id: string;
  topic: string;
  question: string;
  answers: [string, string, string, string];
  explanation: string;
  review_status: PolishReviewStatus;
  human_reviewed: false;
  published: false;
}

export interface PolishQuestionDraftFile {
  schema: 'lingotheory.pl_question_drafts.v1';
  language: 'pl';
  review_status: PolishReviewStatus;
  human_reviewed: false;
  published: false;
  do_not_write_database: true;
  do_not_publish: true;
  question_count: number;
  reused_prompts: number;
  reused_options: number;
  note: string;
  questions: PolishQuestionDraft[];
}

export interface PolishKeywordDraft {
  draft_id: string;
  term_en: string;
  term_normalized: string;
  translation_pl: string;
  explanation_pl: string;
  question_ids: string[];
  review_status: PolishReviewStatus;
  human_reviewed: false;
  published: false;
}

export interface PolishKeywordDraftFile {
  schema: 'lingotheory.pl_keyword_drafts.v1';
  language: 'pl';
  review_status: PolishReviewStatus;
  human_reviewed: false;
  published: false;
  do_not_write_database: true;
  do_not_publish: true;
  keyword_count: number;
  note: string;
  keywords: PolishKeywordDraft[];
}

export interface PolishHighwayDraft {
  id: string;
  translation_pl: string;
  review_status: PolishReviewStatus;
  human_reviewed: false;
  published: false;
}

export interface PolishHighwayDraftFile {
  schema: 'lingotheory.pl_highway_drafts.v1';
  language: 'pl';
  review_status: PolishReviewStatus;
  human_reviewed: false;
  published: false;
  do_not_write_database: true;
  do_not_publish: true;
  rule_count: number;
  note: string;
  rules: PolishHighwayDraft[];
}

export interface PolishTranslationIssue {
  severity: 'error' | 'warning';
  code: string;
  target: string;
  message: string;
}
