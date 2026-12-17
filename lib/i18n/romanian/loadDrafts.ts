/**
 * Reads local Romanian drafts. Does not write Supabase or change English text.
 */

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type {
  RomanianHighwayDraftFile,
  RomanianKeywordDraftFile,
  RomanianQuestionDraftFile,
} from './types';

export const ROMANIAN_QUESTION_DRAFT_PATH = path.join(process.cwd(), 'data', 'ro-question-drafts.json');
export const ROMANIAN_KEYWORD_DRAFT_PATH = path.join(process.cwd(), 'data', 'ro-keyword-drafts.json');
export const ROMANIAN_HIGHWAY_DRAFT_PATH = path.join(process.cwd(), 'data', 'ro-highway-drafts.json');
export const ROMANIAN_GLOSSARY_PATH = path.join(process.cwd(), 'data', 'ro-glossary.json');

function readJson<T>(file: string): T | null {
  if (!existsSync(file)) return null;
  return JSON.parse(readFileSync(file, 'utf8')) as T;
}

export function loadRomanianQuestionDrafts(): RomanianQuestionDraftFile | null {
  return readJson<RomanianQuestionDraftFile>(ROMANIAN_QUESTION_DRAFT_PATH);
}

export function loadRomanianKeywordDrafts(): RomanianKeywordDraftFile | null {
  return readJson<RomanianKeywordDraftFile>(ROMANIAN_KEYWORD_DRAFT_PATH);
}

export function loadRomanianHighwayDrafts(): RomanianHighwayDraftFile | null {
  return readJson<RomanianHighwayDraftFile>(ROMANIAN_HIGHWAY_DRAFT_PATH);
}
