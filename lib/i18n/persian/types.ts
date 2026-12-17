/**
 * Persian drafts for the 758-question bank.
 * They stay unpublished until a person reviews them. Nothing here
 * authorises a database write.
 */

export type PersianReviewStatus = 'draft';

export interface PersianQuestionDraft {
  id: string;
  topic: string;
  question: string;
  answers: [string, string, string, string];
  explanation: string;
  review_status: PersianReviewStatus;
  human_reviewed: false;
  published: false;
}

export interface PersianQuestionDraftFile {
  schema: 'lingotheory.fa_question_drafts.v1';
  language: 'fa';
  review_status: PersianReviewStatus;
  human_reviewed: false;
  published: false;
  do_not_write_database: true;
  do_not_publish: true;
  question_count: number;
  reused_prompts: number;
  reused_options: number;
  note: string;
  questions: PersianQuestionDraft[];
}

export interface PersianKeywordDraft {
  draft_id: string;
  term_en: string;
  term_normalized: string;
  translation_fa: string;
  explanation_fa: string;
  question_ids: string[];
  review_status: PersianReviewStatus;
  human_reviewed: false;
  published: false;
}

export interface PersianKeywordDraftFile {
  schema: 'lingotheory.fa_keyword_drafts.v1';
  language: 'fa';
  review_status: PersianReviewStatus;
  human_reviewed: false;
  published: false;
  do_not_write_database: true;
  do_not_publish: true;
  keyword_count: number;
  reused_terms: number;
  note: string;
  keywords: PersianKeywordDraft[];
}

export interface PersianHighwayDraft {
  id: string;
  translation_fa: string;
  review_status: PersianReviewStatus;
  human_reviewed: false;
  published: false;
}

export interface PersianHighwayDraftFile {
  schema: 'lingotheory.fa_highway_drafts.v1';
  language: 'fa';
  review_status: PersianReviewStatus;
  human_reviewed: false;
  published: false;
  do_not_write_database: true;
  do_not_publish: true;
  rule_count: number;
  note: string;
  rules: PersianHighwayDraft[];
}

export interface PersianTranslationIssue {
  severity: 'error' | 'warning';
  code: string;
  target: string;
  message: string;
}
