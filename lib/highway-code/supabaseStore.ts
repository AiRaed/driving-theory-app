import { readHighwayCatalogue, readHighwayXrefs } from './catalogue';
import { HighwayCodeNotMigratedError, isMissingHighwayCodeTable } from './errors';
import { adminHighwayPayloadFrom, learnerHighwayRules, resolveHighwayRuleWrite } from './learner';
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

export interface HighwayDbError {
  message?: string;
  code?: string;
  details?: string;
}

export type HighwayQuery = PromiseLike<{ data: unknown; error: HighwayDbError | null }> & {
  select: (columns?: string) => HighwayQuery;
  eq: (column: string, value: unknown) => HighwayQuery;
  in: (column: string, values: unknown[]) => HighwayQuery;
  order: (column: string, options?: { ascending?: boolean }) => HighwayQuery;
  maybeSingle: () => Promise<{ data: unknown; error: HighwayDbError | null }>;
};

export type HighwayDb = {
  from: (table: string) => {
    select: (columns?: string) => HighwayQuery;
    update: (values: Record<string, unknown>) => HighwayQuery;
    upsert: (
      values: unknown,
      options?: { onConflict?: string; ignoreDuplicates?: boolean }
    ) => HighwayQuery;
  };
};

interface RuleRow {
  id: string;
  title: string;
  text_en: string;
  translation_ar: string;
  source_url: string;
  official_source_url: string;
  source_anchor: string;
  section_url: string;
  licence_exception: boolean;
  status: HighwayRuleStatus;
  published_at: string | null;
  updated_at: string;
}

interface LinkRow {
  rule_id: string;
  question_id: string;
}

interface RefRow {
  question_id: string;
  raw: string;
  pages: string[] | null;
  unresolved: string[] | null;
  missing_on_govuk: string[] | null;
}

export interface HighwayCodeRepository {
  adminPayload: () => Promise<AdminHighwayPayload>;
  updateRule: (
    input: {
      id: string;
      translation_ar?: string;
      source_url?: string;
      status?: HighwayRuleStatus;
    },
    userId?: string
  ) => Promise<AdminHighwayRule>;
  publishedForQuestion: (questionId: string) => Promise<LearnerHighwayRule[]>;
}

function catalogueLicence(): HighwayLicence | null {
  try {
    return readHighwayCatalogue().licence;
  } catch {
    return null;
  }
}

function fail(error: HighwayDbError, learnerEmptyOnMissing: boolean): never | null {
  if (isMissingHighwayCodeTable(error)) {
    if (learnerEmptyOnMissing) return null;
    throw new HighwayCodeNotMigratedError();
  }
  throw new Error(error.message || 'Highway Code could not be read.');
}

async function rowsOf<T>(query: HighwayQuery, learnerEmptyOnMissing: boolean): Promise<T[] | null> {
  const result = await query;
  if (result.error) return fail(result.error, learnerEmptyOnMissing) as null;
  return (result.data as T[]) || [];
}

function officialFromRow(row: RuleRow): OfficialHighwayRule {
  return {
    id: row.id,
    title: row.title,
    text_en: row.text_en,
    source_url: row.official_source_url,
    source_anchor: row.source_anchor,
    section_url: row.section_url,
    licence_exception: row.licence_exception,
  };
}

function catalogueFromRows(rules: RuleRow[], licence: HighwayLicence): HighwayCatalogue {
  const mapped: Record<string, OfficialHighwayRule> = {};
  rules.forEach((row) => {
    mapped[row.id] = officialFromRow(row);
  });
  return { fetched_at: licence.checked_at || '', licence, rules: mapped };
}

function overlayFromRows(rules: RuleRow[]): HighwayOverlayFile {
  const mapped: HighwayOverlayFile['rules'] = {};
  rules.forEach((row) => {
    mapped[row.id] = {
      status: row.status === 'published' ? 'published' : 'draft',
      translation_ar: row.translation_ar || '',
      source_url: row.source_url,
      updated_at: row.updated_at || '',
    };
  });
  return { rules: mapped };
}

function questionsFromRows(links: LinkRow[], refs: RefRow[]): HighwayQuestionXref[] {
  const byQuestion = new Map<string, HighwayQuestionXref>();
  refs.forEach((ref) => {
    byQuestion.set(ref.question_id, {
      question_id: ref.question_id,
      raw: ref.raw || '',
      rules: [],
      pages: ref.pages || [],
      unresolved: ref.unresolved || [],
      missing_on_govuk: ref.missing_on_govuk || [],
    });
  });
  links.forEach((link) => {
    const current = byQuestion.get(link.question_id);
    if (!current) {
      byQuestion.set(link.question_id, {
        question_id: link.question_id,
        raw: link.rule_id,
        rules: [link.rule_id],
        pages: [],
        unresolved: [],
        missing_on_govuk: [],
      });
      return;
    }
    if (!current.rules.includes(link.rule_id)) current.rules.push(link.rule_id);
  });
  return Array.from(byQuestion.values());
}

function withWorkbookNotes(questions: HighwayQuestionXref[]): HighwayQuestionXref[] {
  let file: HighwayXrefFile;
  try {
    file = readHighwayXrefs();
  } catch {
    return questions;
  }
  const seen = new Set(questions.map((question) => question.question_id));
  return questions.concat(file.questions.filter((question) => !seen.has(question.question_id)));
}

export function createSupabaseHighwayCodeRepository(
  db: HighwayDb,
  options: { learnerEmptyOnMissing: boolean }
): HighwayCodeRepository {
  const missingOk = options.learnerEmptyOnMissing;

  async function loadLicence(): Promise<HighwayLicence | null> {
    const result = await db.from('highway_code_meta').select('licence').eq('id', 'default').maybeSingle();
    if (result.error) {
      if (!isMissingHighwayCodeTable(result.error) && missingOk) return catalogueLicence();
      fail(result.error, missingOk);
      return null;
    }
    const stored = (result.data as { licence?: HighwayLicence } | null)?.licence;
    if (stored) return stored;
    return catalogueLicence();
  }

  async function loadBundle(): Promise<{
    catalogue: HighwayCatalogue;
    xrefs: HighwayXrefFile;
    overlay: HighwayOverlayFile;
  } | null> {
    const rules = await rowsOf<RuleRow>(db.from('highway_code_rules').select('*'), missingOk);
    if (!rules) return null;
    const links = await rowsOf<LinkRow>(
      db.from('highway_code_question_links').select('rule_id,question_id'),
      missingOk
    );
    if (!links) return null;
    const refs = await rowsOf<RefRow>(db.from('highway_code_question_refs').select('*'), missingOk);
    if (!refs) return null;
    const licence = await loadLicence();
    if (!licence) {
      if (missingOk) return null;
      throw new Error('Highway Code licence record is missing.');
    }
    const questions = withWorkbookNotes(questionsFromRows(links, refs));
    return {
      catalogue: catalogueFromRows(rules, licence),
      overlay: overlayFromRows(rules),
      xrefs: {
        source: { workbook: 'supabase', column: 'Cat B Book XRefs', column_letter: 'W' },
        questions,
      },
    };
  }

  return {
    async adminPayload() {
      const bundle = await loadBundle();
      if (!bundle) throw new HighwayCodeNotMigratedError();
      return adminHighwayPayloadFrom(bundle.catalogue, bundle.xrefs, bundle.overlay);
    },

    async updateRule(input, userId) {
      const id = input.id.trim();
      const currentResult = await db.from('highway_code_rules').select('*').eq('id', id).maybeSingle();
      if (currentResult.error) {
        fail(currentResult.error, false);
        throw new HighwayCodeNotMigratedError();
      }
      const current = currentResult.data as RuleRow | null;
      if (!current) throw new Error('Unknown Highway Code reference.');
      const licence = await loadLicence();
      const next = resolveHighwayRuleWrite({
        official: officialFromRow(current),
        licence,
        currentStatus: current.status === 'published' ? 'published' : 'draft',
        currentTranslation: current.translation_ar || '',
        currentSourceUrl: current.source_url || current.official_source_url,
        currentPublishedAt: current.published_at,
        translation_ar: input.translation_ar,
        source_url: input.source_url,
        status: input.status,
      });
      const patch: Record<string, unknown> = {
        status: next.status,
        translation_ar: next.translation_ar,
        source_url: next.source_url,
        published_at: next.published_at,
      };
      if (userId) patch.updated_by = userId;
      const saved = await db.from('highway_code_rules').update(patch).eq('id', id);
      if (saved.error) {
        fail(saved.error, false);
        throw new Error(saved.error.message || 'Highway Code reference could not be saved.');
      }
      const payload = await this.adminPayload();
      const rule = payload.rules.find((item) => item.id === id);
      if (!rule) throw new Error('Highway Code reference could not be saved.');
      return rule;
    },

    async publishedForQuestion(questionId) {
      const id = questionId.trim();
      if (!id) return [];
      const links = await rowsOf<LinkRow>(
        db.from('highway_code_question_links').select('rule_id,question_id').eq('question_id', id),
        missingOk
      );
      if (!links || links.length === 0) return [];
      const ruleIds = Array.from(new Set(links.map((link) => link.rule_id)));
      const rules = await rowsOf<RuleRow>(
        db.from('highway_code_rules').select('*').in('id', ruleIds),
        missingOk
      );
      if (!rules) return [];
      const licence = await loadLicence();
      if (!licence) return [];
      return learnerHighwayRules(
        id,
        catalogueFromRows(rules, licence),
        {
          source: { workbook: 'supabase', column: 'Cat B Book XRefs', column_letter: 'W' },
          questions: [
            {
              question_id: id,
              raw: '',
              rules: ruleIds,
              pages: [],
              unresolved: [],
              missing_on_govuk: [],
            },
          ],
        },
        overlayFromRows(rules)
      );
    },
  };
}
