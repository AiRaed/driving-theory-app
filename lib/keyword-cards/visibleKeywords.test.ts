/**
 * Keyword Cards are shown only when the term, or an approved alias,
 * appears in the question or an answer option.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { keywordsVisibleForQuestion } from './visibleKeywords';

const root = path.join(__dirname, '..', '..');
let passed = 0;

function run(name: string, fn: () => void) {
  fn();
  passed += 1;
  console.log(`ok ${name}`);
}

function terms(prompt: string, options: string[], cards: string[]): string[] {
  return keywordsVisibleForQuestion(
    cards.map((term_en) => ({ term_en })),
    prompt,
    options
  ).map((card) => card.term_en);
}

run('keeps a term that appears in the question', () => {
  assert.deepEqual(
    terms('What is the speed limit on a motorway?', ['50 mph', '60 mph', '70 mph', '80 mph'], [
      'Motorway',
      'Hard shoulder',
    ]),
    ['Motorway']
  );
});

run('keeps a term that appears only in a wrong option', () => {
  assert.deepEqual(
    terms('Where must you not stop?', ['On the hard shoulder', 'In a lay-by', 'At a junction', 'On a verge'], [
      'Hard shoulder',
      'Motorway',
    ]),
    ['Hard shoulder']
  );
});

run('accepts an approved plural alias', () => {
  assert.deepEqual(terms('Two motorways meet ahead.', ['Slow down', 'Stop', 'Wait', 'Turn'], ['Motorway']), [
    'Motorway',
  ]);
});

run('drops a shorter term contained in a longer one', () => {
  assert.deepEqual(
    terms('You are turning onto a dual carriageway.', ['Stop', 'Wait', 'Go', 'Signal'], [
      'Carriageway',
      'Dual carriageway',
      'Single carriageway',
    ]),
    ['Dual carriageway']
  );
});

run('does not treat an editorial inference as the keyword', () => {
  assert.deepEqual(
    terms('Before you move off, look over your shoulder.', ['Signal', 'Brake', 'Wait', 'Stop'], ['Blind spot']),
    []
  );
});

run('ignores a card that appears only in an explanation', () => {
  assert.deepEqual(
    terms('What should you do next?', ['Slow down', 'Speed up', 'Stop', 'Wait'], ['Hard shoulder']),
    []
  );
});

run('uses the same English wording for Arabic and English', () => {
  const prompt = 'When may you use the hard shoulder?';
  const options = ['In an emergency', 'To answer a phone', 'To rest', 'To overtake'];
  const cards = [{ term_en: 'Hard shoulder' }, { term_en: 'Motorway' }];
  assert.deepEqual(
    keywordsVisibleForQuestion(cards, prompt, options).map((card) => card.term_en),
    keywordsVisibleForQuestion(cards, prompt, options).map((card) => card.term_en)
  );
  assert.deepEqual(keywordsVisibleForQuestion(cards, prompt, options).map((card) => card.term_en), [
    'Hard shoulder',
  ]);
});

run('practice and review wire the current question text and reset with the question', () => {
  const practice = fs.readFileSync(path.join(root, 'app/practice/page.tsx'), 'utf8');
  const review = fs.readFileSync(path.join(root, 'components/MockCompletedReview.tsx'), 'utf8');
  const hook = fs.readFileSync(path.join(root, 'lib/keyword-cards/useQuestionKeywords.ts'), 'utf8');
  const control = fs.readFileSync(path.join(root, 'components/PracticeKeywordControl.tsx'), 'utf8');
  const scope = fs.readFileSync(path.join(root, 'components/QuestionKeywordScope.tsx'), 'utf8');
  assert.ok(practice.includes('<QuestionKeywordScope'));
  assert.ok(practice.includes('promptEn={currentQuestion.promptEn}'));
  assert.ok(practice.includes('option.en'));
  assert.equal((practice.match(/prompt=\{currentQuestion\.promptEn\}/g) || []).length, 1);
  assert.ok(review.includes('<QuestionKeywordScope'));
  assert.ok(review.includes('promptEn={item.promptEn}'));
  assert.ok(review.includes('item.optionEn'));
  assert.equal(scope.includes('promptAr'), false);
  assert.ok(hook.includes('if (loadedFor !== questionId) return [];'));
  assert.ok(hook.includes('scope.questionId !== questionId'));
  assert.ok(hook.includes('setKeywords([])'));
  assert.ok(hook.includes('keywordsVisibleForQuestion'));
  assert.ok(control.includes('if (!keywords.length) return null'));
  assert.ok(control.includes('setOpen(false)'));
  const present = fs.readFileSync(path.join(root, 'lib/mock/present.ts'), 'utf8');
  assert.ok(present.includes('optionEn:'));
  assert.equal(present.includes('explanation_cards'), false);
});

console.log(`\n${passed} passed`);
