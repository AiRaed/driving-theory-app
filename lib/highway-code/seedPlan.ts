import { overlayForRule } from './store';
import type {
  HighwayCatalogue,
  HighwayOverlayFile,
  HighwayRuleStatus,
  HighwayXrefFile,
} from './types';

export interface HighwaySeedRule {
  id: string;
  title: string;
  text_en: string;
  translation_ar: string;
  source_url: string;
  official_source_url: string;
  source_anchor: string;
  section_url: string;
  licence_exception: boolean;
  status: 'draft';
  published_at: null;
}

export interface HighwaySeedLink {
  rule_id: string;
  question_id: string;
}

export interface HighwaySeedRef {
  question_id: string;
  raw: string;
  pages: string[];
  unresolved: string[];
  missing_on_govuk: string[];
}

export interface HighwaySeedPlan {
  rules: HighwaySeedRule[];
  links: HighwaySeedLink[];
  refs: HighwaySeedRef[];
  licence: HighwayCatalogue['licence'];
}

export interface HighwaySeedExisting {
  translation_ar: string;
  source_url: string;
  official_source_url: string;
  status: HighwayRuleStatus;
  published_at: string | null;
}

export interface HighwaySeedWrite extends Omit<HighwaySeedRule, 'status' | 'published_at'> {
  status: HighwayRuleStatus;
  published_at: string | null;
}

/** Rules, Arabic text, and question associations taken from the current local files. */
export function buildHighwayCodeSeed(input: {
  catalogue: HighwayCatalogue;
  xrefs: HighwayXrefFile;
  overlay: HighwayOverlayFile;
}): HighwaySeedPlan {
  const rules = Object.values(input.catalogue.rules)
    .sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }))
    .map((official) => {
      const saved = overlayForRule(input.overlay, official.id);
      const sourceUrl = (saved.source_url || official.source_url).trim();
      return {
        id: official.id,
        title: official.title,
        text_en: official.text_en,
        translation_ar: saved.translation_ar.trim(),
        source_url: sourceUrl,
        official_source_url: official.source_url,
        source_anchor: official.source_anchor,
        section_url: official.section_url,
        licence_exception: official.licence_exception,
        status: 'draft' as const,
        published_at: null,
      };
    });

  const known = new Set(rules.map((rule) => rule.id));
  const linkKeys = new Set<string>();
  const links: HighwaySeedLink[] = [];
  input.xrefs.questions.forEach((question) => {
    question.rules.forEach((ruleId) => {
      if (!known.has(ruleId)) return;
      const key = `${ruleId}\0${question.question_id}`;
      if (linkKeys.has(key)) return;
      linkKeys.add(key);
      links.push({ rule_id: ruleId, question_id: question.question_id });
    });
  });

  const refs = input.xrefs.questions.map((question) => ({
    question_id: question.question_id,
    raw: question.raw,
    pages: question.pages,
    unresolved: question.unresolved,
    missing_on_govuk: question.missing_on_govuk,
  }));

  return { rules, links, refs, licence: input.catalogue.licence };
}

/**
 * A second import keeps an admin's translation and does not change publication.
 * A row that is not already stored is inserted as a draft.
 */
export function mergeHighwaySeedRule(
  existing: HighwaySeedExisting | null,
  incoming: HighwaySeedRule,
  now = new Date().toISOString()
): HighwaySeedWrite {
  if (!existing) return incoming;
  const keepTranslation = existing.translation_ar.trim().length > 0;
  const sourceOverridden = existing.source_url.trim() !== existing.official_source_url.trim();
  const published = existing.status === 'published';
  return {
    ...incoming,
    translation_ar: keepTranslation ? existing.translation_ar : incoming.translation_ar,
    source_url: sourceOverridden ? existing.source_url : incoming.source_url,
    status: published ? 'published' : 'draft',
    published_at: published ? existing.published_at || now : null,
  };
}
