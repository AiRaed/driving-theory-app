import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { aiIllustrationCaption, isConfirmedAiAssistedIllustration } from './aiIllustration';

const root = path.join(__dirname, '..', '..');

function run(name: string, fn: () => void) {
  fn();
  console.log(`ok ${name}`);
}

run('captions only confirmed keyword and hint illustration stores', () => {
  assert.equal(
    isConfirmedAiAssistedIllustration(
      'https://cdn.example/question-images/keyword-cards/abc/1.jpg'
    ),
    true
  );
  assert.equal(
    isConfirmedAiAssistedIllustration(null, 'keyword-cards/abc/1.jpg'),
    false
  );
  assert.equal(
    isConfirmedAiAssistedIllustration(
      'https://cdn.example/question-images/learning-cards/AB2001/hint-image-1.jpg'
    ),
    true
  );
  assert.equal(
    isConfirmedAiAssistedIllustration(
      'https://cdn.example/question-images/dvsa-v2/AB2001/stem/v1.jpg'
    ),
    false
  );
  assert.equal(
    isConfirmedAiAssistedIllustration(
      'https://cdn.example/question-images/keyword-cards/abc/1.jpg?download=dvsa-v2'
    ),
    true
  );
  assert.equal(
    isConfirmedAiAssistedIllustration('/theory-images/signs/stop.png'),
    false
  );
  assert.equal(
    isConfirmedAiAssistedIllustration('https://cdn.example/question-images/uploads/photo.jpg'),
    false
  );
  assert.equal(isConfirmedAiAssistedIllustration('local/card/1.webp'), false);
  assert.equal(isConfirmedAiAssistedIllustration(''), false);
  assert.equal(isConfirmedAiAssistedIllustration(null), false);
  assert.equal(
    isConfirmedAiAssistedIllustration('https://cdn.example/learning-cards/clip.mp4'),
    false
  );
  assert.equal(
    isConfirmedAiAssistedIllustration(
      'https://cdn.example/dvsa-v2/AB2001/stem/v1.jpg',
      'keyword-cards/abc/1.jpg'
    ),
    false
  );
});

run('caption copy stays English or Arabic and does not replace authorship text', () => {
  const english = aiIllustrationCaption('en');
  assert.deepEqual(english, {
    text: 'AI-assisted educational illustration',
    dir: 'ltr',
    lang: 'en',
  });
  const arabic = aiIllustrationCaption('ar');
  assert.equal(arabic.dir, 'rtl');
  assert.equal(arabic.lang, 'ar');
  assert.equal(arabic.text, 'صورة توضيحية تعليمية بمساعدة الذكاء الاصطناعي');
  const urdu = aiIllustrationCaption('ur');
  assert.equal(urdu.lang, 'ur');
  assert.equal(urdu.dir, 'rtl');
  assert.equal(urdu.text, 'مصنوعی ذہانت سے معاون تعلیمی تصویر');
  const romanian = aiIllustrationCaption('ro');
  assert.equal(romanian.lang, 'ro');
  assert.equal(romanian.dir, 'ltr');
  assert.equal(romanian.text, 'Ilustrație educațională asistată de inteligența artificială');
  const persian = aiIllustrationCaption('fa');
  assert.equal(persian.lang, 'fa');
  assert.equal(persian.dir, 'rtl');
  assert.equal(persian.text, 'تصویر آموزشی با کمک هوش مصنوعی');

  const hints = readFileSync(path.join(root, 'lib/learning-cards/hintDialog.ts'), 'utf8');
  const keywords = readFileSync(path.join(root, 'lib/keyword-cards/dialog.ts'), 'utf8');
  assert.ok(hints.includes('DVSA Revision Explanation'));
  assert.ok(
    hints.includes(
      'Images and videos are provided by LingoTheory and are separate from the DVSA revision material.'
    )
  );
  assert.ok(keywords.includes('not part of the DVSA revision material'));
});

run('learner surfaces caption illustrations and leave official question images alone', () => {
  const panel = readFileSync(path.join(root, 'components/ExplanationCardPanel.tsx'), 'utf8');
  const dialog = readFileSync(path.join(root, 'components/PracticeKeywordDialog.tsx'), 'utf8');
  const saved = readFileSync(path.join(root, 'app/saved-cards/page.tsx'), 'utf8');
  const review = readFileSync(path.join(root, 'components/MockCompletedReview.tsx'), 'utf8');
  const mock = readFileSync(path.join(root, 'app/mock-test/page.tsx'), 'utf8');
  const css = readFileSync(path.join(root, 'app/globals.css'), 'utf8');

  for (const source of [panel, dialog, saved]) {
    assert.ok(source.includes('AiIllustrationCaption'));
  }
  assert.equal(review.includes('AiIllustrationCaption'), false);
  assert.ok(review.includes('alt="Question illustration"'));
  assert.ok(review.includes('<PracticeExplanationHint'));
  assert.ok(review.includes('<PracticeKeywordControl'));
  assert.equal(mock.includes('AiIllustrationCaption'), false);
  assert.equal(mock.includes('PracticeExplanationHint'), false);
  assert.equal(mock.includes('PracticeOfficialExplanation'), false);

  const captionStart = css.indexOf('.lt-ai-illustration-caption {');
  const caption = css.slice(captionStart, css.indexOf('}', captionStart));
  assert.ok(caption.includes('font-size: 12px'));
  assert.ok(caption.includes('text-align: center'));
  assert.ok(caption.includes('margin: 5px 0 0'));
  assert.equal(caption.includes('background'), false);
  assert.equal(caption.includes('border'), false);
});

console.log('ai illustration caption checks passed');
