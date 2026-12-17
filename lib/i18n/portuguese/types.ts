/**
 * Portuguese drafts for the 758-question bank.
 * They stay unpublished until a person reviews them. Nothing here
 * authorises a database write.
 */

export type PortugueseReviewStatus = 'draft';

export interface PortugueseQuestionDraft {
  id: string;
  topic: string;
  question: string;
  answers: [string, string, string, string];
  explanation: string;
  review_status: PortugueseReviewStatus;
  human_reviewed: false;
  published: false;
}

export interface PortugueseQuestionDraftFile {
  schema: 'lingotheory.pt_question_drafts.v1';
  language: 'pt';
  review_status: PortugueseReviewStatus;
  human_reviewed: false;
  published: false;
  do_not_write_database: true;
  do_not_publish: true;
  question_count: number;
  reused_prompts: number;
  reused_options: number;
  note: string;
  questions: PortugueseQuestionDraft[];
}

export interface PortugueseKeywordDraft {
  draft_id: string;
  term_en: string;
  term_normalized: string;
  translation_pt: string;
  explanation_pt: string;
  question_ids: string[];
  review_status: PortugueseReviewStatus;
  human_reviewed: false;
  published: false;
}

export interface PortugueseKeywordDraftFile {
  schema: 'lingotheory.pt_keyword_drafts.v1';
  language: 'pt';
  review_status: PortugueseReviewStatus;
  human_reviewed: false;
  published: false;
  do_not_write_database: true;
  do_not_publish: true;
  keyword_count: number;
  reused_terms: number;
  note: string;
  keywords: PortugueseKeywordDraft[];
}

export interface PortugueseHighwayDraft {
  id: string;
  translation_pt: string;
  review_status: PortugueseReviewStatus;
  human_reviewed: false;
  published: false;
}

export interface PortugueseHighwayDraftFile {
  schema: 'lingotheory.pt_highway_drafts.v1';
  language: 'pt';
  review_status: PortugueseReviewStatus;
  human_reviewed: false;
  published: false;
  do_not_write_database: true;
  do_not_publish: true;
  rule_count: number;
  note: string;
  rules: PortugueseHighwayDraft[];
}

export interface PortugueseTranslationIssue {
  severity: 'error' | 'warning';
  code: string;
  target: string;
  message: string;
}
