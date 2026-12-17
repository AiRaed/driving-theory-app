'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { formatCompletionPercent, formatDashboardPercent } from '@/lib/progress/calculate';
import { fillProgress, progressCopy, progressDir, progressDocumentLang, progressMotivation } from '@/lib/progress/copy';
import type { TopicProgress } from '@/lib/progress/types';

export function LearningProgressBar({
  progress,
  label,
}: {
  progress: TopicProgress;
  label: string;
}) {
  const correctWidth = progress.total > 0 ? (progress.correct / progress.total) * 100 : 0;
  const incorrectWidth = progress.total > 0 ? (progress.incorrect / progress.total) * 100 : 0;
  return (
    <div
      className="flex h-2 w-full overflow-hidden rounded-full bg-[#E6EDF5]"
      role="img"
      aria-label={label}
    >
      <div className="h-full bg-[#1B8A4A]" style={{ width: `${correctWidth}%` }} />
      <div className="h-full bg-[#D71920]" style={{ width: `${incorrectWidth}%` }} />
    </div>
  );
}

export function LearningProgressCounts({
  progress,
  lang,
  showRemaining = false,
  showCompleted = false,
}: {
  progress: TopicProgress;
  lang: string;
  showRemaining?: boolean;
  showCompleted?: boolean;
}) {
  const copy = progressCopy(lang);
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-semibold leading-tight sm:text-xs">
      <span className="text-[#1B8A4A]">
        {copy.correct} {progress.correct}
      </span>
      <span className="text-[#D71920]">
        {copy.incorrect} {progress.incorrect}
      </span>
      {showRemaining ? (
        <span className="text-[#4E5D73]">
          {copy.remaining} {progress.unanswered}
        </span>
      ) : null}
      {showCompleted ? (
        <span className="text-[#102D4E]">
          {fillProgress(copy.completedOf, {
            answered: progress.answered,
            total: progress.total,
          })}
        </span>
      ) : null}
    </div>
  );
}

export function LearningProgressPanel({
  progress,
  lang,
  compact = false,
  showRemaining = false,
  showCompleted = true,
  title,
  saveError = false,
  status = 'ready',
  bare = false,
  variant = 'default',
}: {
  progress: TopicProgress;
  lang: string;
  compact?: boolean;
  showRemaining?: boolean;
  showCompleted?: boolean;
  title?: string;
  saveError?: boolean;
  status?: 'loading' | 'ready' | 'error';
  bare?: boolean;
  /** Dashboard-only presentation. Practice keeps the default layout. */
  variant?: 'default' | 'dashboard';
}) {
  const copy = progressCopy(lang);
  const dir = progressDir(lang);
  const visible = status === 'ready' ? progress : emptyTrack;
  const shownPercent = status === 'ready' ? formatCompletionPercent(progress.completionPercent) : '0';
  const barLabel = `${copy.completion} ${shownPercent}%`;

  if (variant === 'dashboard') {
    return (
      <DashboardProgressCard
        progress={progress}
        lang={lang}
        title={title}
        status={status}
        saveError={saveError}
      />
    );
  }

  return (
    <section
      dir={dir}
      lang={progressDocumentLang(lang)}
      className={cn(
        bare
          ? 'bg-transparent'
          : 'rounded-2xl border border-[#E6EDF5] bg-white shadow-[0_10px_30px_rgba(16,45,78,0.05)]',
        compact ? 'px-0 py-0' : bare ? 'px-0 py-0' : 'px-4 py-4 sm:px-5'
      )}
      aria-label={title || copy.title}
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 className={cn('font-bold text-[#102D4E]', compact ? 'text-sm' : 'text-base sm:text-lg')}>
          {title || copy.title}
        </h2>
        <p className={cn('shrink-0 font-bold text-[#168CBA]', compact ? 'text-sm' : 'text-lg')}>
          {status === 'ready' ? `${formatCompletionPercent(progress.completionPercent)}%` : '—'}
        </p>
      </div>
      <div className="mt-2">
        <LearningProgressBar progress={visible} label={barLabel} />
      </div>
      {status === 'loading' ? (
        <p className="mt-2 text-xs text-[#4E5D73]">{copy.loading}</p>
      ) : status === 'error' ? (
        <p className="mt-2 text-xs text-[#D71920]">{copy.unavailable}</p>
      ) : (
        <div className="mt-2">
          <LearningProgressCounts
            progress={progress}
            lang={lang}
            showRemaining={showRemaining}
            showCompleted={showCompleted}
          />
        </div>
      )}
      {saveError ? <p className="mt-2 text-xs text-[#D71920]">{copy.saveFailed}</p> : null}
    </section>
  );
}

const emptyTrack: TopicProgress = {
  total: 0,
  answered: 0,
  correct: 0,
  incorrect: 0,
  unanswered: 0,
  completionPercent: 0,
  accuracyPercent: 0,
};

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setReduced(media.matches);
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, []);
  return reduced;
}

function DashboardProgressCard({
  progress,
  lang,
  title,
  status,
  saveError,
}: {
  progress: TopicProgress;
  lang: string;
  title?: string;
  status: 'loading' | 'ready' | 'error';
  saveError: boolean;
}) {
  const copy = progressCopy(lang);
  const dir = progressDir(lang);
  const ready = status === 'ready';
  const shown = ready ? progress : emptyTrack;
  const percentLabel = ready ? formatDashboardPercent(shown.completionPercent) : '—';
  const reduced = usePrefersReducedMotion();
  const animate = ready && !reduced;
  const [grown, setGrown] = useState(false);
  useEffect(() => {
    if (!animate) {
      setGrown(true);
      return;
    }
    setGrown(false);
    const id = requestAnimationFrame(() => setGrown(true));
    return () => cancelAnimationFrame(id);
  }, [animate, shown.correct, shown.incorrect, shown.unanswered, shown.total]);
  const total = shown.total;
  const correctWidth = total > 0 ? (shown.correct / total) * 100 : 0;
  const incorrectWidth = total > 0 ? (shown.incorrect / total) * 100 : 0;
  const unansweredWidth = total > 0 ? (shown.unanswered / total) * 100 : 100;
  const message =
    status === 'loading'
      ? copy.loading
      : status === 'error'
        ? copy.unavailable
        : progressMotivation(lang, shown);
  const barLabel = ready
    ? `${copy.correct} ${shown.correct}, ${copy.incorrect} ${shown.incorrect}, ${copy.remaining} ${shown.unanswered}`
    : message;

  return (
    <section
      dir={dir}
      lang={progressDocumentLang(lang)}
      className="relative overflow-hidden rounded-[24px] bg-[#102D4E] px-4 py-4 text-white shadow-[0_16px_40px_rgba(16,45,78,0.22)] sm:px-6 sm:py-5"
      aria-label={title || copy.title}
      data-progress-variant="dashboard"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-16 h-40 w-40 rounded-full bg-[#168CBA]/25 blur-3xl ltr:-right-10 rtl:-left-10"
      />
      <div className="relative flex items-center gap-3 sm:gap-5">
        <DashboardProgressRing
          percent={ready ? shown.completionPercent : 0}
          label={percentLabel}
          animate={animate}
          caption={copy.completion}
        />
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-bold tracking-tight sm:text-lg">{title || copy.title}</h2>
          <p className="mt-1 text-sm font-semibold text-white/90 sm:text-base">
            {ready
              ? fillProgress(copy.completedOf, { answered: shown.answered, total: shown.total })
              : '—'}
          </p>
          <p className="mt-1 text-[13px] leading-snug text-white/75 sm:text-sm">{message}</p>
        </div>
      </div>
      <div
        className="relative mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-[#3E5573]"
        role="img"
        aria-label={barLabel}
      >
        <div
          className={cn('lt-dash-seg h-full bg-[#3DDC84]', animate && 'lt-dash-seg-on')}
          style={{ width: `${grown ? correctWidth : 0}%` }}
        />
        <div
          className={cn('lt-dash-seg h-full bg-[#FF5C66]', animate && 'lt-dash-seg-on')}
          style={{ width: `${grown ? incorrectWidth : 0}%` }}
        />
        <div
          className={cn('lt-dash-seg h-full bg-[#3E5573]', animate && 'lt-dash-seg-on')}
          style={{ width: `${grown ? unansweredWidth : 0}%` }}
        />
      </div>
      <div className="relative mt-3 grid grid-cols-3 gap-2">
        <ProgressStat
          label={copy.correct}
          value={ready ? shown.correct : null}
          tone="correct"
          animate={animate}
        />
        <ProgressStat
          label={copy.incorrect}
          value={ready ? shown.incorrect : null}
          tone="incorrect"
          animate={animate}
        />
        <ProgressStat
          label={copy.remaining}
          value={ready ? shown.unanswered : null}
          tone="remaining"
          animate={animate}
        />
      </div>
      {saveError ? <p className="relative mt-2 text-xs text-[#FFB4B8]">{copy.saveFailed}</p> : null}
    </section>
  );
}

function DashboardProgressRing({
  percent,
  label,
  animate,
  caption,
}: {
  percent: number;
  label: string;
  animate: boolean;
  caption: string;
}) {
  const size = 112;
  const stroke = 9;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const offset = circumference * (1 - clamped / 100);
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    if (!animate) {
      setDrawn(true);
      return;
    }
    setDrawn(false);
    const id = requestAnimationFrame(() => setDrawn(true));
    return () => cancelAnimationFrame(id);
  }, [animate, offset]);
  return (
    <div className="relative h-[96px] w-[96px] shrink-0 sm:h-[112px] sm:w-[112px]" aria-hidden={false}>
      <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full -rotate-90" role="img" aria-label={`${caption} ${label}%`}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#3E5573" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#4EC4E6"
          strokeWidth={stroke}
          strokeLinecap={clamped > 0 && clamped < 100 ? 'round' : 'butt'}
          className={cn(animate && 'lt-dash-ring-on')}
          style={{
            strokeDasharray: circumference,
            strokeDashoffset: drawn ? offset : circumference,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center" dir="ltr" lang="en">
        <span className="text-[1.35rem] font-bold leading-none tracking-tight sm:text-[1.65rem]">{label}</span>
        <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-white/70">
          {label === '—' ? '' : '%'}
        </span>
      </div>
    </div>
  );
}

function ProgressStat({
  label,
  value,
  tone,
  animate,
}: {
  label: string;
  value: number | null;
  tone: 'correct' | 'incorrect' | 'remaining';
  animate: boolean;
}) {
  const toneClass =
    tone === 'correct' ? 'text-[#3DDC84]' : tone === 'incorrect' ? 'text-[#FF8A92]' : 'text-[#D5DEE8]';
  return (
    <div className={cn('lt-dash-stat rounded-2xl bg-white/[0.08] px-2 py-2 ring-1 ring-white/10 sm:px-3 sm:py-2.5', animate && 'lt-dash-stat-on')}>
      <div className={cn('flex items-center gap-1 text-[11px] font-semibold leading-tight sm:text-xs', toneClass)}>
        <StatIcon tone={tone} />
        <span className="min-w-0">{label}</span>
      </div>
      <p className="mt-1 text-lg font-bold leading-none text-white sm:text-xl" dir="ltr" lang="en">
        {value == null ? '—' : value}
      </p>
    </div>
  );
}

function StatIcon({ tone }: { tone: 'correct' | 'incorrect' | 'remaining' }) {
  if (tone === 'correct') {
    return (
      <svg viewBox="0 0 16 16" aria-hidden className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="8" cy="8" r="6.2" />
        <path d="m5.2 8.2 1.8 1.8 3.8-4" />
      </svg>
    );
  }
  if (tone === 'incorrect') {
    return (
      <svg viewBox="0 0 16 16" aria-hidden className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <circle cx="8" cy="8" r="6.2" />
        <path d="m6 6 4 4M10 6l-4 4" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 16 16" aria-hidden className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="8" cy="8" r="6.2" />
      <path d="M8 4.8V8l2.2 1.4" />
    </svg>
  );
}

export default LearningProgressPanel;

export function TopicProgressBlock({
  progress,
  lang,
}: {
  progress: TopicProgress;
  lang: string;
}) {
  const copy = progressCopy(lang);
  const label = `${copy.completion} ${formatCompletionPercent(progress.completionPercent)}%`;
  return (
    <div className="mt-1.5 w-full min-w-0" dir={progressDir(lang)} lang={progressDocumentLang(lang)}>
      <span className="mb-1 flex items-center justify-between gap-2 text-[11px] font-bold leading-tight">
        <span className="text-[#168CBA]">{label}</span>
        <span className="text-[#102D4E]">
          {fillProgress(copy.completedOf, { answered: progress.answered, total: progress.total })}
        </span>
      </span>
      <LearningProgressBar progress={progress} label={label} />
      <div className="mt-1">
        <LearningProgressCounts progress={progress} lang={lang} showRemaining />
      </div>
    </div>
  );
}
