import { readHighwayCatalogue, readHighwayXrefs } from './catalogue';
import { isGovUkHighwayRuleUrl, publishBlockReason } from './publish';
import { overlayForRule, readHighwayOverlay, saveHighwayOverlayRule } from './store';
import type {
  AdminHighwayPayload,
  AdminHighwayRule,
  HighwayCatalogue,
  HighwayLicence,
  HighwayOverlayFile,
  HighwayQuestionXref,
  HighwayRuleStatus,
  HighwayXrefFile,
  LearnerHighwayRule,
  OfficialHighwayRule,
} from './types';

function questionRules(question: HighwayQuestionXref | undefined): string[] {
  return question?.rules || [];
}

export function learnerHighwayRules(
  questionId: string,
  catalogue: HighwayCatalogue,
  xrefs: HighwayXrefFile,
  overlay: HighwayOverlayFile
): LearnerHighwayRule[] {
  const question = xrefs.questions.find((item) => item.question_id === questionId);
  const rules: LearnerHighwayRule[] = [];
  questionRules(question).forEach((id) => {
    const official = catalogue.rules[id];
    const saved = overlayForRule(overlay, id);
    if (saved.status !== 'published' || !official) return;
    const sourceUrl = saved.source_url || official.source_url;
    if (publishBlockReason(official, catalogue.licence, sourceUrl)) return;
    const translation = saved.translation_ar.trim();
    rules.push({
      id: official.id,
      title: official.title,
      text_en: official.text_en,
      translation_ar: translation,
      source_url: sourceUrl,
    });
  });
  return rules;
}

export function publishedHighwayRulesForQuestion(questionId: string): LearnerHighwayRule[] {
  return learnerHighwayRules(
    questionId.trim(),
    readHighwayCatalogue(),
    readHighwayXrefs(),
    readHighwayOverlay()
  );
}

export function adminHighwayPayloadFrom(
  catalogue: HighwayCatalogue,
  xrefs: HighwayXrefFile,
  overlay: HighwayOverlayFile
): AdminHighwayPayload {
  const users = new Map<string, string[]>();
  xrefs.questions.forEach((question) => {
    question.rules.forEach((id) => {
      const list = users.get(id) || [];
      list.push(question.question_id);
      users.set(id, list);
    });
  });

  const rules: AdminHighwayRule[] = Object.values(catalogue.rules)
    .sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }))
    .map((official) => {
      const saved = overlayForRule(overlay, official.id);
      const sourceUrl = saved.source_url || official.source_url;
      const publishBlock = publishBlockReason(official, catalogue.licence, sourceUrl);
      return {
        id: official.id,
        title: official.title,
        text_en: official.text_en,
        translation_ar: saved.translation_ar,
        source_url: sourceUrl,
        official_source_url: official.source_url,
        status: saved.status,
        question_ids: users.get(official.id) || [],
        publishable: publishBlock === '',
        publish_block: publishBlock,
        licence_exception: official.licence_exception,
      };
    });

  const questionsWithRules = xrefs.questions.filter((question) => question.rules.length > 0);
  return {
    licence: catalogue.licence,
    rules,
    questions: xrefs.questions,
    counts: {
      questions_with_rules: questionsWithRules.length,
      page_only_questions: xrefs.questions.filter(
        (question) => question.rules.length === 0 && question.pages.length > 0
      ).length,
      unresolved_questions: xrefs.questions.filter(
        (question) => question.unresolved.length > 0 || question.missing_on_govuk.length > 0
      ).length,
      published_rules: rules.filter((rule) => rule.status === 'published').length,
      rules_with_text: rules.filter((rule) => rule.text_en.trim()).length,
    },
  };
}

export function adminHighwayPayload(): AdminHighwayPayload {
  return adminHighwayPayloadFrom(readHighwayCatalogue(), readHighwayXrefs(), readHighwayOverlay());
}

export function resolveHighwayRuleWrite(input: {
  official: OfficialHighwayRule | undefined;
  licence: HighwayLicence | null | undefined;
  currentStatus: HighwayRuleStatus;
  currentTranslation: string;
  currentSourceUrl: string;
  currentPublishedAt?: string | null;
  translation_ar?: string;
  source_url?: string;
  status?: HighwayRuleStatus;
  now?: string;
}): {
  status: HighwayRuleStatus;
  translation_ar: string;
  source_url: string;
  published_at: string | null;
} {
  if (!input.official) throw new Error('Unknown Highway Code reference.');
  if (input.translation_ar !== undefined && input.translation_ar.length > 20000) {
    throw new Error('Arabic translation is too long.');
  }
  if (input.status && input.status !== 'draft' && input.status !== 'published') {
    throw new Error('Unknown publish status.');
  }
  const sourceUrl = (input.source_url !== undefined ? input.source_url : input.currentSourceUrl).trim();
  if (input.source_url !== undefined && input.source_url.trim() && !isGovUkHighwayRuleUrl(sourceUrl)) {
    throw new Error('The link must be an official GOV.UK Highway Code rule.');
  }
  const nextStatus = input.status || input.currentStatus;
  if (nextStatus === 'published') {
    const block = publishBlockReason(input.official, input.licence, sourceUrl);
    if (block) throw new Error(block);
  }
  return {
    status: nextStatus,
    translation_ar:
      input.translation_ar === undefined ? input.currentTranslation : input.translation_ar.trim(),
    source_url: sourceUrl,
    published_at:
      nextStatus === 'published' ? input.currentPublishedAt || input.now || new Date().toISOString() : null,
  };
}

export function updateAdminHighwayRule(input: {
  id: string;
  translation_ar?: string;
  source_url?: string;
  status?: HighwayRuleStatus;
}): AdminHighwayRule {
  const id = input.id.trim();
  const catalogue = readHighwayCatalogue();
  const official = catalogue.rules[id];
  const current = overlayForRule(readHighwayOverlay(), id);
  const next = resolveHighwayRuleWrite({
    official,
    licence: catalogue.licence,
    currentStatus: current.status,
    currentTranslation: current.translation_ar,
    currentSourceUrl: current.source_url || official?.source_url || '',
    translation_ar: input.translation_ar,
    source_url: input.source_url,
    status: input.status,
  });
  saveHighwayOverlayRule(id, {
    status: next.status,
    translation_ar: next.translation_ar,
    source_url: input.source_url === undefined ? undefined : next.source_url,
  });
  const updated = adminHighwayPayload().rules.find((rule) => rule.id === id);
  if (!updated) throw new Error('Highway Code reference could not be saved.');
  return updated;
}
