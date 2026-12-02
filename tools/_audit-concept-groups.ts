/**
 * Local audit helper. Prints grouping coverage and stems from gitignored V2 bank.
 * Do not commit licensed stems. Do not write to Supabase.
 */
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { loadBundledRecommendations } from '../lib/learning-cards/recommendations';
import {
  groupRecommendations,
  loadLocalQuestionHints,
  conceptFromRecommendation,
} from '../lib/content-production/concepts';

const root = path.join(__dirname, '..');
const recs = loadBundledRecommendations();
const hints = loadLocalQuestionHints();
const groups = groupRecommendations(recs, hints);
const bankPath = path.join(root, 'local-data/dvsa/staging/questions.v2.json');
const bank = existsSync(bankPath) ? JSON.parse(readFileSync(bankPath, 'utf8')) : { questions: [] };

type BankQ = {
  id: string;
  promptEn?: string;
  explanationEn?: string;
  topic?: string;
  options?: Array<{ en?: string; correct?: boolean }>;
};

const byId = new Map<string, BankQ>(
  ((bank.questions || []) as BankQ[]).map((q) => [q.id, q])
);
const recById = new Map(recs.map((r) => [r.question_id, r]));

function correctOf(q: BankQ | undefined): string {
  return (q?.options || []).find((o) => o.correct)?.en || '';
}

const rows = groups
  .map((g) => ({
    n: g.question_ids.length,
    key: g.concept_key,
    title: g.title,
    classification: g.classification,
    priority: g.priority,
    format: g.suggested_format,
    ids: g.question_ids,
  }))
  .sort((a, b) => b.n - a.n || a.key.localeCompare(b.key));

if (process.argv.includes('--signs')) {
  const leftover =
    groups.find((g) => g.slug === 'other-traffic-sign-meaning')?.question_ids || [];
  for (const id of leftover) {
    const q = byId.get(id);
    console.log(`${id}\t${correctOf(q).replace(/\s+/g, ' ').slice(0, 90)}`);
    console.log(`    ${String(q?.explanationEn || '').replace(/\s+/g, ' ').slice(0, 160)}`);
  }
  process.exit(0);
}

if (process.argv.includes('--ids')) {
  const ids = process.argv.filter((a) => /^[A-Z]{2}\d+$/.test(a));
  for (const id of ids) {
    const q = byId.get(id);
    const rec = recById.get(id);
    const fam = rec ? conceptFromRecommendation(rec, hints[id]) : { slug: 'missing' };
    console.log(`${id} | ${fam.slug} | ${String(q?.promptEn || '').replace(/\s+/g, ' ').slice(0, 110)}`);
    console.log(`    ans: ${correctOf(q).slice(0, 90)}`);
  }
  process.exit(0);
}

console.log(JSON.stringify({ groups: groups.length, recs: recs.length, max: rows[0]?.n }, null, 2));
for (const r of rows) {
  console.log('\n================================================================================');
  console.log(`${r.n}  ${r.priority}  ${r.classification}  ${r.format}`);
  console.log(r.key);
  console.log(r.title);
  for (const id of r.ids) {
    const q = byId.get(id);
    console.log(`  ${id}  ${String(q?.promptEn || '').replace(/\s+/g, ' ').slice(0, 140)}`);
  }
}
