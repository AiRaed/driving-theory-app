'use client';

import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { highwayDialogCopy, highwayRuleDisplay, highwayRuleHeading } from '@/lib/highway-code/dialog';
import type { LearnerHighwayRule } from '@/lib/highway-code/types';
import { suppressAnswerActivation } from '@/lib/keyword-cards/keywordActivation';
import {
  HINT_DIALOG_FOCUSABLE_SELECTOR,
  lockPageScroll,
  nextDialogFocusIndex,
} from '@/lib/learning-cards/hintDialog';

function listDialogFocusable(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(HINT_DIALOG_FOCUSABLE_SELECTOR)).filter(
    (element) => {
      if (element.getAttribute('aria-hidden') === 'true') return false;
      if (element.closest('[aria-hidden="true"]')) return false;
      if (element.hasAttribute('disabled')) return false;
      const style = window.getComputedStyle(element);
      return style.display !== 'none' && style.visibility !== 'hidden';
    }
  );
}

function suppressBackground(portalRoot: HTMLElement): () => void {
  const changed: Array<{ el: HTMLElement; ariaHidden: string | null; inert: boolean }> = [];
  Array.from(document.body.children).forEach((node) => {
    if (!(node instanceof HTMLElement)) return;
    if (node === portalRoot || node.contains(portalRoot)) return;
    changed.push({
      el: node,
      ariaHidden: node.getAttribute('aria-hidden'),
      inert: node.inert,
    });
    node.setAttribute('aria-hidden', 'true');
    node.inert = true;
  });
  return () => {
    changed.forEach(({ el, ariaHidden, inert }) => {
      if (ariaHidden === null) el.removeAttribute('aria-hidden');
      else el.setAttribute('aria-hidden', ariaHidden);
      el.inert = inert;
    });
  };
}

export default function PracticeHighwayCodeDialog({
  open,
  rules,
  onClose,
  returnFocusRef,
  uiLanguage,
}: {
  open: boolean;
  rules: LearnerHighwayRule[];
  onClose: () => void;
  returnFocusRef?: { current: HTMLElement | null };
  uiLanguage?: string;
}) {
  const titleId = useId();
  const descriptionId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const focusTimerRef = useRef<number | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    const root = rootRef.current;
    const dialog = dialogRef.current;
    if (!root || !dialog) return undefined;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement && !dialog.contains(document.activeElement)
        ? document.activeElement
        : returnFocusRef?.current ?? null;

    if (focusTimerRef.current != null) {
      window.clearTimeout(focusTimerRef.current);
      focusTimerRef.current = null;
    }
    dialog.focus({ preventScroll: true });
    const releaseBackground = suppressBackground(root);
    const unlockScroll = lockPageScroll(document, window.scrollY, (y) => window.scrollTo(0, y));

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = listDialogFocusable(dialog);
      event.preventDefault();
      if (items.length === 0) {
        dialog.focus({ preventScroll: true });
        return;
      }
      const index = items.indexOf(document.activeElement as HTMLElement);
      items[nextDialogFocusIndex(items.length, index, event.shiftKey)]?.focus();
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      suppressAnswerActivation();
      document.removeEventListener('keydown', onKeyDown);
      releaseBackground();
      unlockScroll();
      const restore =
        previouslyFocused && document.contains(previouslyFocused)
          ? previouslyFocused
          : returnFocusRef?.current;
      focusTimerRef.current = window.setTimeout(() => {
        focusTimerRef.current = null;
        restore?.focus({ preventScroll: true });
      }, 480);
    };
  }, [open, returnFocusRef]);

  if (!open || rules.length === 0) return null;
  if (typeof document === 'undefined') return null;

  const copy = highwayDialogCopy(uiLanguage);
  const closeDialog = () => {
    suppressAnswerActivation();
    window.setTimeout(() => onCloseRef.current(), 0);
  };
  const closeFromPointer = (event: {
    button?: number;
    preventDefault: () => void;
    stopPropagation: () => void;
  }) => {
    if (event.button != null && event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    closeDialog();
  };

  return createPortal(
    <div ref={rootRef} data-practice-highway-root="" className="lt-hint-dialog-overlay">
      <div data-highway-backdrop="" className="lt-hint-dialog-backdrop" aria-hidden="true" />
      <div
        ref={dialogRef}
        id="practice-highway-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        dir={copy.lang === 'ur' || copy.lang === 'fa' ? 'ltr' : copy.dir}
        lang={copy.lang === 'ur' || copy.lang === 'fa' ? 'en' : copy.lang}
        data-testid="practice-highway-dialog"
        className="lt-hint-dialog-panel lt-highway-dialog-panel focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#102d4e]"
      >
        <header className="lt-highway-dialog-header">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} dir={copy.lang === 'ur' || copy.lang === 'pt' || copy.lang === 'fa' || copy.lang === 'bn' ? 'ltr' : copy.dir} lang={copy.lang === 'ur' || copy.lang === 'pt' || copy.lang === 'fa' || copy.lang === 'bn' ? 'en' : copy.lang} className="lt-highway-dialog-title">
              <svg viewBox="0 0 24 24" aria-hidden className="lt-highway-dialog-icon" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19V5.5A1.5 1.5 0 0 1 5.5 4H19" />
                <path d="M4 19a2 2 0 0 0 2 2h12" />
                <path d="M8 8h8M8 12h8M8 16h5" />
              </svg>
              {copy.lang === 'ur' || copy.lang === 'pt' || copy.lang === 'fa' || copy.lang === 'bn' ? 'Highway Code' : copy.cardKicker}
            </h2>
            {copy.lang === 'ur' || copy.lang === 'fa' ? (
              <p dir="rtl" lang={copy.lang} className="mt-1 text-right text-sm font-semibold text-white">
                {copy.cardKicker}
              </p>
            ) : null}
            {copy.lang === 'pt' || copy.lang === 'bn' ? (
              <p dir="ltr" lang={copy.lang} className="mt-1 text-sm font-semibold leading-snug text-white">
                {copy.cardKicker}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            className="lt-highway-dialog-close"
            aria-label={copy.closeLabel}
            data-testid="practice-highway-close"
            onPointerDown={closeFromPointer}
            onClick={closeFromPointer}
          >
            <span aria-hidden="true">×</span>
          </button>
        </header>
        <div className="lt-hint-dialog-scroll">
          <div id={descriptionId} className="space-y-4">
            {rules.map((rule) => {
              const body = highwayRuleDisplay(uiLanguage, rule);
              const heading = highwayRuleHeading(uiLanguage, rule);
              const english = String(rule.text_en || '').trim();
              const showTranslation = body.lang !== 'en' && body.body.trim().length > 0 && body.body.trim() !== english;
              return (
                <section
                  key={rule.id}
                  className="lt-highway-rule"
                  data-testid={`practice-highway-rule-${rule.id}`}
                >
                  <h3 dir={heading.dir} lang={heading.lang} className="lt-highway-rule-title">
                    {heading.text}
                  </h3>
                  {english ? (
                    <>
                      {showTranslation ? (
                        <p dir={copy.dir} lang={copy.lang} className="lt-hint-dialog-kicker">
                          {copy.officialLabel}
                        </p>
                      ) : null}
                      <div
                        dir="ltr"
                        lang="en"
                        data-highway-body-lang="en"
                        className="lt-highway-rule-body"
                      >
                        {english}
                      </div>
                    </>
                  ) : null}
                  {showTranslation ? (
                    <div className={english ? 'mt-3' : undefined}>
                      <p dir={copy.dir} lang={copy.lang} className="lt-hint-dialog-kicker">
                        {copy.arabicLabel}
                      </p>
                      <div
                        dir={body.dir}
                        lang={body.lang}
                        data-highway-body-lang={body.lang}
                        className={`lt-highway-rule-body${body.dir === 'rtl' ? ' text-right' : ''}`}
                      >
                        {body.body}
                      </div>
                    </div>
                  ) : null}
                  <a
                    href={rule.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir={copy.dir}
                    lang={copy.lang}
                    className="lt-highway-source"
                  >
                    {copy.sourceLabel}
                  </a>
                </section>
              );
            })}
            <p className="lt-hint-dialog-note lt-highway-attribution" dir="ltr" lang="en" data-testid="practice-highway-attribution">
              {copy.attribution}{' '}
              <a href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/" target="_blank" rel="noopener noreferrer">
                Open Government Licence v3.0
              </a>
              . {copy.endorsement}
            </p>
          </div>
        </div>
        <div className="lt-dialog-actions">
          <div className="lt-hint-dialog-footer">
            <button
              type="button"
              className="lt-btn-primary lt-hint-dialog-done lt-highway-dialog-done"
              data-testid="practice-highway-got-it"
              onPointerDown={closeFromPointer}
              onClick={closeFromPointer}
            >
              {copy.lang === 'ur' ? (
                <span className="inline-flex flex-col items-center leading-tight">
                  <span dir="ltr" lang="en">Got it</span>
                  <span dir="rtl" lang="ur">{copy.gotItLabel}</span>
                </span>
              ) : (
                copy.gotItLabel
              )}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
