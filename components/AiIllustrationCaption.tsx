'use client';

import { aiIllustrationCaption, isConfirmedAiAssistedIllustration } from '@/lib/media/aiIllustration';

export default function AiIllustrationCaption({
  language,
  imageUrl,
  storagePath,
}: {
  language?: string | null;
  imageUrl?: string | null;
  storagePath?: string | null;
}) {
  if (!isConfirmedAiAssistedIllustration(imageUrl, storagePath)) return null;
  const copy = aiIllustrationCaption(language);
  if (copy.lang === 'pt' || copy.lang === 'fa' || copy.lang === 'bn') {
    const english = aiIllustrationCaption('en');
    return (
      <p className="lt-ai-illustration-caption" dir="ltr" lang="en" data-testid="ai-illustration-caption">
        <span dir="ltr" lang="en">{english.text}</span>
        <br />
        <span dir={copy.dir} lang={copy.lang}>{copy.text}</span>
      </p>
    );
  }
  return (
    <p className="lt-ai-illustration-caption" dir={copy.dir} lang={copy.lang} data-testid="ai-illustration-caption">
      {copy.text}
    </p>
  );
}
