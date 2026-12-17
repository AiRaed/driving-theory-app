/**
 * Highway Code references, GOV.UK text, and the Practice button.
 * Does not publish the catalogue and does not change Hint or Keyword cards.
 */

import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { HighwayCodeNotMigratedError } from './errors';
import { parseCatBBookXrefs } from './parseXrefs';
import { sectionUrlForRule } from './sections';
import { isGovUkHighwayRuleUrl, licenceAllowsPublication, publishBlockReason } from './publish';
import { learnerHighwayRules, publishedHighwayRulesForQuestion, updateAdminHighwayRule } from './learner';
import { buildHighwayCodeSeed, mergeHighwaySeedRule } from './seedPlan';
import { createSupabaseHighwayCodeRepository, type HighwayDb } from './supabaseStore';
import { readHighwayOverlay } from './store';
import { highwayRuleDisplay, highwayRuleHeading } from './dialog';
import { isHighwayCodeEnabled } from './featureFlag';
import { HIGHWAY_CODE_ATTRIBUTION, type HighwayCatalogue, type HighwayXrefFile } from './types';

const root = process.cwd();

function test(name: string, fn: () => void) {
  try {
    fn();
    console.log(`ok ${name}`);
  } catch (error) {
    console.error(`fail ${name}`);
    throw error;
  }
}

test('column W keeps Highway Code rules apart from pages and other books', () => {
  assert.deepEqual(parseCatBBookXrefs('DES s4, 9, HC r159, 161').rules, ['159', '161']);
  assert.deepEqual(parseCatBBookXrefs('DES s4, 9, HC r159, 161').pages, []);
  assert.deepEqual(parseCatBBookXrefs('HC r113–115').rules, ['113', '114', '115']);
  assert.deepEqual(parseCatBBookXrefs('HC r113-115').rules, ['113', '114', '115']);
  const page = parseCatBBookXrefs('DES s1, HC p148');
  assert.deepEqual(page.rules, []);
  assert.deepEqual(page.pages, ['148']);
  assert.deepEqual(parseCatBBookXrefs('HC rH2, r170, 206').rules, ['H2', '170', '206']);
  const mixed = parseCatBBookXrefs('HC r134, p133');
  assert.deepEqual(mixed.rules, ['134']);
  assert.deepEqual(mixed.pages, ['133']);
  assert.deepEqual(parseCatBBookXrefs('KYTS p10, HC r105').rules, ['105']);
  const wide = parseCatBBookXrefs('HC r1-400');
  assert.deepEqual(wide.rules, []);
  assert.equal(wide.unresolved.length, 1);
  assert.deepEqual(parseCatBBookXrefs('HC rABC').rules, []);
});

test('rule links stay on the known GOV.UK Highway Code sections', () => {
  assert.equal(
    sectionUrlForRule('159'),
    'https://www.gov.uk/guidance/the-highway-code/using-the-road-159-to-203'
  );
  assert.equal(sectionUrlForRule('H2'), 'https://www.gov.uk/guidance/the-highway-code/introduction');
  assert.equal(sectionUrlForRule('999'), null);
  assert.equal(isGovUkHighwayRuleUrl('https://www.gov.uk/guidance/the-highway-code/using-the-road-159-to-203#rule159'), true);
  assert.equal(isGovUkHighwayRuleUrl('https://example.com/guidance/the-highway-code/using-the-road-159-to-203#rule159'), false);
  assert.equal(isGovUkHighwayRuleUrl('https://www.gov.uk/guidance/the-highway-code/introduction'), false);
});

test('unpublished rules stay hidden and Arabic stays separate from English', () => {
  const directory = mkdtempSync(path.join(os.tmpdir(), 'highway-code-'));
  const catalogue: HighwayCatalogue = {
    fetched_at: '2026-12-02T00:00:00.000Z',
    licence: {
      name: 'Open Government Licence v3.0',
      url: 'https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/',
      source_page: 'https://www.gov.uk/guidance/the-highway-code',
      statement: 'All content is available under the Open Government Licence v3.0, except where otherwise stated',
      attribution: HIGHWAY_CODE_ATTRIBUTION,
      checked_at: '2026-12-02T00:00:00.000Z',
      translation_allowed: true,
      exceptions_found: false,
      exception_notes: [],
      notes: '',
    },
    rules: {
      '159': {
        id: '159',
        title: 'Rule 159',
        text_en: 'Before moving off you should',
        source_url: 'https://www.gov.uk/guidance/the-highway-code/using-the-road-159-to-203#rule159',
        source_anchor: 'rule159',
        section_url: 'https://www.gov.uk/guidance/the-highway-code/using-the-road-159-to-203',
        licence_exception: false,
      },
    },
  };
  const xrefs: HighwayXrefFile = {
    source: { workbook: 'fixture', column: 'Cat B Book XRefs', column_letter: 'W' },
    questions: [
      {
        question_id: 'AB1',
        raw: 'HC r159',
        rules: ['159'],
        pages: [],
        unresolved: [],
        missing_on_govuk: [],
      },
      {
        question_id: 'BB1',
        raw: 'HC p148',
        rules: [],
        pages: ['148'],
        unresolved: [],
        missing_on_govuk: [],
      },
    ],
  };
  const cataloguePath = path.join(directory, 'official.json');
  const xrefPath = path.join(directory, 'xrefs.json');
  const storePath = path.join(directory, 'store.json');
  writeFileSync(cataloguePath, JSON.stringify(catalogue));
  writeFileSync(xrefPath, JSON.stringify(xrefs));
  const previous = {
    catalogue: process.env.HIGHWAY_CODE_CATALOGUE,
    xrefs: process.env.HIGHWAY_CODE_XREFS,
    store: process.env.HIGHWAY_CODE_STORE,
  };
  process.env.HIGHWAY_CODE_CATALOGUE = cataloguePath;
  process.env.HIGHWAY_CODE_XREFS = xrefPath;
  process.env.HIGHWAY_CODE_STORE = storePath;
  try {
    assert.equal(licenceAllowsPublication(catalogue.licence), true);
    assert.deepEqual(publishedHighwayRulesForQuestion('AB1'), []);
    assert.deepEqual(publishedHighwayRulesForQuestion('BB1'), []);
    const published = updateAdminHighwayRule({
      id: '159',
      translation_ar: 'قبل التحرك',
      status: 'published',
    });
    assert.equal(published.status, 'published');
    assert.equal(published.text_en, 'Before moving off you should');
    const visible = publishedHighwayRulesForQuestion('AB1');
    assert.equal(visible.length, 1);
    assert.equal(visible[0].text_en, 'Before moving off you should');
    assert.equal(visible[0].translation_ar, 'قبل التحرك');
    assert.notEqual(visible[0].text_en, visible[0].translation_ar);
    assert.equal(visible[0].source_url.includes('https://www.gov.uk/guidance/the-highway-code/'), true);
    updateAdminHighwayRule({ id: '159', status: 'draft' });
    assert.deepEqual(publishedHighwayRulesForQuestion('AB1'), []);
    assert.throws(() => updateAdminHighwayRule({ id: '159', source_url: 'https://example.com/rule', status: 'published' }));
    const reread = JSON.parse(readFileSync(cataloguePath, 'utf8')) as HighwayCatalogue;
    assert.equal(reread.rules['159'].text_en, 'Before moving off you should');
  } finally {
    if (previous.catalogue === undefined) delete process.env.HIGHWAY_CODE_CATALOGUE;
    else process.env.HIGHWAY_CODE_CATALOGUE = previous.catalogue;
    if (previous.xrefs === undefined) delete process.env.HIGHWAY_CODE_XREFS;
    else process.env.HIGHWAY_CODE_XREFS = previous.xrefs;
    if (previous.store === undefined) delete process.env.HIGHWAY_CODE_STORE;
    else process.env.HIGHWAY_CODE_STORE = previous.store;
  }
});

test('publishing is blocked when the licence check has not passed', () => {
  const rule = {
    id: '159',
    title: 'Rule 159',
    text_en: 'Before moving off you should',
    source_url: 'https://www.gov.uk/guidance/the-highway-code/using-the-road-159-to-203#rule159',
    source_anchor: 'rule159',
    section_url: 'https://www.gov.uk/guidance/the-highway-code/using-the-road-159-to-203',
    licence_exception: false,
  };
  assert.equal(licenceAllowsPublication(null), false);
  assert.ok(publishBlockReason(rule, null, rule.source_url));
});

test('the fetched GOV.UK catalogue only contains cited rules', () => {
  const catalogue = JSON.parse(
    readFileSync(path.join(root, 'data/highway-code/official.json'), 'utf8')
  ) as HighwayCatalogue;
  const xrefs = JSON.parse(
    readFileSync(path.join(root, 'data/highway-code/question-xrefs.json'), 'utf8')
  ) as HighwayXrefFile;
  assert.equal(catalogue.licence.attribution, HIGHWAY_CODE_ATTRIBUTION);
  assert.equal(catalogue.licence.translation_allowed, true);
  assert.equal(catalogue.licence.exceptions_found, false);
  assert.ok(catalogue.rules['159'].text_en.includes('Before moving off you should'));
  assert.equal(catalogue.rules['159'].text_en.includes('Cookies on GOV.UK'), false);
  const cited = new Set(xrefs.questions.flatMap((question) => question.rules));
  Object.values(catalogue.rules).forEach((rule) => {
    assert.equal(cited.has(rule.id), true);
    assert.equal(isGovUkHighwayRuleUrl(rule.source_url), true);
    assert.equal(rule.text_en.includes('Cookies on GOV.UK'), false);
    assert.equal(sectionUrlForRule(rule.id), rule.section_url);
  });
  const hierarchy = xrefs.questions.find((question) => question.question_id === 'AB2952');
  assert.ok(hierarchy);
  assert.deepEqual(parseCatBBookXrefs(hierarchy.raw).rules, ['H2', '170', '206']);
  assert.equal(Boolean(catalogue.rules.H2?.text_en), true);
  const pageOnly = xrefs.questions.find((question) => question.rules.length === 0 && question.pages.length > 0);
  assert.ok(pageOnly);
  assert.deepEqual(
    learnerHighwayRules(pageOnly.question_id, catalogue, xrefs, { rules: {} }),
    []
  );
  const citedQuestion = xrefs.questions.find((question) => question.rules.includes('159'));
  assert.ok(citedQuestion);
  assert.deepEqual(learnerHighwayRules(citedQuestion.question_id, catalogue, xrefs, { rules: {} }), []);
});

test('learner Highway Code stays off unless the server flag is explicitly on', () => {
  assert.equal(isHighwayCodeEnabled({}), false);
  assert.equal(isHighwayCodeEnabled({ HIGHWAY_CODE_ENABLED: '' }), false);
  assert.equal(isHighwayCodeEnabled({ HIGHWAY_CODE_ENABLED: 'false' }), false);
  assert.equal(isHighwayCodeEnabled({ HIGHWAY_CODE_ENABLED: 'true' }), true);
  assert.equal(isHighwayCodeEnabled({ HIGHWAY_CODE_ENABLED: '1' }), true);
  assert.equal(isHighwayCodeEnabled({ HIGHWAY_CODE_ENABLED: 'on' }), true);
  const practiceRoute = readFileSync(path.join(root, 'app/api/highway-code/for-question/route.ts'), 'utf8');
  const adminRoute = readFileSync(path.join(root, 'app/api/admin/highway-code/route.ts'), 'utf8');
  const yaml = readFileSync(path.join(root, 'render.yaml'), 'utf8');
  const hook = readFileSync(path.join(root, 'lib/highway-code/useHighwayRules.ts'), 'utf8');
  assert.ok(practiceRoute.indexOf('isHighwayCodeEnabled') < practiceRoute.indexOf('publishedForQuestion'));
  assert.ok(practiceRoute.includes('{ enabled: false, rules: [] }'));
  assert.equal(adminRoute.includes('isHighwayCodeEnabled'), false);
  assert.match(yaml, /HIGHWAY_CODE_ENABLED\s+value: "true"/);
  assert.ok(hook.includes('body.enabled !== false'));
});

test('Practice gains a Highway Code button without changing Hint, Keyword, or Mock Test', () => {
  const practice = readFileSync(path.join(root, 'app/practice/page.tsx'), 'utf8');
  const mock = readFileSync(path.join(root, 'app/mock-test/page.tsx'), 'utf8');
  const control = readFileSync(path.join(root, 'components/PracticeHighwayCodeControl.tsx'), 'utf8');
  const dialog = readFileSync(path.join(root, 'components/PracticeHighwayCodeDialog.tsx'), 'utf8');
  const hint = readFileSync(path.join(root, 'components/PracticeLearningAids.tsx'), 'utf8');
  const keyword = readFileSync(path.join(root, 'components/PracticeKeywordControl.tsx'), 'utf8');
  const css = readFileSync(path.join(root, 'app/globals.css'), 'utf8');
  assert.ok(practice.includes('<PracticeExplanationHint'));
  assert.ok(practice.includes('<PracticeKeywordControl'));
  assert.ok(practice.includes('<PracticeHighwayCodeControl'));
  assert.equal(mock.includes('PracticeHighwayCodeControl'), false);
  assert.equal(mock.includes('PracticeKeywordControl'), false);
  assert.equal(mock.includes('PracticeExplanationHint'), false);
  assert.equal((control.match(/setOpen\(true\)/g) || []).length, 1);
  assert.ok(control.includes('useState(false)'));
  assert.equal(control.includes('useEffect'), false);
  assert.ok(dialog.includes('if (!open || rules.length === 0) return null'));
  assert.ok(dialog.includes('HIGHWAY_CODE_ATTRIBUTION') || dialog.includes('copy.attribution'));
  assert.ok(dialog.includes('target="_blank"'));
  assert.equal(hint.includes('lt-highway-trigger'), false);
  assert.equal(keyword.includes('lt-highway-trigger'), false);
  assert.ok(css.includes('.lt-hint-trigger'));
  assert.ok(css.includes('#D71920'));
  assert.ok(css.includes('#168CBA'));
  assert.ok(css.includes('.lt-highway-trigger'));
  assert.ok(css.includes('#102d4e'));
});

test('Highway Code card shows English then the selected translation and keeps its navy header', () => {
  const dialog = readFileSync(path.join(root, 'components/PracticeHighwayCodeDialog.tsx'), 'utf8');
  const hint = readFileSync(path.join(root, 'components/PracticeLearningAids.tsx'), 'utf8');
  const keyword = readFileSync(path.join(root, 'components/PracticeKeywordDialog.tsx'), 'utf8');
  const css = readFileSync(path.join(root, 'app/globals.css'), 'utf8');
  assert.ok(dialog.includes('highwayRuleDisplay'));
  assert.ok(dialog.includes('lt-highway-dialog-header'));
  assert.equal(dialog.includes('lt-hint-dialog-header'), false);
  assert.ok(dialog.includes('copy.attribution'));
  assert.ok(dialog.includes('copy.sourceLabel'));
  assert.ok(dialog.includes('data-highway-body-lang'));
  assert.ok(css.includes('.lt-highway-dialog-header'));
  assert.ok(css.includes('background: #102d4e'));
  assert.ok(css.includes('.lt-hint-dialog-header'));
  assert.ok(css.includes('#fdecee'));
  assert.equal(hint.includes('lt-highway-dialog'), false);
  assert.equal(keyword.includes('lt-highway-dialog'), false);

  const english = highwayRuleDisplay('off', { text_en: 'Stop.', translation_ar: 'قف.' });
  assert.equal(english.body, 'Stop.');
  assert.equal(english.dir, 'ltr');
  assert.equal(english.lang, 'en');
  assert.equal(english.fallback, false);

  const arabic = highwayRuleDisplay('ar', { text_en: 'Stop.', translation_ar: 'قف.' });
  assert.equal(arabic.body, 'قف.');
  assert.equal(arabic.dir, 'rtl');
  assert.equal(arabic.lang, 'ar');
  assert.equal(arabic.fallback, false);

  const missing = highwayRuleDisplay('ar', { text_en: 'Stop.', translation_ar: '  ' });
  assert.equal(missing.body, 'Stop.');
  assert.equal(missing.dir, 'ltr');
  assert.equal(missing.lang, 'en');
  assert.equal(missing.fallback, true);

  assert.equal(highwayRuleHeading('en', { id: '159', title: 'Rule 159' }).text, 'Rule 159');
  assert.equal(highwayRuleHeading('ar', { id: '159', title: 'Rule 159' }).text, 'القاعدة 159');
  assert.equal(highwayRuleHeading('ar', { id: '159', title: 'Rule 159' }).dir, 'rtl');
  assert.ok(dialog.includes('rule.text_en'));
  assert.ok(dialog.indexOf('rule.text_en') < dialog.indexOf('{body.body}'));
  assert.equal(dialog.includes('rule.translation_ar'), false);
  assert.ok(dialog.includes('practice-highway-attribution'));
  assert.ok(dialog.includes('copy.sourceLabel'));
  assert.equal(dialog.includes('copy.translationNote'), false);
});

test('the Highway Code migration stores drafts, Arabic, and question links', () => {
  const sql = readFileSync(path.join(root, 'supabase/migrations/0014_highway_code.sql'), 'utf8');
  assert.ok(sql.includes('CREATE TABLE IF NOT EXISTS public.highway_code_rules'));
  assert.ok(sql.includes('CREATE TABLE IF NOT EXISTS public.highway_code_question_links'));
  assert.ok(sql.includes('CREATE TABLE IF NOT EXISTS public.highway_code_question_refs'));
  assert.ok(sql.includes('translation_ar text NOT NULL DEFAULT'));
  assert.ok(sql.includes("status text NOT NULL DEFAULT 'draft'"));
  assert.ok(sql.includes("USING (status = 'published')"));
  assert.ok(sql.includes('REFERENCES public.questions (id)'));
  assert.equal(/alter table\s+public\.keywords/i.test(sql), false);
  assert.equal(sql.includes('explanation_cards'), false);
  assert.equal(sql.includes('keyword_cards'), false);
  const adminRoute = readFileSync(path.join(root, 'app/api/admin/highway-code/route.ts'), 'utf8');
  const practiceRoute = readFileSync(path.join(root, 'app/api/highway-code/for-question/route.ts'), 'utf8');
  const manager = readFileSync(path.join(root, 'components/admin/HighwayCodeManager.tsx'), 'utf8');
  assert.ok(adminRoute.includes('getHighwayCodeRepository'));
  assert.ok(practiceRoute.includes('publishedForQuestion'));
  assert.ok(practiceRoute.includes('isHighwayCodeEnabled'));
  assert.equal(adminRoute.includes('isHighwayCodeEnabled'), false);
  assert.equal(adminRoute.includes('keyword-cards'), false);
  assert.equal(practiceRoute.includes('learning-cards'), false);
  assert.ok(manager.includes('Publish'));
  assert.ok(manager.includes('Unpublish'));
  assert.ok(manager.includes('dir="rtl"'));
});

test('the seed keeps every current rule as a draft and preserves later edits', () => {
  const catalogue = JSON.parse(
    readFileSync(path.join(root, 'data/highway-code/official.json'), 'utf8')
  ) as HighwayCatalogue;
  const xrefs = JSON.parse(
    readFileSync(path.join(root, 'data/highway-code/question-xrefs.json'), 'utf8')
  ) as HighwayXrefFile;
  const overlayPath = path.join(root, 'local-data/highway-code/store.json');
  const overlay = existsSync(overlayPath) ? readHighwayOverlay() : { rules: {} };
  const seed = buildHighwayCodeSeed({ catalogue, xrefs, overlay });
  assert.equal(seed.rules.length, 159);
  assert.equal(seed.rules.filter((rule) => rule.status === 'draft' && rule.published_at === null).length, 159);
  assert.equal(seed.links.length, 485);
  assert.equal(seed.refs.length, xrefs.questions.length);
  if (existsSync(overlayPath)) {
    assert.equal(seed.rules.filter((rule) => rule.translation_ar.trim()).length, 159);
  }
  const official = catalogue.rules['159'];
  const forced = buildHighwayCodeSeed({
    catalogue: { ...catalogue, rules: { '159': official } },
    xrefs: {
      ...xrefs,
      questions: [
        {
          question_id: 'AB1',
          raw: '159',
          rules: ['159'],
          pages: ['12'],
          unresolved: [],
          missing_on_govuk: [],
        },
      ],
    },
    overlay: {
      rules: {
        '159': { status: 'published', translation_ar: 'نص القاعدة', source_url: official.source_url, updated_at: '' },
      },
    },
  });
  assert.equal(forced.rules[0].status, 'draft');
  assert.equal(forced.rules[0].published_at, null);
  assert.equal(forced.rules[0].translation_ar, 'نص القاعدة');
  const kept = mergeHighwaySeedRule(
    {
      translation_ar: 'ترجمة محفوظة',
      source_url: 'https://www.gov.uk/guidance/the-highway-code/using-the-road-159-to-203#rule159',
      official_source_url: 'https://www.gov.uk/guidance/the-highway-code/other#rule159',
      status: 'published',
      published_at: '2026-01-01T00:00:00.000Z',
    },
    forced.rules[0]
  );
  assert.equal(kept.status, 'published');
  assert.equal(kept.published_at, '2026-01-01T00:00:00.000Z');
  assert.equal(kept.translation_ar, 'ترجمة محفوظة');
  assert.equal(kept.source_url, 'https://www.gov.uk/guidance/the-highway-code/using-the-road-159-to-203#rule159');
  const filled = mergeHighwaySeedRule(
    {
      translation_ar: '   ',
      source_url: official.source_url,
      official_source_url: official.source_url,
      status: 'draft',
      published_at: null,
    },
    forced.rules[0]
  );
  assert.equal(filled.status, 'draft');
  assert.equal(filled.translation_ar, 'نص القاعدة');
});

function memoryHighwayDb(
  tables: Record<string, Record<string, unknown>[]>,
  missing: string[] = [],
  errors: Record<string, { code: string; message: string }> = {}
): HighwayDb {
  return {
    from(table: string) {
      const missingError = { code: 'PGRST205', message: `Could not find the table public.${table}` };
      const filters: Array<(row: Record<string, unknown>) => boolean> = [];
      let patch: Record<string, unknown> | null = null;
      const matched = () => (tables[table] || []).filter((row) => filters.every((check) => check(row)));
      const api = {
        select() {
          return api;
        },
        eq(column: string, value: unknown) {
          filters.push((row) => row[column] === value);
          return api;
        },
        in(column: string, values: unknown[]) {
          filters.push((row) => values.includes(row[column]));
          return api;
        },
        order() {
          return api;
        },
        update(values: Record<string, unknown>) {
          patch = values;
          return api;
        },
        upsert() {
          return api;
        },
        maybeSingle() {
          if (missing.includes(table)) return Promise.resolve({ data: null, error: missingError });
          if (errors[table]) return Promise.resolve({ data: null, error: errors[table] });
          return Promise.resolve({ data: matched()[0] || null, error: null });
        },
        then(resolve: (value: { data: unknown; error: null | typeof missingError | { code: string; message: string } }) => unknown, reject?: (reason: unknown) => unknown) {
          if (missing.includes(table)) {
            return Promise.resolve({ data: null, error: missingError }).then(resolve, reject);
          }
          if (errors[table]) {
            return Promise.resolve({ data: null, error: errors[table] }).then(resolve, reject);
          }
          if (patch) {
            matched().forEach((row) => Object.assign(row, patch));
          }
          return Promise.resolve({ data: matched(), error: null }).then(resolve, reject);
        },
      };
      return api as unknown as ReturnType<HighwayDb['from']>;
    },
  };
}

async function testAsync(name: string, fn: () => Promise<void>) {
  try {
    await fn();
    console.log(`ok ${name}`);
  } catch (error) {
    console.error(`fail ${name}`);
    throw error;
  }
}

void (async () => {
  try {
    await testAsync('Supabase reads hide drafts and still publish and unpublish', async () => {
      const catalogue = JSON.parse(
        readFileSync(path.join(root, 'data/highway-code/official.json'), 'utf8')
      ) as HighwayCatalogue;
      const official = catalogue.rules['159'];
      const rule = {
        id: official.id,
        title: official.title,
        text_en: official.text_en,
        translation_ar: 'قبل التحرك',
        source_url: official.source_url,
        official_source_url: official.source_url,
        source_anchor: official.source_anchor,
        section_url: official.section_url,
        licence_exception: false,
        status: 'draft',
        published_at: null,
        updated_at: '',
      };
      const db = memoryHighwayDb({
        highway_code_rules: [rule],
        highway_code_question_links: [{ rule_id: '159', question_id: 'AB1' }],
        highway_code_question_refs: [],
        highway_code_meta: [{ id: 'default', licence: catalogue.licence }],
      });
      const repository = createSupabaseHighwayCodeRepository(db, { learnerEmptyOnMissing: true });
      assert.deepEqual(await repository.publishedForQuestion('AB1'), []);
      const published = await repository.updateRule({ id: '159', status: 'published' });
      assert.equal(published.status, 'published');
      assert.equal(published.text_en, official.text_en);
      assert.equal(published.translation_ar, 'قبل التحرك');
      const visible = await repository.publishedForQuestion('AB1');
      assert.equal(visible.length, 1);
      assert.equal(visible[0].translation_ar, 'قبل التحرك');
      const unpublished = await repository.updateRule({ id: '159', status: 'draft' });
      assert.equal(unpublished.status, 'draft');
      assert.deepEqual(await repository.publishedForQuestion('AB1'), []);
      const withoutMeta = createSupabaseHighwayCodeRepository(
        memoryHighwayDb(
          {
            highway_code_rules: [{ ...rule, status: 'published', published_at: '2026-01-01T00:00:00.000Z' }],
            highway_code_question_links: [{ rule_id: '159', question_id: 'AB1' }],
          },
          [],
          { highway_code_meta: { code: '42501', message: 'permission denied for table highway_code_meta' } }
        ),
        { learnerEmptyOnMissing: true }
      );
      const stillVisible = await withoutMeta.publishedForQuestion('AB1');
      assert.equal(stillVisible.length, 1);
      assert.equal(stillVisible[0].text_en, official.text_en);
      const absent = createSupabaseHighwayCodeRepository(
        memoryHighwayDb({}, ['highway_code_question_links']),
        { learnerEmptyOnMissing: true }
      );
      assert.deepEqual(await absent.publishedForQuestion('AB1'), []);
      const admin = createSupabaseHighwayCodeRepository(memoryHighwayDb({}, ['highway_code_rules']), {
        learnerEmptyOnMissing: false,
      });
      await assert.rejects(() => admin.adminPayload(), (error: unknown) => error instanceof HighwayCodeNotMigratedError);
    });
    console.log('highway code tests passed');
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
})();
