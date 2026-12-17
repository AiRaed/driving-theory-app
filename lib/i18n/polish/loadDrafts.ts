/**
 * Reads local Polish drafts. Does not write Supabase or change English text.
 */

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type {
  PolishHighwayDraftFile,
  PolishKeywordDraftFile,
  PolishQuestionDraftFile,
} from './types';

export const POLISH_QUESTION_DRAFT_PATH = path.join(process.cwd(), 'data', 'pl-question-drafts.json');
export const POLISH_KEYWORD_DRAFT_PATH = path.join(process.cwd(), 'data', 'pl-keyword-drafts.json');
export const POLISH_HIGHWAY_DRAFT_PATH = path.join(process.cwd(), 'data', 'pl-highway-drafts.json');
export const POLISH_GLOSSARY_PATH = path.join(process.cwd(), 'data', 'pl-glossary.json');

function readJson<T>(file: string): T | null {
  if (!existsSync(file)) return null;
  return JSON.parse(readFileSync(file, 'utf8')) as T;
}

export function loadPolishQuestionDrafts(): PolishQuestionDraftFile | null {
  return readJson<PolishQuestionDraftFile>(POLISH_QUESTION_DRAFT_PATH);
}

export function loadPolishKeywordDrafts(): PolishKeywordDraftFile | null {
  return readJson<PolishKeywordDraftFile>(POLISH_KEYWORD_DRAFT_PATH);
}

export function loadPolishHighwayDrafts(): PolishHighwayDraftFile | null {
  return readJson<PolishHighwayDraftFile>(POLISH_HIGHWAY_DRAFT_PATH);
}
