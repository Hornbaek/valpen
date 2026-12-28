// Checks content/ against docs/FORMAT.md. Errors stop the build; unknown part ids only warn.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
const read = p => JSON.parse(readFileSync(p, 'utf8'));
const errors = [], warnings = [];
const versions = read('content/versions.json');
const vIds = new Set(versions.map(v => v.id));
const parts = {};
for (const v of versions) {
  const dir = `public/models/${v.id}`;
  if (v.model) {
    for (const f of ['model.glb', 'parts.json']) if (!existsSync(`${dir}/${f}`)) errors.push(`${v.id}: "model" is true but ${dir}/${f} is missing`);
    if (existsSync(`${dir}/parts.json`)) {
      const list = read(`${dir}/parts.json`);
      parts[v.id] = (Array.isArray(list) ? list : list.parts ?? Object.entries(list).map(([id, p]) => ({ id, ...p }))).map(p => p.id);
    }
  }
}
const STATUS = ['draft', 'sourced', 'verified'];
const seen = new Set();
const files = readdirSync('content/guides').filter(f => f.endsWith('.json'));
for (const f of files) {
  const err = m => errors.push(`${f}: ${m}`);
  let g; try { g = read(`content/guides/${f}`); } catch (e) { err(`not valid JSON (${e.message})`); continue; }
  if (g.id !== f.slice(0, -5)) err(`id "${g.id}" must match the file name`);
  if (seen.has(g.id)) err('duplicate id'); seen.add(g.id);
  for (const k of ['title', 'summary', 'system', 'status']) if (typeof g[k] !== 'string' || !g[k].trim()) err(`"${k}" is missing`);
  if (!STATUS.includes(g.status)) err(`status must be one of ${STATUS.join(', ')}`);
  if (!(g.difficulty >= 1 && g.difficulty <= 5)) err('difficulty must be 1 to 5');
  for (const k of ['versions', 'symptoms', 'steps', 'sources']) if (!Array.isArray(g[k]) || !g[k].length) { err(`"${k}" must be a list with at least one entry`); g[k] = []; }
  for (const v of g.versions) if (!vIds.has(v)) err(`unknown version "${v}"`);
  const src = new Set();
  for (const s of g.sources) {
    if (!s.id) err('a source has no id');
    if (src.has(s.id)) err(`source id "${s.id}" is used twice`); src.add(s.id);
    if (!s.title) err(`source ${s.id} has no title`);
    if (s.url ? !/^https?:\/\//.test(s.url) : !s.reference) err(`source ${s.id} needs a url, or a "reference" to a printed manual`);
  }
  g.steps.forEach((s, i) => {
    const at = `step ${i + 1}`;
    if (!s.title || !s.text) err(`${at} needs a title and text`);
    if (!s.sources?.length) err(`${at} cites no source`);
    for (const c of s.sources ?? []) if (!src.has(c)) err(`${at} cites unknown source "${c}"`);
    for (const p of s.specs ?? []) if (!src.has(p.source)) err(`${at}, "${p.label}" cites no known source`);
    for (const id of Object.values(s.parts ?? {}).flat())
      for (const v of g.versions) if (parts[v] && !parts[v].some(p => p === id || p.startsWith(id + '.'))) warnings.push(`${f}: ${at}: part "${id}" is not in the ${v} model`);
  });
}
for (const w of warnings) console.warn('warning', w);
for (const e of errors) console.error('error  ', e);
console.log(`${files.length} guides, ${versions.length} versions, ${errors.length} errors, ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);
