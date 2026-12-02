/**
 * Import the Highway Code catalogue, Arabic overlay, and question associations.
 *
 * Default: dry run. Nothing is written.
 * After migration 0014 has been applied in the Supabase SQL editor:
 *   npm run seed:highway-code -- --apply --confirm-shared-supabase
 *
 * New rules are inserted as drafts. A later run does not wipe a saved Arabic
 * translation and does not change a rule an admin has already published.
 */

import fs from 'node:fs';
import path from 'node:path';
import { createServiceClient } from '../lib/admin/supabaseAdmin';
import { readHighwayCatalogue, readHighwayXrefs } from '../lib/highway-code/catalogue';
import { isMissingHighwayCodeTable } from '../lib/highway-code/errors';
import { licenceAllowsPublication } from '../lib/highway-code/publish';
import {
  buildHighwayCodeSeed,
  mergeHighwaySeedRule,
  type HighwaySeedWrite,
} from '../lib/highway-code/seedPlan';
import { readHighwayOverlay } from '../lib/highway-code/store';

function loadEnvLocal(cwd: string) {
  const envPath = path.join(cwd, '.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const splitAt = trimmed.indexOf('=');
    if (splitAt <= 0) continue;
    const key = trimmed.slice(0, splitAt).trim();
    let value = trimmed.slice(splitAt + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

function wantApply(argv: string[]): boolean {
  const apply = argv.includes('--apply');
  const confirm = argv.includes('--confirm-shared-supabase');
  if (apply && !confirm) {
    throw new Error(
      'Refusing to write. Re-run with --apply --confirm-shared-supabase after migration 0014 is applied.'
    );
  }
  if (confirm && !apply) {
    throw new Error('Pass --apply together with --confirm-shared-supabase.');
  }
  return apply;
}

function chunk<T>(rows: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let index = 0; index < rows.length; index += size) out.push(rows.slice(index, index + size));
  return out;
}

async function existingRules(client: ReturnType<typeof createServiceClient>) {
  const rows: {
    id: string;
    translation_ar: string;
    source_url: string;
    official_source_url: string;
    status: 'draft' | 'published';
    published_at: string | null;
  }[] = [];
  const pageSize = 1000;
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await client
      .from('highway_code_rules')
      .select('id,translation_ar,source_url,official_source_url,status,published_at')
      .range(from, from + pageSize - 1);
    if (error) {
      if (isMissingHighwayCodeTable(error)) {
        throw new Error('Highway Code tables are not migrated yet. Run supabase/migrations/0014_highway_code.sql first.');
      }
      throw new Error(error.message);
    }
    rows.push(...(data || []));
    if (!data || data.length < pageSize) break;
  }
  return rows;
}

async function questionIds(client: ReturnType<typeof createServiceClient>) {
  const ids = new Set<string>();
  const pageSize = 1000;
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await client.from('questions').select('id').range(from, from + pageSize - 1);
    if (error) throw new Error(error.message);
    (data || []).forEach((row) => ids.add(String(row.id)));
    if (!data || data.length < pageSize) break;
  }
  return ids;
}

async function main() {
  const apply = wantApply(process.argv.slice(2));
  const catalogue = readHighwayCatalogue();
  const xrefs = readHighwayXrefs();
  const overlay = readHighwayOverlay();
  const seed = buildHighwayCodeSeed({ catalogue, xrefs, overlay });
  if (!licenceAllowsPublication(seed.licence)) {
    throw new Error('The Highway Code licence check has not passed. Nothing was written.');
  }
  if (seed.rules.some((rule) => rule.status !== 'draft' || rule.published_at !== null)) {
    throw new Error('The seed plan tried to publish a rule. Nothing was written.');
  }

  const report = {
    ok: true,
    mode: apply ? 'apply' : 'dry-run',
    live_database_written: false,
    rules: seed.rules.length,
    rules_with_arabic: seed.rules.filter((rule) => rule.translation_ar.trim()).length,
    question_links: seed.links.length,
    question_refs: seed.refs.length,
    inserted_as_draft: seed.rules.length,
    published_by_seed: 0,
  };
  console.log(JSON.stringify(report, null, 2));
  if (!apply) {
    console.log('Dry run only. Run migration 0014 in the Supabase SQL editor, then re-run with --apply --confirm-shared-supabase.');
    return;
  }

  loadEnvLocal(process.cwd());
  const client = createServiceClient();
  const knownQuestions = await questionIds(client);
  const stored = await existingRules(client);
  const storedById = new Map(stored.map((row) => [row.id, row]));
  const writes: HighwaySeedWrite[] = seed.rules.map((rule) =>
    mergeHighwaySeedRule(storedById.get(rule.id) || null, rule)
  );
  const newlyPublished = writes.filter(
    (rule) => rule.status === 'published' && storedById.get(rule.id)?.status !== 'published'
  );
  if (newlyPublished.length > 0) {
    throw new Error('Refusing to publish rules from the seed.');
  }

  for (const group of chunk(writes, 100)) {
    const { error } = await client.from('highway_code_rules').upsert(group, { onConflict: 'id' });
    if (error) throw new Error(error.message);
  }

  const links = seed.links.filter((link) => knownQuestions.has(link.question_id));
  const skippedLinks = skippedQuestionIds(seed.links, knownQuestions);
  for (const group of chunk(links, 200)) {
    const { error } = await client.from('highway_code_question_links').upsert(group, {
      onConflict: 'rule_id,question_id',
      ignoreDuplicates: true,
    });
    if (error) throw new Error(error.message);
  }

  const now = new Date().toISOString();
  const refs = seed.refs
    .filter((ref) => knownQuestions.has(ref.question_id))
    .map((ref) => ({ ...ref, updated_at: now }));
  const skippedRefs = skippedQuestionIds(seed.refs, knownQuestions);
  for (const group of chunk(refs, 200)) {
    const { error } = await client.from('highway_code_question_refs').upsert(group, {
      onConflict: 'question_id',
    });
    if (error) throw new Error(error.message);
  }

  const { error: metaError } = await client.from('highway_code_meta').upsert(
    { id: 'default', licence: seed.licence, updated_at: now },
    { onConflict: 'id' }
  );
  if (metaError) throw new Error(metaError.message);

  console.log(
    JSON.stringify(
      {
        ok: true,
        live_database_written: true,
        rules_upserted: writes.length,
        links_upserted: links.length,
        refs_upserted: refs.length,
        published_by_seed: 0,
        skipped_link_count: seed.links.length - links.length,
        skipped_ref_count: seed.refs.length - refs.length,
        skipped_link_questions: skippedLinks,
        skipped_ref_questions: skippedRefs,
      },
      null,
      2
    )
  );
}

function skippedQuestionIds(rows: Array<{ question_id: string }>, known: Set<string>): string[] {
  const missing = new Set<string>();
  rows.forEach((row) => {
    const questionId = 'question_id' in row ? row.question_id : '';
    if (questionId && !known.has(questionId)) missing.add(questionId);
  });
  return Array.from(missing).sort().slice(0, 30);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
