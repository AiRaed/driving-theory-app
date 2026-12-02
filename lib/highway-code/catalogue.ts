import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import type { HighwayCatalogue, HighwayXrefFile } from './types';

export function highwayCataloguePath(): string {
  return (
    process.env.HIGHWAY_CODE_CATALOGUE ||
    path.join(process.cwd(), 'data', 'highway-code', 'official.json')
  );
}

export function highwayXrefPath(): string {
  return (
    process.env.HIGHWAY_CODE_XREFS ||
    path.join(process.cwd(), 'data', 'highway-code', 'question-xrefs.json')
  );
}

export function readHighwayCatalogue(): HighwayCatalogue {
  const file = highwayCataloguePath();
  if (!existsSync(file)) throw new Error('Highway Code catalogue is missing.');
  const raw = JSON.parse(readFileSync(file, 'utf8')) as HighwayCatalogue;
  if (!raw || typeof raw !== 'object' || !raw.licence || !raw.rules) {
    throw new Error('Highway Code catalogue could not be read.');
  }
  return raw;
}

export function readHighwayXrefs(): HighwayXrefFile {
  const file = highwayXrefPath();
  if (!existsSync(file)) throw new Error('Highway Code question references are missing.');
  const raw = JSON.parse(readFileSync(file, 'utf8')) as HighwayXrefFile;
  if (!raw || !Array.isArray(raw.questions)) {
    throw new Error('Highway Code question references could not be read.');
  }
  return raw;
}
