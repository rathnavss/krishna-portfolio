import fs from 'fs'; import vm from 'vm';
const ctx = vm.createContext({ console }); ctx.window = ctx; const window = ctx;
for (const f of ['roleplays.js','projects.js','events.js','cards-core.js','cards-marketing.js','cards-pfl.js']) vm.runInContext(fs.readFileSync('public/data/' + f, 'utf8'), ctx, { filename: f });
const R=window.BP_ROLEPLAYS, P=window.BP_PROJECTS, C=window.BP_CARDS;
for (const id of ['rp1','rp13','rp19']) { const r=R.find(x=>x.id===id); console.log(id, JSON.stringify({questions:r.questions, models:r.models.map(m=>m.slice(0,160)), tip:r.tip.slice(0,140), judgeNote:(r.judgeNote||'').slice(0,200), indicators:r.indicators})); }
console.log('project', JSON.stringify(P[0]).slice(0,900));
console.log('cards pfl sample', JSON.stringify(C.pfl.slice(0,2)), JSON.stringify(C.marketing.slice(0,1)));
