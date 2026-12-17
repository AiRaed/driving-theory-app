/**
 * Reads local Urdu drafts. Does not write Supabase or change English text.
 */

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type { UrduHighwayDraftFile, UrduKeywordDraftFile, UrduQuestionDraftFile } from './types';

export const URDU_QUESTION_DRAFT_PATH = path.join(process.cwd(), 'data', 'ur-question-drafts.json');
export const URDU_KEYWORD_DRAFT_PATH = path.join(process.cwd(), 'data', 'ur-keyword-drafts.json');
export const URDU_HIGHWAY_DRAFT_PATH = path.join(process.cwd(), 'data', 'ur-highway-drafts.json');
export const URDU_GLOSSARY_PATH = path.join(process.cwd(), 'data', 'ur-glossary.json');

function readJson<T>(file: string): T | null {
  if (!existsSync(file)) return null;
  return JSON.parse(readFileSync(file, 'utf8')) as T;
}

export function loadUrduQuestionDrafts(): UrduQuestionDraftFile | null {
  return readJson<UrduQuestionDraftFile>(URDU_QUESTION_DRAFT_PATH);
}

export function loadUrduKeywordDrafts(): UrduKeywordDraftFile | null {
  return readJson<UrduKeywordDraftFile>(URDU_KEYWORD_DRAFT_PATH);
}

export function loadUrduHighwayDrafts(): UrduHighwayDraftFile | null {
  return readJson<UrduHighwayDraftFile>(URDU_HIGHWAY_DRAFT_PATH);
}
