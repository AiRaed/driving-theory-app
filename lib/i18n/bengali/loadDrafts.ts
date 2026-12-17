/**
 * Reads local Bengali drafts. Does not write Supabase or change English text.
 */

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type {
  BengaliHighwayDraftFile,
  BengaliKeywordDraftFile,
  BengaliQuestionDraftFile,
} from './types';

export const BENGALI_QUESTION_DRAFT_PATH = path.join(process.cwd(), 'data', 'bn-question-drafts.json');
export const BENGALI_KEYWORD_DRAFT_PATH = path.join(process.cwd(), 'data', 'bn-keyword-drafts.json');
export const BENGALI_HIGHWAY_DRAFT_PATH = path.join(process.cwd(), 'data', 'bn-highway-drafts.json');
export const BENGALI_GLOSSARY_PATH = path.join(process.cwd(), 'data', 'bn-glossary.json');

function readJson<T>(file: string): T | null {
  if (!existsSync(file)) return null;
  return JSON.parse(readFileSync(file, 'utf8')) as T;
}

export function loadBengaliQuestionDrafts(): BengaliQuestionDraftFile | null {
  return readJson<BengaliQuestionDraftFile>(BENGALI_QUESTION_DRAFT_PATH);
}

export function loadBengaliKeywordDrafts(): BengaliKeywordDraftFile | null {
  return readJson<BengaliKeywordDraftFile>(BENGALI_KEYWORD_DRAFT_PATH);
}

export function loadBengaliHighwayDrafts(): BengaliHighwayDraftFile | null {
  return readJson<BengaliHighwayDraftFile>(BENGALI_HIGHWAY_DRAFT_PATH);
}
