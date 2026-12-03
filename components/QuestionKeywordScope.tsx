'use client';

import { createContext, useContext, useMemo } from 'react';

export type KeywordMatchScope = {
  questionId: string;
  promptEn: string;
  optionText: readonly string[];
};

const KeywordMatchContext = createContext<KeywordMatchScope | null>(null);

/**
 * English question and answer text for the question currently on screen.
 * Keyword Cards match this text in every language. Changing questionId
 * drops the previous question's keyword list.
 */
export default function QuestionKeywordScope({
  questionId,
  promptEn,
  optionText,
  children,
}: KeywordMatchScope & { children: React.ReactNode }) {
  const optionKey = JSON.stringify(optionText.map((option) => String(option || '')));
  const value = useMemo(
    () => ({
      questionId,
      promptEn,
      optionText: JSON.parse(optionKey) as string[],
    }),
    [questionId, promptEn, optionKey]
  );
  return <KeywordMatchContext.Provider value={value}>{children}</KeywordMatchContext.Provider>;
}

export function useKeywordMatchScope(): KeywordMatchScope | null {
  return useContext(KeywordMatchContext);
}
