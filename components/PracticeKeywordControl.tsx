'use client';

import { useId, useRef, useState } from 'react';
import PracticeKeywordDialog from '@/components/PracticeKeywordDialog';
import { keywordDialogCopy } from '@/lib/keyword-cards/dialog';
import { usePublishedQuestionKeywords } from '@/lib/keyword-cards/useQuestionKeywords';

/** Hidden unless this question has a published keyword card. */
export default function PracticeKeywordControl({
  questionId,
  language,
  sectionLabel,
}: {
  questionId: string;
  language: string;
  sectionLabel?: string;
}) {
  const keywords = usePublishedQuestionKeywords(questionId);
  const dialogId = useId();
  const [open, setOpen] = useState(false);
  const [scope, setScope] = useState(questionId);
  const triggerRef = useRef<HTMLButtonElement>(null);
  if (scope !== questionId) {
    setScope(questionId);
    setOpen(false);
  }

  if (!keywords.length) return null;
  const copy = keywordDialogCopy(language);
  return (
    <div className={sectionLabel ? 'mt-4' : 'shrink-0'}>
      {sectionLabel ? (
        <h3 className="mb-2 text-sm font-bold text-[#102D4E]">{sectionLabel}</h3>
      ) : null}
      <button
        ref={triggerRef}
        type="button"
        className="lt-aid-trigger lt-keyword-trigger"
        dir={copy.dir}
        lang={copy.lang}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
        data-testid="practice-keyword-trigger"
        onClick={() => setOpen(true)}
      >
        <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 7h16M4 12h16M4 17h10" />
        </svg>
        {copy.triggerLabel}
      </button>
      <PracticeKeywordDialog
        open={open}
        keywords={keywords}
        language={language}
        dialogId={dialogId}
        returnFocusRef={triggerRef}
        onClose={() => setOpen(false)}
      />
    </div>
  );
}
