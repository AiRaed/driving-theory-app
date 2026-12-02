/**
 * Local Highway Code admin overlay.
 * Official English stays in the GOV.UK catalogue. Arabic, the optional
 * GOV.UK link override, and publish status live here. This store never
 * talks to Supabase.
 */

import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { HighwayOverlayFile, HighwayRuleOverlay, HighwayRuleStatus } from './types';

export class HighwayStoreCorruptError extends Error {
  constructor() {
    super('Highway Code store could not be read. Refusing to replace it.');
    this.name = 'HighwayStoreCorruptError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export function highwayStorePath(): string {
  return (
    process.env.HIGHWAY_CODE_STORE ||
    path.join(process.cwd(), 'local-data', 'highway-code', 'store.json')
  );
}

function emptyOverlay(): HighwayOverlayFile {
  return { rules: {} };
}

export function readHighwayOverlay(): HighwayOverlayFile {
  const storePath = highwayStorePath();
  if (!existsSync(storePath)) return emptyOverlay();
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(storePath, 'utf8'));
  } catch {
    throw new HighwayStoreCorruptError();
  }
  if (!raw || typeof raw !== 'object' || !('rules' in raw) || typeof raw.rules !== 'object' || !raw.rules) {
    throw new HighwayStoreCorruptError();
  }
  return { rules: raw.rules as HighwayOverlayFile['rules'] };
}

export function writeHighwayOverlay(state: HighwayOverlayFile): void {
  const storePath = highwayStorePath();
  mkdirSync(path.dirname(storePath), { recursive: true });
  const temporary = `${storePath}.${process.pid}.tmp`;
  writeFileSync(temporary, JSON.stringify(state, null, 2) + '\n', 'utf8');
  renameSync(temporary, storePath);
}

export function overlayForRule(
  state: HighwayOverlayFile,
  id: string
): HighwayRuleOverlay {
  const row = state.rules[id];
  if (!row || (row.status !== 'draft' && row.status !== 'published')) {
    return { status: 'draft', translation_ar: '', updated_at: '' };
  }
  return {
    status: row.status,
    translation_ar: typeof row.translation_ar === 'string' ? row.translation_ar : '',
    source_url: typeof row.source_url === 'string' ? row.source_url : undefined,
    updated_at: typeof row.updated_at === 'string' ? row.updated_at : '',
  };
}

export function saveHighwayOverlayRule(
  id: string,
  patch: { status?: HighwayRuleStatus; translation_ar?: string; source_url?: string | null }
): HighwayRuleOverlay {
  const state = readHighwayOverlay();
  const current = overlayForRule(state, id);
  const next: HighwayRuleOverlay = {
    status: patch.status || current.status,
    translation_ar:
      patch.translation_ar === undefined ? current.translation_ar : patch.translation_ar.trim(),
    updated_at: new Date().toISOString(),
  };
  if (patch.source_url === null) {
    next.source_url = undefined;
  } else if (typeof patch.source_url === 'string' && patch.source_url.trim()) {
    next.source_url = patch.source_url.trim();
  } else if (current.source_url) {
    next.source_url = current.source_url;
  }
  state.rules[id] = next;
  writeHighwayOverlay(state);
  return next;
}
