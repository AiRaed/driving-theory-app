'use client';

import { useRef, useState } from 'react';
import PracticeHighwayCodeDialog from '@/components/PracticeHighwayCodeDialog';
import { highwayDialogCopy } from '@/lib/highway-code/dialog';
import { usePublishedHighwayRules } from '@/lib/highway-code/useHighwayRules';

/** Hidden unless this question has a published GOV.UK Highway Code rule. */
export default function PracticeHighwayCodeControl({
  questionId,
  language,
}: {
  questionId: string;
  language: string;
}) {
  const rules = usePublishedHighwayRules(questionId);
  const [open, setOpen] = useState(false);
  const [scope, setScope] = useState(questionId);
  const triggerRef = useRef<HTMLButtonElement>(null);
  if (scope !== questionId) {
    setScope(questionId);
    setOpen(false);
  }
  if (!rules.length) return null;
  const copy = highwayDialogCopy(language);
  return (
    <div className="shrink-0">
      <button
        ref={triggerRef}
        type="button"
        className="lt-aid-trigger lt-highway-trigger"
        dir={copy.dir}
        lang={copy.lang}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? 'practice-highway-dialog' : undefined}
        data-testid="practice-highway-trigger"
        onClick={() => setOpen(true)}
      >
        <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19V5.5A1.5 1.5 0 0 1 5.5 4H19" />
          <path d="M4 19a2 2 0 0 0 2 2h12" />
          <path d="M8 8h8M8 12h8M8 16h5" />
        </svg>
        {copy.lang === 'bn' ? (
          <span className="inline-flex min-w-0 flex-col items-start text-left leading-tight">
            <span dir="ltr" lang="en">Highway Code</span>
            <span dir="ltr" lang="bn">{copy.triggerLabel}</span>
          </span>
        ) : (
          copy.triggerLabel
        )}
      </button>
      <PracticeHighwayCodeDialog
        open={open}
        rules={rules}
        uiLanguage={language}
        returnFocusRef={triggerRef}
        onClose={() => setOpen(false)}
      />
    </div>
  );
}
