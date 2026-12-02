'use client';

import { useEffect, useMemo, useState } from 'react';
import type { AdminHighwayPayload, AdminHighwayRule } from '@/lib/highway-code/types';

export default function HighwayCodeManager() {
  const [data, setData] = useState<AdminHighwayPayload | null>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [translation, setTranslation] = useState('');
  const [link, setLink] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/admin/highway-code', { cache: 'no-store' })
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error || 'Could not load Highway Code references.');
        if (!cancelled) setData(body);
      })
      .catch((loadError) => {
        if (!cancelled) setError(loadError instanceof Error ? loadError.message : 'Could not load.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const rules = data?.rules || [];
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return rules;
    return rules.filter((rule) =>
      [rule.id, rule.title, rule.text_en, rule.translation_ar, rule.question_ids.join(' ')]
        .join('\n')
        .toLowerCase()
        .includes(needle)
    );
  }, [query, rules]);
  const selected = rules.find((rule) => rule.id === selectedId) || null;

  function choose(rule: AdminHighwayRule) {
    setSelectedId(rule.id);
    setTranslation(rule.translation_ar);
    setLink(rule.source_url);
    setMessage('');
  }

  async function save(status?: 'draft' | 'published') {
    if (!selected) return;
    setSaving(true);
    setMessage('');
    try {
      const response = await fetch('/api/admin/highway-code', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          id: selected.id,
          translation_ar: translation,
          source_url: link,
          status,
        }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || 'Could not save.');
      const rule = body.rule as AdminHighwayRule;
      setData((current) =>
        current
          ? {
              ...current,
              rules: current.rules.map((item) => (item.id === rule.id ? rule : item)),
              counts: {
                ...current.counts,
                published_rules: current.rules.filter((item) =>
                  item.id === rule.id ? rule.status === 'published' : item.status === 'published'
                ).length,
              },
            }
          : current
      );
      setTranslation(rule.translation_ar);
      setLink(rule.source_url);
      setMessage(rule.status === 'published' ? 'Published.' : 'Saved. This rule is unpublished.');
    } catch (saveError) {
      setMessage(saveError instanceof Error ? saveError.message : 'Could not save.');
    } finally {
      setSaving(false);
    }
  }

  if (error) return <p className="text-sm text-[var(--lingo-red)]">{error}</p>;
  if (!data) return <p className="text-sm text-[var(--text-secondary)]">Loading Highway Code references…</p>;

  const pageOnly = data.questions.filter((question) => question.rules.length === 0 && question.pages.length > 0);
  const unresolved = data.questions.filter(
    (question) => question.unresolved.length > 0 || question.missing_on_govuk.length > 0
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Highway Code</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          References come from column W of the DVSA February 2026 workbook. English text is the
          official GOV.UK wording and is kept separate from Arabic translations. Nothing is
          published until you choose Publish. This page does not deploy the app.
        </p>
      </div>
      <section className="lt-card space-y-2 p-4 text-sm">
        <h2 className="text-lg font-bold">Licence check</h2>
        <p>{data.licence.statement}</p>
        <p>{data.licence.attribution}</p>
        <p>
          <a className="font-bold underline" href={data.licence.url} target="_blank" rel="noopener noreferrer">
            {data.licence.name}
          </a>{' '}
          checked {data.licence.checked_at}. Translation allowed:{' '}
          {data.licence.translation_allowed ? 'yes' : 'no'}. Page exceptions:{' '}
          {data.licence.exceptions_found ? 'yes' : 'none found'}.
        </p>
        <p className="text-[var(--text-secondary)]">{data.licence.notes}</p>
      </section>
      <div className="grid gap-3 sm:grid-cols-4">
        <Count label="Questions with rules" value={data.counts.questions_with_rules} />
        <Count label="Official rules stored" value={data.counts.rules_with_text} />
        <Count label="Published" value={data.counts.published_rules} />
        <Count label="Page only" value={data.counts.page_only_questions} />
      </div>
      <div className="grid gap-4 lg:grid-cols-[18rem_1fr]">
        <div className="space-y-2">
          <input
            className="lt-input w-full"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search rule or question"
            aria-label="Search Highway Code rules"
          />
          <div className="max-h-[36rem] space-y-1 overflow-auto">
            {visible.map((rule) => (
              <button
                key={rule.id}
                type="button"
                onClick={() => choose(rule)}
                className={`block w-full rounded-xl px-3 py-2 text-left text-sm ${
                  rule.id === selectedId ? 'bg-[var(--navy)] text-white' : 'bg-[var(--surface-secondary)]'
                }`}
              >
                <span className="font-bold">Rule {rule.id}</span>
                <span className="mt-0.5 block text-xs opacity-80">
                  {rule.status === 'published' ? 'Published' : 'Unpublished'} · {rule.question_ids.length} questions
                </span>
              </button>
            ))}
          </div>
        </div>
        {selected ? (
          <section className="lt-card space-y-3 p-4">
            <h2 className="text-lg font-bold">{selected.title}</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Questions: {selected.question_ids.join(', ') || 'None'}
            </p>
            <label className="block text-sm font-bold" htmlFor="highway-english">
              Official English text
            </label>
            <div id="highway-english" dir="ltr" lang="en" className="whitespace-pre-wrap rounded-xl bg-[var(--surface-secondary)] p-3 text-sm leading-6">
              {selected.text_en}
            </div>
            <label className="block text-sm font-bold" htmlFor="highway-arabic">
              Arabic translation
            </label>
            <textarea
              id="highway-arabic"
              dir="rtl"
              lang="ar"
              className="lt-input min-h-32 w-full"
              value={translation}
              onChange={(event) => setTranslation(event.target.value)}
            />
            <label className="block text-sm font-bold" htmlFor="highway-link">
              Official GOV.UK link
            </label>
            <input
              id="highway-link"
              className="lt-input w-full"
              dir="ltr"
              value={link}
              onChange={(event) => setLink(event.target.value)}
            />
            <p className="text-xs text-[var(--text-secondary)]">
              Original link: {selected.official_source_url}
            </p>
            {!selected.publishable ? (
              <p className="text-sm text-[var(--lingo-red)]">{selected.publish_block}</p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <button type="button" className="lt-btn-secondary px-4 py-2 text-sm" disabled={saving} onClick={() => save()}>
                Save
              </button>
              <button
                type="button"
                className="lt-btn-primary px-4 py-2 text-sm"
                disabled={saving || !selected.publishable}
                onClick={() => save('published')}
              >
                Publish
              </button>
              <button
                type="button"
                className="lt-btn-ghost px-4 py-2 text-sm"
                disabled={saving}
                onClick={() => save('draft')}
              >
                Unpublish
              </button>
            </div>
            {message ? <p className="text-sm">{message}</p> : null}
          </section>
        ) : (
          <p className="text-sm text-[var(--text-secondary)]">Choose a rule to review it.</p>
        )}
      </div>
      <details className="lt-card p-4 text-sm">
        <summary className="cursor-pointer font-bold">
          Printed pages and unresolved references ({pageOnly.length + unresolved.length})
        </summary>
        <p className="mt-2 text-[var(--text-secondary)]">
          These DVSA references are kept, but they are not given a Highway Code button. Page numbers
          belong to the printed book. No rule number was invented for them.
        </p>
        <ul className="mt-3 space-y-1">
          {pageOnly.slice(0, 40).map((question) => (
            <li key={question.question_id}>
              {question.question_id}: pages {question.pages.join(', ')}
            </li>
          ))}
          {unresolved.slice(0, 40).map((question) => (
            <li key={`unresolved-${question.question_id}`}>
              {question.question_id}: {question.raw}
              {question.missing_on_govuk.length ? ` · missing ${question.missing_on_govuk.join(', ')}` : ''}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}

function Count({ label, value }: { label: string; value: number }) {
  return (
    <div className="lt-card p-4">
      <p className="text-[11px] uppercase tracking-wide text-[var(--text-secondary)]">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </div>
  );
}
