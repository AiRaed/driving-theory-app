export const HIGHWAY_CODE_ATTRIBUTION =
  'Contains public sector information licensed under the Open Government Licence v3.0.';

export const OGL_V3_URL =
  'https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/';

export type HighwayRuleStatus = 'draft' | 'published';

export interface HighwayLicence {
  name: 'Open Government Licence v3.0';
  url: string;
  source_page: string;
  statement: string;
  attribution: string;
  checked_at: string;
  translation_allowed: boolean;
  exceptions_found: boolean;
  exception_notes: string[];
  notes: string;
}

export interface OfficialHighwayRule {
  id: string;
  title: string;
  text_en: string;
  source_url: string;
  source_anchor: string;
  section_url: string;
  licence_exception: boolean;
}

export interface HighwayCatalogue {
  fetched_at: string;
  licence: HighwayLicence;
  rules: Record<string, OfficialHighwayRule>;
}

export interface HighwayQuestionXref {
  question_id: string;
  raw: string;
  rules: string[];
  pages: string[];
  unresolved: string[];
  missing_on_govuk: string[];
}

export interface HighwayXrefFile {
  source: {
    workbook: string;
    column: 'Cat B Book XRefs';
    column_letter: 'W';
  };
  questions: HighwayQuestionXref[];
}

export interface HighwayRuleOverlay {
  status: HighwayRuleStatus;
  translation_ar: string;
  source_url?: string;
  updated_at: string;
}

export interface HighwayOverlayFile {
  rules: Record<string, HighwayRuleOverlay>;
}

export interface LearnerHighwayRule {
  id: string;
  title: string;
  text_en: string;
  translation_ar: string;
  source_url: string;
}

export interface AdminHighwayRule {
  id: string;
  title: string;
  text_en: string;
  translation_ar: string;
  source_url: string;
  official_source_url: string;
  status: HighwayRuleStatus;
  question_ids: string[];
  publishable: boolean;
  publish_block: string;
  licence_exception: boolean;
}

export interface AdminHighwayPayload {
  licence: HighwayLicence;
  rules: AdminHighwayRule[];
  questions: HighwayQuestionXref[];
  counts: {
    questions_with_rules: number;
    page_only_questions: number;
    unresolved_questions: number;
    published_rules: number;
    rules_with_text: number;
  };
}
