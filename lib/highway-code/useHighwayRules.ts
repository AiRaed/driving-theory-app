'use client';

import { useEffect, useState } from 'react';
import type { LearnerHighwayRule } from './types';

export function usePublishedHighwayRules(questionId: string): LearnerHighwayRule[] {
  const [rules, setRules] = useState<LearnerHighwayRule[]>([]);
  const [loadedFor, setLoadedFor] = useState('');

  useEffect(() => {
    let cancelled = false;
    const id = questionId.trim();
    if (!id) return undefined;
    fetch(`/api/highway-code/for-question?question_id=${encodeURIComponent(id)}`, {
      cache: 'no-store',
    })
      .then((response) => response.json())
      .then((body) => {
        if (cancelled) return;
        setRules(Array.isArray(body.rules) ? body.rules : []);
        setLoadedFor(id);
      })
      .catch(() => {
        if (cancelled) return;
        setRules([]);
        setLoadedFor(id);
      });
    return () => {
      cancelled = true;
    };
  }, [questionId]);

  if (loadedFor !== questionId.trim()) return [];
  return rules;
}
