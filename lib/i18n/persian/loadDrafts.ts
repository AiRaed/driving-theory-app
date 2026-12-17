/**
 * Reads local Persian drafts. Does not write Supabase or change English text.
 */

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type {
  PersianHighwayDraftFile,
  PersianKeywordDraftFile,
  PersianQuestionDraftFile,
} from './types';

export const PERSIAN_QUESTION_DRAFT_PATH = path.join(process.cwd(), 'data', 'fa-question-drafts.json');
export const PERSIAN_KEYWORD_DRAFT_PATH = path.join(process.cwd(), 'data', 'fa-keyword-drafts.json');
export const PERSIAN_HIGHWAY_DRAFT_PATH = path.join(process.cwd(), 'data', 'fa-highway-drafts.json');
export const PERSIAN_GLOSSARY_PATH = path.join(process.cwd(), 'data', 'fa-glossary.json');

function readJson<T>(file: string): T | null {
  if (!existsSync(file)) return null;
  return JSON.parse(readFileSync(file, 'utf8')) as T;
}

export function loadPersianQuestionDrafts(): PersianQuestionDraftFile | null {
  return readJson<PersianQuestionDraftFile>(PERSIAN_QUESTION_DRAFT_PATH);
}

export function loadPersianKeywordDrafts(): PersianKeywordDraftFile | null {
  return readJson<PersianKeywordDraftFile>(PERSIAN_KEYWORD_DRAFT_PATH);
}

export function loadPersianHighwayDrafts(): PersianHighwayDraftFile | null {
  return readJson<PersianHighwayDraftFile>(PERSIAN_HIGHWAY_DRAFT_PATH);
}
