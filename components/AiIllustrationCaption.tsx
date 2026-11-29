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
  return (
    <p className="lt-ai-illustration-caption" dir={copy.dir} lang={copy.lang} data-testid="ai-illustration-caption">
      {copy.text}
    </p>
  );
}
