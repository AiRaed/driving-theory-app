/**
 * Reads local Portuguese drafts. Does not write Supabase or change English text.
 */

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type {
  PortugueseHighwayDraftFile,
  PortugueseKeywordDraftFile,
  PortugueseQuestionDraftFile,
} from './types';

export const PORTUGUESE_QUESTION_DRAFT_PATH = path.join(process.cwd(), 'data', 'pt-question-drafts.json');
export const PORTUGUESE_KEYWORD_DRAFT_PATH = path.join(process.cwd(), 'data', 'pt-keyword-drafts.json');
export const PORTUGUESE_HIGHWAY_DRAFT_PATH = path.join(process.cwd(), 'data', 'pt-highway-drafts.json');
export const PORTUGUESE_GLOSSARY_PATH = path.join(process.cwd(), 'data', 'pt-glossary.json');

function readJson<T>(file: string): T | null {
  if (!existsSync(file)) return null;
  return JSON.parse(readFileSync(file, 'utf8')) as T;
}

export function loadPortugueseQuestionDrafts(): PortugueseQuestionDraftFile | null {
  return readJson<PortugueseQuestionDraftFile>(PORTUGUESE_QUESTION_DRAFT_PATH);
}

export function loadPortugueseKeywordDrafts(): PortugueseKeywordDraftFile | null {
  return readJson<PortugueseKeywordDraftFile>(PORTUGUESE_KEYWORD_DRAFT_PATH);
}

export function loadPortugueseHighwayDrafts(): PortugueseHighwayDraftFile | null {
  return readJson<PortugueseHighwayDraftFile>(PORTUGUESE_HIGHWAY_DRAFT_PATH);
}
