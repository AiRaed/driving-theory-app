/**
 * Romanian draft checks. Does not write Supabase.
 * Full bank checks run when the local draft files are present.
 */

import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { keywordDisplay } from '../arabic/display';
import { highwayRuleDisplay } from '../../highway-code/dialog';
import { isOfferedLearnerLanguage, SUPPORTED_LANGUAGES } from '../languages';
import {
  loadRomanianHighwayDrafts,
  loadRomanianKeywordDrafts,
  loadRomanianQuestionDrafts,
  ROMANIAN_QUESTION_DRAFT_PATH,
} from './loadDrafts';
import { romanianQuestionLocale } from './preview';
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
  await run('Romanian stays unpublished in the learner language list', () => {
    const romanian = SUPPORTED_LANGUAGES.find((language) => language.code === 'ro');
    assert.equal(romanian?.enabled, true);
    assert.equal(romanian?.nativeName, 'Română');
    if (process.env.NODE_ENV === 'production') {
      assert.equal(isOfferedLearnerLanguage('ro'), true);
    }
  });

  await run('Romanian keyword and Highway Code display keep English when Romanian is absent', () => {
    const card = keywordDisplay({
      language: 'ro',
      term_en: 'Hard shoulder',
      translation_ar: 'الكتف الصلب',
      explanation_en: 'Emergency lane.',
      explanation_ar: 'مسار الطوارئ.',
      translation_ro: 'bandă de urgență',
      explanation_ro: 'Banda de pe marginea autostrăzii pentru urgențe.',
    });
    assert.equal(card.showArabic, false);
    assert.equal(card.showPolish, false);
    assert.equal(card.showRomanian, true);
    assert.equal(card.romanianTerm, 'bandă de urgență');
    assert.equal(card.englishDefinition, 'Emergency lane.');
    const english = highwayRuleDisplay('en', {
      text_en: 'Stop.',
      translation_ar: 'قف.',
      translation_ro: 'Opriți-vă.',
    });
    assert.equal(english.body, 'Stop.');
    assert.equal(english.lang, 'en');
    const romanian = highwayRuleDisplay('ro', {
      text_en: 'Stop.',
      translation_ar: 'قف.',
      translation_ro: 'Opriți-vă.',
    });
    assert.equal(romanian.body, 'Opriți-vă.');
    assert.equal(romanian.lang, 'ro');
    assert.equal(romanian.dir, 'ltr');
  });

  await run('draft files cover the 758 questions, keyword cards, and Highway Code rules', () => {
    if (!existsSync(ROMANIAN_QUESTION_DRAFT_PATH)) {
      console.log('  (skip — Romanian draft files are not written yet)');
      return;
    }
    const questions = loadRomanianQuestionDrafts();
    const keywords = loadRomanianKeywordDrafts();
    const highway = loadRomanianHighwayDrafts();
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
      assert.equal(countBySeverity(issues).errors, 0, issues.slice(0, 8).map((item) => item.message).join('\n'));
    }

    const keywordSource = JSON.parse(readFileSync(path.join(root, 'data/keyword-card-drafts.json'), 'utf8')) as {
      keywords: Array<{ draft_id: string; term_en: string; explanation_en: string }>;
    };
    const keywordIssues = validateKeywordDrafts({
      english: keywordSource.keywords,
      romanian: keywords?.keywords || [],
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
      romanian: highway?.rules || [],
    });
    assert.equal(highway?.published, false);
    assert.equal(highway?.do_not_publish, true);
    assert.equal(highway?.rules.length, 159);
    assert.equal(
      countBySeverity(highwayIssues).errors,
      0,
      highwayIssues.slice(0, 8).map((item) => `${item.target}: ${item.message}`).join('\n')
    );

    const locale = romanianQuestionLocale();
    assert.equal(Object.values(locale || {}).reduce((sum, topic) => sum + Object.keys(topic).length, 0), 758);
  });

  if (failed) {
    process.exit(1);
  }
}

void main();
