/**
 * Urdu draft checks. Does not write Supabase.
 * Full bank checks run when the local draft files are present.
 */

import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { keywordDisplay } from '../arabic/display';
import { highwayRuleDisplay } from '../../highway-code/dialog';
import { isOfferedLearnerLanguage, SUPPORTED_LANGUAGES } from '../languages';
import {
  loadUrduHighwayDrafts,
  loadUrduKeywordDrafts,
  loadUrduQuestionDrafts,
  URDU_QUESTION_DRAFT_PATH,
} from './loadDrafts';
import { applyDevelopmentKeywordUrdu, developmentUrduExplanation, urduQuestionLocale } from './preview';
import { countBySeverity, validateHighwayDrafts, validateKeywordDrafts, validateQuestionDrafts } from './validate';

const root = process.cwd();
let failed = 0;

async function run(name: string, fn: () => void | Promise<void>) {
  try {
    await fn();
    console.log(`ok ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`FAIL ${name}`);
    console.error(error);
  }
}

async function main() {
  await run('Urdu is offered in the learner language list', () => {
    for (const code of ['ur', 'ro', 'pl', 'pt', 'bn', 'fa']) {
      const language = SUPPORTED_LANGUAGES.find((item) => item.code === code);
      assert.equal(language?.enabled, true, code);
    }
    const urdu = SUPPORTED_LANGUAGES.find((language) => language.code === 'ur');
    assert.equal(urdu?.nativeName, 'اردو');
    assert.equal(urdu?.dir, 'rtl');
    assert.equal(isOfferedLearnerLanguage('ur'), true);
  });

  await run('V2 Urdu questions never fall back to locales/ur.json', () => {
    const source = readFileSync(path.join(root, 'lib/translations.ts'), 'utf8');
    const start = source.indexOf('export async function loadUrduTranslations');
    const end = source.indexOf('export async function loadRomanianTranslations');
    const body = source.slice(start, end);
    assert.ok(start >= 0 && end > start);
    assert.equal(body.includes('loadLocaleJson'), false);
    assert.equal(body.includes('/locales/'), false);

    const legacy = 'ٹریفک کے نشانات کو نظر انداز کریں';
    const coaches = 'طویل فاصلے کی مسافر بسیں';
    const locale = urduQuestionLocale();
    let legacyOptions = 0;
    let coachOptions = 0;
    let coachesQuestion: { options: Array<{ ur: string }> } | null = null;
    for (const topic of Object.values(locale || {})) {
      if (topic.BB1633) coachesQuestion = topic.BB1633;
      for (const bucket of Object.values(topic)) {
        for (const option of bucket.options) {
          if (option.ur === legacy) legacyOptions += 1;
          if (option.ur === coaches) coachOptions += 1;
        }
      }
    }
    assert.equal(legacyOptions, 0);
    assert.ok(coachOptions > 0);
    assert.equal(coachesQuestion?.options[3]?.ur, coaches);

    require('tsconfig-paths').register({
      baseUrl: root,
      paths: { '@/*': ['./*'] },
    });
    const display = require('../../mock/display') as typeof import('../../mock/display');
    const stale = {
      sourceIndex: 4 as const,
      en: 'Coaches',
      ar: '',
      image: null,
      extra: { ur: legacy },
    };
    assert.equal(
      display.mockOptionTranslation(stale, { id: 'BB1633', topic: 'alertness' }, 'ur', {
        alertness: {
          BB1633: {
            promptUr: 'review prompt',
            explanationUr: 'review explanation',
            options: [{ ur: 'a' }, { ur: 'b' }, { ur: 'c' }, { ur: coaches }],
          },
        },
      }),
      coaches
    );
    assert.equal(
      display.mockOptionTranslation(stale, { id: 'BB1633', topic: 'alertness' }, 'ur', null),
      legacy
    );
    assert.equal(
      display.mockPromptTranslation(
        { id: 'BB1633', topic: 'alertness', promptEn: 'English', promptExtra: { ur: legacy } },
        'ur',
        { alertness: { BB1633: { promptUr: 'review prompt', options: [] } } }
      ),
      'review prompt'
    );
    assert.equal(display.mockLearnerExplanation('ur', { ur: legacy }, 'review explanation'), 'review explanation');
    assert.equal(display.mockLearnerExplanation('pl', { pl: 'Polish explanation' }, ''), 'Polish explanation');

    const previousNodeEnv = process.env.NODE_ENV;
    const previousPreview = process.env.URDU_DRAFT_PREVIEW;
    const previousRender = process.env.RENDER;
    process.env.NODE_ENV = 'development';
    delete process.env.URDU_DRAFT_PREVIEW;
    delete process.env.RENDER;
    try {
      const explanation = developmentUrduExplanation('BB1633');
      assert.ok(explanation.length > 0);
      assert.equal(explanation.includes(legacy), false);
      const keyword = applyDevelopmentKeywordUrdu({
        term_en: 'Not A Real Keyword XYZ',
        translation_ur: legacy,
        explanation_ur: legacy,
      });
      assert.equal(keyword.translation_ur, '');
      assert.equal(keyword.explanation_ur, '');
    } finally {
      process.env.NODE_ENV = previousNodeEnv;
      if (previousPreview === undefined) delete process.env.URDU_DRAFT_PREVIEW;
      else process.env.URDU_DRAFT_PREVIEW = previousPreview;
      if (previousRender === undefined) delete process.env.RENDER;
      else process.env.RENDER = previousRender;
    }
  });

  await run('Urdu keyword and Highway Code display keep English when Urdu is absent', () => {
    const card = keywordDisplay({
      language: 'ur',
      term_en: 'Hard shoulder',
      translation_ar: 'الكتف الصلب',
      explanation_en: 'Emergency lane.',
      explanation_ar: 'مسار الطوارئ.',
      translation_ur: 'ہارڈ شولڈر',
      explanation_ur: 'ایمرجنسی لین۔',
    });
    assert.equal(card.showArabic, false);
    assert.equal(card.showPolish, false);
    assert.equal(card.showUrdu, true);
    assert.equal(card.urduTerm, 'ہارڈ شولڈر');
    assert.equal(card.englishDefinition, 'Emergency lane.');
    const english = highwayRuleDisplay('en', {
      text_en: 'Stop.',
      translation_ar: 'قف.',
      translation_ur: 'رک جائیں۔',
    });
    assert.equal(english.body, 'Stop.');
    assert.equal(english.lang, 'en');
    const urdu = highwayRuleDisplay('ur', {
      text_en: 'Stop.',
      translation_ar: 'قف.',
      translation_ur: 'رک جائیں۔',
    });
    assert.equal(urdu.body, 'رک جائیں۔');
    assert.equal(urdu.lang, 'ur');
    assert.equal(urdu.dir, 'rtl');
  });

  await run('draft files cover the 758 questions, keyword cards, and Highway Code rules', () => {
    if (!existsSync(URDU_QUESTION_DRAFT_PATH)) {
      console.log('  (skip — Urdu draft files are not written yet)');
      return;
    }
    const questions = loadUrduQuestionDrafts();
    const keywords = loadUrduKeywordDrafts();
    const highway = loadUrduHighwayDrafts();
    assert.ok(questions);
    assert.equal(questions?.published, false);
    assert.equal(questions?.human_reviewed, false);
    assert.equal(questions?.do_not_publish, true);
    assert.equal(questions?.do_not_write_database, true);
    assert.equal(questions?.questions.length, 758);

    const officialPath = path.join(root, 'local-data/dvsa/staging/questions.v2.json');
    if (existsSync(officialPath)) {
      const official = JSON.parse(readFileSync(officialPath, 'utf8')) as {
        questions: Array<{
          id: string;
          promptEn: string;
          explanationEn: string;
          options: Array<{ en?: string }>;
        }>;
      };
      const issues = validateQuestionDrafts({
        official: official.questions.map((row) => ({
          id: row.id,
          question: row.promptEn,
          answers: row.options.map((option) => option.en || ''),
          explanation: row.explanationEn,
        })),
        drafts: questions?.questions || [],
      });
      assert.equal(countBySeverity(issues).errors, 0, issues.slice(0, 12).map((item) => `${item.target}: ${item.message}`).join('\n'));
    }

    const keywordSource = JSON.parse(readFileSync(path.join(root, 'data/keyword-card-drafts.json'), 'utf8')) as {
      keywords: Array<{ draft_id: string; term_en: string; explanation_en: string }>;
    };
    const keywordIssues = validateKeywordDrafts({
      english: keywordSource.keywords,
      urdu: keywords?.keywords || [],
    });
    assert.equal(keywords?.published, false);
    assert.equal(keywords?.keywords.length, 290);
    assert.equal(
      countBySeverity(keywordIssues).errors,
      0,
      keywordIssues.slice(0, 8).map((item) => `${item.target}: ${item.message}`).join('\n')
    );

    const catalogue = JSON.parse(readFileSync(path.join(root, 'data/highway-code/official.json'), 'utf8')) as {
      rules: Record<string, { id: string; text_en: string }>;
    };
    const highwayIssues = validateHighwayDrafts({
      english: Object.values(catalogue.rules),
      urdu: highway?.rules || [],
    });
    assert.equal(highway?.published, false);
    assert.equal(highway?.do_not_publish, true);
    assert.equal(highway?.rules.length, 159);
    assert.equal(
      countBySeverity(highwayIssues).errors,
      0,
      highwayIssues.slice(0, 8).map((item) => `${item.target}: ${item.message}`).join('\n')
    );

    const locale = urduQuestionLocale();
    assert.equal(Object.values(locale || {}).reduce((sum, topic) => sum + Object.keys(topic).length, 0), 758);
  });

  if (failed) {
    process.exit(1);
  }
}

void main();
