/**
 * Which published Keyword Cards belong on a question.
 * A card stays only when its term, or an approved alias for that same term,
 * appears in the English question or any English answer option.
 * A shorter term is dropped when a longer different term fully contains it,
 * so "carriageway" is not shown inside "dual carriageway".
 * The official explanation and editorial inferences are not searched.
 * Arabic display text is not searched: both languages use the English wording.
 */

import { approvedAliasesForTerm } from './approvedAliases';
import { KEYWORD_LEXICON } from './draftLexicon';
import { normalizeMatchText, phraseRegex } from './matchKeywordDrafts';
import { canonicalKeywordTerm, normalizeKeywordTerm } from './rules';

export type KeywordVisibilityCard = {
  term_en: string;
  aliases?: readonly string[] | null;
};

type Phrase = {
  term: string;
  regex: RegExp;
};

type Hit = {
  term: string;
  start: number;
  end: number;
};

let lexiconPhrases: Phrase[] | null = null;

function compiledLexicon(): Phrase[] {
  if (lexiconPhrases) return lexiconPhrases;
  const rows: Phrase[] = [];
  const seen = new Set<string>();
  for (const entry of KEYWORD_LEXICON) {
    const term = normalizeKeywordTerm(entry.term_en);
    const aliases = [
      canonicalKeywordTerm(entry.term_en),
      ...approvedAliasesForTerm(entry.term_en),
    ];
    for (const alias of aliases) {
      const phrase = canonicalKeywordTerm(alias);
      const key = `${term}\n${normalizeKeywordTerm(phrase)}`;
      if (!phrase || seen.has(key)) continue;
      seen.add(key);
      rows.push({ term, regex: phraseRegex(phrase) });
    }
  }
  lexiconPhrases = rows;
  return rows;
}

function extraPhrases(cards: readonly KeywordVisibilityCard[]): Phrase[] {
  const known = new Set(compiledLexicon().map((phrase) => phrase.term));
  const rows: Phrase[] = [];
  const seen = new Set<string>();
  for (const card of cards) {
    const term = normalizeKeywordTerm(card.term_en);
    if (!term || known.has(term)) continue;
    const aliases = [card.term_en, ...(card.aliases || [])];
    for (const alias of aliases) {
      const phrase = canonicalKeywordTerm(String(alias || ''));
      const key = `${term}\n${normalizeKeywordTerm(phrase)}`;
      if (!phrase || seen.has(key)) continue;
      seen.add(key);
      rows.push({ term, regex: phraseRegex(phrase) });
    }
  }
  return rows;
}

function hitsForField(field: string, extra: readonly Phrase[]): Hit[] {
  const text = normalizeMatchText(field);
  if (!text.trim()) return [];
  const hits: Hit[] = [];
  const scan = (phrase: Phrase) => {
    phrase.regex.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = phrase.regex.exec(text))) {
      if (!match[0]) break;
      hits.push({
        term: phrase.term,
        start: match.index,
        end: match.index + match[0].length,
      });
    }
  };
  for (const phrase of compiledLexicon()) scan(phrase);
  for (const phrase of extra) scan(phrase);
  const ordered = hits.sort(
    (a, b) => b.end - b.start - (a.end - a.start) || a.start - b.start
  );
  const kept: Hit[] = [];
  for (const hit of ordered) {
    const nested = kept.some(
      (accepted) =>
        accepted.term !== hit.term &&
        accepted.start <= hit.start &&
        accepted.end >= hit.end &&
        accepted.end - accepted.start > hit.end - hit.start
    );
    if (!nested) kept.push(hit);
  }
  return kept;
}

const termCache = new Map<string, Set<string>>();
const TERM_CACHE_LIMIT = 80;

function rememberTerms(key: string, terms: Set<string>) {
  if (termCache.has(key)) termCache.delete(key);
  termCache.set(key, terms);
  while (termCache.size > TERM_CACHE_LIMIT) {
    const oldest = termCache.keys().next().value;
    if (!oldest) break;
    termCache.delete(oldest);
  }
}

export function visibleKeywordTerms(
  prompt: string,
  options: readonly string[],
  cards: readonly KeywordVisibilityCard[] = []
): Set<string> {
  const extra = extraPhrases(cards);
  const key = `${prompt}\n${options.join('\n')}\n--\n${extra
    .map((phrase) => `${phrase.term}:${phrase.regex.source}`)
    .join('|')}`;
  const cached = termCache.get(key);
  if (cached) return cached;
  const visible = new Set<string>();
  for (const field of [prompt, ...options]) {
    for (const hit of hitsForField(field, extra)) visible.add(hit.term);
  }
  rememberTerms(key, visible);
  return visible;
}

export function keywordLinkDecision(
  term: string,
  prompt: string,
  options: readonly string[]
): 'keep' | 'nested' | 'absent' {
  const key = normalizeKeywordTerm(term);
  if (!key) return 'absent';
  if (visibleKeywordTerms(prompt, options).has(key)) return 'keep';
  const own = compiledLexicon().filter((phrase) => phrase.term === key);
  const fields = [prompt, ...options];
  for (const field of fields) {
    const text = normalizeMatchText(field);
    if (!text.trim()) continue;
    for (const phrase of own) {
      phrase.regex.lastIndex = 0;
      if (phrase.regex.test(text)) return 'nested';
    }
  }
  return 'absent';
}

export function keywordsVisibleForQuestion<T extends KeywordVisibilityCard>(
  cards: readonly T[],
  prompt: string,
  options: readonly string[]
): T[] {
  const visible = visibleKeywordTerms(prompt, options, cards);
  return cards.filter((card) => visible.has(normalizeKeywordTerm(card.term_en)));
}
