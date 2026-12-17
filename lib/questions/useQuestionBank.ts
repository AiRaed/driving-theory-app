'use client';

import { useEffect, useState } from 'react';
import type { Question } from '@/data/questions';
import { type TranslationData } from '@/lib/translations';
import { fetchIsContentMaintenanceMode } from '@/lib/hooks/useContentMaintenance';
import { EXPECTED_PUBLISHED_COUNT } from '@/lib/questions/types';

export function useQuestionBank() {
  // Start empty — never flash the obsolete static 742 bundle.
  const [questions, setQuestions] = useState<Question[]>([]);
  const [urTranslations, setUrTranslations] = useState<TranslationData | null>(null);
  const [roTranslations, setRoTranslations] = useState<TranslationData | null>(null);
  const [plTranslations, setPlTranslations] = useState<TranslationData | null>(null);
  const [ptTranslations, setPtTranslations] = useState<TranslationData | null>(null);
  const [bnTranslations, setBnTranslations] = useState<TranslationData | null>(null);
  const [faTranslations, setFaTranslations] = useState<TranslationData | null>(null);
  const [source, setSource] = useState<'database' | 'maintenance' | 'unavailable'>('unavailable');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        if (await fetchIsContentMaintenanceMode()) {
          if (!cancelled) {
            setQuestions([]);
            setSource('maintenance');
            setReady(true);
          }
          return;
        }

        const res = await fetch('/api/questions/bank');
        if (res.status === 503) {
          const data = await res.json().catch(() => null);
          if (data?.error === 'content_maintenance') {
            if (!cancelled) {
              setQuestions([]);
              setSource('maintenance');
              setReady(true);
            }
            return;
          }
        }
        if (res.ok) {
          const data = await res.json();
          if (
            !cancelled &&
            Array.isArray(data.questions) &&
            data.questions.length === EXPECTED_PUBLISHED_COUNT &&
            data.source === 'database'
          ) {
            setQuestions(data.questions);
            setSource('database');
            if (data.urduByTopic) setUrTranslations(data.urduByTopic);
            if (data.romanianByTopic) setRoTranslations(data.romanianByTopic);
            if (data.polishByTopic) setPlTranslations(data.polishByTopic);
            if (data.portugueseByTopic) setPtTranslations(data.portugueseByTopic);
            if (data.bengaliByTopic) setBnTranslations(data.bengaliByTopic);
            if (data.persianByTopic) setFaTranslations(data.persianByTopic);
            setReady(true);
            return;
          }
        }
      } catch {
        // fall through to unavailable
      }

      if (!cancelled) {
        setQuestions([]);
        setSource('unavailable');
        setReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return {
    questions,
    urTranslations,
    roTranslations,
    plTranslations,
    ptTranslations,
    bnTranslations,
    faTranslations,
    source,
    ready,
  };
}
