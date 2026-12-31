// Merge round-4 generated content batches into public/data/*.js and verify whole-bank rules.
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'public/data');
const loadCtx = files => { const ctx = { window: {} }; ctx.window = ctx; vm.createContext(ctx); for (const f of files) vm.runInContext(fs.readFileSync(path.join(DATA, f), 'utf8'), ctx); return ctx; };
const imp = async f => (await import('file://' + path.join(ROOT, 'tools/gen', f))).default;

/* ---- exams ---- */
const batchesA = [['core', 'exam-core.mjs'], ['marketing', 'exam-marketing.mjs'], ['finance', 'exam-finance.mjs']];
const batchesB = [['hospitality', 'exam-hospitality.mjs'], ['entrepreneurship', 'exam-entrepreneurship.mjs'], ['bma', 'exam-bma.mjs'], ['pfl', 'exam-pfl.mjs']];
for (const [file, batches] of [['exams-a.js', batchesA], ['exams-b.js', batchesB]]) {
  let src = fs.readFileSync(path.join(DATA, file), 'utf8');
  if (src.includes('/* round4-growth */')) { console.log(file, 'already merged'); continue; }
  let extra = '\n/* round4-growth */\n';
  for (const [cluster, bf] of batches) {
    const rows = await imp(bf);
    extra += 'add(' + JSON.stringify(cluster) + ', ' + JSON.stringify(cluster) + ', ' + JSON.stringify(rows) + ');\n';
  }
  const end = src.lastIndexOf('})();');
  if (end < 0) throw new Error('end marker missing in ' + file);
  src = src.slice(0, end) + extra + src.slice(end);
  fs.writeFileSync(path.join(DATA, file), src);
  console.log(file, 'merged', batches.map(b => b[0]).join(', '));
}

/* ---- roleplays ---- */
{
  const models = await imp('rp-models.mjs');
  const fresh = await imp('roleplays-new.mjs');
  const ctx = loadCtx(['roleplays.js']);
  const old = ctx.BP_ROLEPLAYS;
  const all = old.map(r => Object.assign({}, r, { models: models[r.id] || r.models }));
  fresh.forEach(r => all.push(r));
  fs.writeFileSync(path.join(DATA, 'roleplays.js'), 'window.BP_ROLEPLAYS = [\n' + all.map(r => JSON.stringify(r)).join(',\n') + '\n];\n');
  console.log('roleplays merged: total', all.length);
}

/* ---- projects ---- */
{
  const fresh = await imp('projects-new.mjs');
  const ctx = loadCtx(['projects.js']);
  const all = ctx.BP_PROJECTS.concat(fresh);
  fs.writeFileSync(path.join(DATA, 'projects.js'), 'window.BP_PROJECTS = [\n' + all.map(p => JSON.stringify(p)).join(',\n') + '\n];\n');
  console.log('projects merged: total', all.length);
}
