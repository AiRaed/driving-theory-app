/**
 * Reads Cat B Book XRefs from the local DVSA workbook and copies the cited
 * Highway Code rules from GOV.UK. Does not publish rules and does not deploy.
 *
 * Run: npm run build:highway-code
 */

import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseCatBBookXrefs } from '../lib/highway-code/parseXrefs';
import {
  HIGHWAY_CODE_INDEX_URL,
  sectionUrlForRule,
} from '../lib/highway-code/sections';
import {
  HIGHWAY_CODE_ATTRIBUTION,
  OGL_V3_URL,
  type HighwayCatalogue,
  type HighwayLicence,
  type HighwayQuestionXref,
  type HighwayXrefFile,
  type OfficialHighwayRule,
} from '../lib/highway-code/types';

const WORKBOOK = path.join(process.cwd(), 'local-data', 'dvsa', 'Car (Cat B) QB Feb 2026.xlsx');
const OUT_DIR = path.join(process.cwd(), 'data', 'highway-code');

function decodeEntities(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, number) => String.fromCodePoint(Number(number)))
    .replace(/&#x([0-9a-f]+);/gi, (_, number) => String.fromCodePoint(parseInt(number, 16)));
}

function unzip(entry: string): string {
  return execFileSync('unzip', ['-p', WORKBOOK, entry], {
    encoding: 'utf8',
    maxBuffer: 80 * 1024 * 1024,
  });
}

function readSharedStrings(xml: string): string[] {
  const strings: string[] = [];
  xml.split(/<si[\s>]/).slice(1).forEach((block) => {
    const end = block.indexOf('</si>');
    const inner = end >= 0 ? block.slice(0, end) : block;
    const texts = Array.from(inner.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)).map((match) =>
      decodeEntities(match[1])
    );
    strings.push(texts.join(''));
  });
  return strings;
}

function cellText(attrs: string, inner: string, strings: string[]): string {
  const type = (attrs.match(/\bt="([^"]+)"/) || [])[1] || '';
  const value = (inner.match(/<v[^>]*>([\s\S]*?)<\/v>/) || [])[1] || '';
  if (type === 's') return strings[Number(value)] || '';
  if (type === 'inlineStr') {
    return decodeEntities(
      Array.from(inner.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g))
        .map((match) => match[1])
        .join('')
    );
  }
  return decodeEntities(value);
}

function readColumnW(): Map<string, string> {
  const strings = readSharedStrings(unzip('xl/sharedStrings.xml'));
  const sheet = unzip('xl/worksheets/sheet1.xml');
  const byRow = new Map<number, { item: string; xref: string }>();
  let headerRow = 0;
  const rowPattern = /<row\b[^>]*\br="(\d+)"[^>]*>([\s\S]*?)<\/row>/g;
  let rowMatch: RegExpExecArray | null;
  while ((rowMatch = rowPattern.exec(sheet))) {
    const rowNumber = Number(rowMatch[1]);
    const cells = rowMatch[2];
    let item = '';
    let xref = '';
    const cellPattern = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
    let cellMatch: RegExpExecArray | null;
    while ((cellMatch = cellPattern.exec(cells))) {
      const ref = (cellMatch[1].match(/\br="([A-Z]+)\d+"/) || [])[1] || '';
      const text = cellText(cellMatch[1], cellMatch[2] || '', strings).trim();
      if (ref === 'A') item = text;
      if (ref === 'W') xref = text;
    }
    if (xref === 'Cat B Book XRefs') headerRow = rowNumber;
    byRow.set(rowNumber, { item, xref });
  }
  if (!headerRow) {
    throw new Error('Column W header "Cat B Book XRefs" was not found.');
  }
  const result = new Map<string, string>();
  byRow.forEach((row, rowNumber) => {
    if (rowNumber <= headerRow || !row.item || !row.xref) return;
    if (!/^[A-Z]{2}\d+$/.test(row.item)) return;
    result.set(row.item, row.xref);
  });
  if (result.size < 700) {
    throw new Error(`Expected the February 2026 car question bank, found ${result.size} xref rows.`);
  }
  return result;
}

function htmlToText(fragment: string): string {
  let text = fragment.replace(/<script[\s\S]*?<\/script>/gi, '');
  text = text.replace(/<img\b[^>]*>/gi, '\n');
  text = text.replace(/<li\b[^>]*>/gi, '\n• ');
  text = text.replace(/<br\s*\/?>/gi, '\n');
  text = text.replace(/<\/t[dh]>/gi, ' ');
  text = text.replace(/<\/(p|div|ul|ol|h4|blockquote|tr|table)>/gi, '\n');
  text = text.replace(/<[^>]+>/g, '');
  text = decodeEntities(text).replace(/\u00a0/g, ' ');
  text = text
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter((line, index, lines) => {
      if (line === 'Back to top' || line === 'Print this page') return false;
      if (line !== '' && line === lines[index - 1]) return false;
      return line !== '' || lines[index - 1] !== '';
    })
    .join('\n')
    .trim();
  return text;
}

function extractRules(html: string, pageUrl: string): OfficialHighwayRule[] {
  const headings = Array.from(html.matchAll(/<h3\b[^>]*\bid="(rule[^"]+)"[^>]*>([\s\S]*?)<\/h3>/gi));
  return headings.flatMap((heading) => {
    const anchor = heading[1];
    const title = htmlToText(heading[2]).replace(/\s+/g, ' ').trim();
    const idMatch = anchor.match(/^ruleh(\d+)$/i) || anchor.match(/^rule(\d+)$/i);
    if (!idMatch) return [];
    const id = anchor.toLowerCase().startsWith('ruleh') ? `H${Number(idMatch[1])}` : String(Number(idMatch[1]));
    const after = html.slice((heading.index || 0) + heading[0].length);
    const next = after.search(/<h[23]\b/i);
    const fragment = next >= 0 ? after.slice(0, next) : after;
    const footer = fragment.search(/<footer\b|Government Digital Service/i);
    const body = htmlToText(footer >= 0 ? fragment.slice(0, footer) : fragment);
    if (!body || body.includes('Cookies on GOV.UK')) return [];
    return [
      {
        id,
        title: title || `Rule ${id}`,
        text_en: body,
        source_url: `${pageUrl}#${anchor}`,
        source_anchor: anchor,
        section_url: pageUrl,
        licence_exception: false,
      },
    ];
  });
}

function footerStatement(html: string): string {
  const text = htmlToText(html);
  const match = text.match(/All content is available under the Open Government Licence v3\.0,\s*except where otherwise stated/i);
  return match ? match[0].replace(/\s+/g, ' ') : '';
}

function mainContentExceptions(html: string): string[] {
  const cut = html.search(/<footer\b/i);
  const main = htmlToText(cut >= 0 ? html.slice(0, cut) : html).toLowerCase();
  return [
    'all rights reserved',
    'not covered by the open government licence',
    'may not be reproduced',
  ].filter((phrase) => main.includes(phrase));
}

async function fetchPage(url: string): Promise<string> {
  const response = await fetch(url, {
    headers: { 'user-agent': 'LingoTheory (Open Government Licence attribution check)' },
  });
  if (!response.ok) throw new Error(`GOV.UK returned ${response.status} for ${url}`);
  return response.text();
}

async function main(): Promise<void> {
  const cells = readColumnW();
  const needed = new Set<string>();
  const parsed: HighwayQuestionXref[] = [];
  cells.forEach((raw, questionId) => {
    if (!/HC/i.test(raw)) return;
    const xref = parseCatBBookXrefs(raw);
    if (xref.rules.length === 0 && xref.pages.length === 0 && xref.unresolved.length === 0) return;
    xref.rules.forEach((id) => needed.add(id));
    parsed.push({
      question_id: questionId,
      raw,
      rules: xref.rules,
      pages: xref.pages,
      unresolved: xref.unresolved,
      missing_on_govuk: [],
    });
  });

  const pages = new Set<string>();
  needed.forEach((id) => {
    const url = sectionUrlForRule(id);
    if (url) pages.add(url);
  });

  const indexHtml = await fetchPage(HIGHWAY_CODE_INDEX_URL);
  const statement = footerStatement(indexHtml);
  if (!statement) {
    throw new Error('GOV.UK did not state the Open Government Licence v3.0. Refusing to store rule text.');
  }
  let translationAllowed = false;
  let licencePageNote = '';
  try {
    const licenceHtml = await fetchPage(OGL_V3_URL);
    const licenceText = htmlToText(licenceHtml).toLowerCase();
    translationAllowed =
      licenceText.includes('adapt') &&
      (licenceText.includes('open government licence') || licenceText.includes('ogl'));
    if (!translationAllowed) {
      licencePageNote = 'The Open Government Licence page did not confirm that adaptation, including translation, is allowed.';
    }
  } catch {
    licencePageNote = 'The Open Government Licence page could not be read, so publishing stays off.';
  }

  const found = new Map<string, OfficialHighwayRule>();
  const exceptionNotes: string[] = [];
  for (const pageUrl of Array.from(pages)) {
    const html = await fetchPage(pageUrl);
    const pageStatement = footerStatement(html);
    if (!pageStatement) {
      throw new Error(`No Open Government Licence statement on ${pageUrl}`);
    }
    const exceptions = mainContentExceptions(html);
    exceptions.forEach((note) => exceptionNotes.push(`${pageUrl}: ${note}`));
    extractRules(html, pageUrl).forEach((rule) => {
      if (!needed.has(rule.id) || found.has(rule.id)) return;
      found.set(rule.id, { ...rule, licence_exception: exceptions.length > 0 });
    });
  }

  const rule159 = found.get('159');
  if (!rule159 || !rule159.text_en.includes('Before moving off you should')) {
    throw new Error('Rule 159 did not match the official GOV.UK text. Refusing to store a bad extract.');
  }

  parsed.forEach((question) => {
    question.missing_on_govuk = question.rules.filter((id) => !found.has(id) || !sectionUrlForRule(id));
  });
  parsed.sort((a, b) => a.question_id.localeCompare(b.question_id));

  const rules: Record<string, OfficialHighwayRule> = {};
  Array.from(found.keys())
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    .forEach((id) => {
      rules[id] = found.get(id)!;
    });

  const licence: HighwayLicence = {
    name: 'Open Government Licence v3.0',
    url: OGL_V3_URL,
    source_page: HIGHWAY_CODE_INDEX_URL,
    statement,
    attribution: HIGHWAY_CODE_ATTRIBUTION,
    checked_at: new Date().toISOString(),
    translation_allowed: translationAllowed && exceptionNotes.length === 0,
    exceptions_found: exceptionNotes.length > 0,
    exception_notes: exceptionNotes,
    notes: [
      'Text was copied from the GOV.UK Highway Code pages, not from the printed Highway Code book. Printed page numbers in the DVSA workbook are stored as pages and are not given rule links. Rules stay unpublished until an admin publishes them. Arabic translations must be labelled as translations and must not replace the English text.',
      licencePageNote,
    ]
      .filter(Boolean)
      .join(' '),
  };

  const catalogue: HighwayCatalogue = {
    fetched_at: licence.checked_at,
    licence,
    rules,
  };
  const xrefFile: HighwayXrefFile = {
    source: {
      workbook: 'Car (Cat B) QB Feb 2026.xlsx',
      column: 'Cat B Book XRefs',
      column_letter: 'W',
    },
    questions: parsed,
  };

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(path.join(OUT_DIR, 'official.json'), JSON.stringify(catalogue, null, 2) + '\n');
  writeFileSync(path.join(OUT_DIR, 'question-xrefs.json'), JSON.stringify(xrefFile, null, 2) + '\n');

  const withRules = parsed.filter((question) => question.rules.length > 0).length;
  const pageOnly = parsed.filter((question) => question.rules.length === 0 && question.pages.length > 0).length;
  const missing = parsed.filter((question) => question.missing_on_govuk.length > 0).length;
  console.log(
    JSON.stringify(
      {
        questions_with_hc: parsed.length,
        questions_with_rules: withRules,
        page_only: pageOnly,
        official_rules: Object.keys(rules).length,
        missing_questions: missing,
        translation_allowed: licence.translation_allowed,
        exceptions: exceptionNotes,
      },
      null,
      2
    )
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
