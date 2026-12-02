/**
 * Parses DVSA column W, "Cat B Book XRefs".
 * Only Highway Code rule numbers already written in the cell are returned.
 * Printed page numbers, DES and KYTS references are kept apart and never
 * turned into rule numbers.
 */

export interface ParsedBookXrefs {
  raw: string;
  rules: string[];
  pages: string[];
  otherBooks: string[];
  unresolved: string[];
}

type BookMode = 'des' | 'kyts' | 'hc-rule' | 'hc-page' | null;

const RANGE_SEPARATOR = /[–—−-]/;

function unique(values: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  values.forEach((value) => {
    if (seen.has(value)) return;
    seen.add(value);
    result.push(value);
  });
  return result;
}

function expandNumericRange(start: string, end: string): string[] | null {
  if (!/^\d+$/.test(start) || !/^\d+$/.test(end)) return null;
  const from = Number(start);
  const to = Number(end);
  if (!Number.isInteger(from) || !Number.isInteger(to)) return null;
  if (to < from || to - from > 20) return null;
  const rules: string[] = [];
  for (let rule = from; rule <= to; rule += 1) rules.push(String(rule));
  return rules;
}

function parseRuleValue(value: string): string[] | null {
  const token = value.trim().replace(/[.;]+$/, '');
  if (/^H\d+$/i.test(token)) return [token.toUpperCase()];
  const parts = token.split(RANGE_SEPARATOR).map((part) => part.trim());
  if (parts.length === 2) return expandNumericRange(parts[0], parts[1]);
  if (/^\d+$/.test(token)) return [String(Number(token))];
  return null;
}

function parsePageValue(value: string): string[] | null {
  const token = value.trim().replace(/[.;]+$/, '');
  const parts = token.split(RANGE_SEPARATOR).map((part) => part.trim());
  if (parts.length === 2) return expandNumericRange(parts[0], parts[1]);
  if (/^\d+$/.test(token)) return [String(Number(token))];
  return null;
}

export function parseCatBBookXrefs(raw: string): ParsedBookXrefs {
  const result: ParsedBookXrefs = {
    raw: String(raw || ''),
    rules: [],
    pages: [],
    otherBooks: [],
    unresolved: [],
  };
  let mode: BookMode = null;

  String(raw || '')
    .split(',')
    .forEach((original) => {
      const source = original.trim();
      if (!source) return;
      let token = source;
      let book: 'DES' | 'KYTS' | 'HC' | null = null;
      const bookMatch = token.match(/^(DES|KYTS|HC)\b\s*(.*)$/i);
      if (bookMatch) {
        book = bookMatch[1].toUpperCase() as 'DES' | 'KYTS' | 'HC';
        token = bookMatch[2].trim();
        if (book === 'DES') mode = 'des';
        else if (book === 'KYTS') mode = 'kyts';
        else mode = null;
      }

      if (!token) {
        result.unresolved.push(source);
        return;
      }

      const kindMatch = token.match(/^([rps])\s*(.*)$/i);
      if (kindMatch) {
        const kind = kindMatch[1].toLowerCase();
        token = kindMatch[2].trim();
        if (kind === 'r') mode = 'hc-rule';
        else if (kind === 's') mode = 'des';
        else mode = mode === 'kyts' || book === 'KYTS' ? 'kyts' : 'hc-page';
      } else if (book === 'HC') {
        result.unresolved.push(source);
        mode = null;
        return;
      }

      if (!token) {
        result.unresolved.push(source);
        return;
      }

      if (mode === 'des' || mode === 'kyts') {
        result.otherBooks.push(source);
        return;
      }
      if (mode === 'hc-page') {
        const pages = parsePageValue(token);
        if (!pages) result.unresolved.push(source);
        else result.pages.push(...pages);
        return;
      }
      if (mode === 'hc-rule') {
        const rules = parseRuleValue(token);
        if (!rules) result.unresolved.push(source);
        else result.rules.push(...rules);
        return;
      }
      result.unresolved.push(source);
    });

  result.rules = unique(result.rules);
  result.pages = unique(result.pages);
  result.otherBooks = unique(result.otherBooks);
  result.unresolved = unique(result.unresolved);
  return result;
}
