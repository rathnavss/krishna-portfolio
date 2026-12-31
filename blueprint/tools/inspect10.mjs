import fs from 'fs'; import vm from 'vm';
const ctx = vm.createContext({ console }); ctx.window = ctx; const window = ctx;
for (const f of ['events.js','projects.js','roleplays.js']) vm.runInContext(fs.readFileSync('public/data/' + f, 'utf8'), ctx, { filename: f });
const E=window.BP_EVENTS,R=window.BP_ROLEPLAYS,P=window.BP_PROJECTS;
for(const e of E) console.log([e.code,e.cluster,e.kind,e.team,'|',e.name,'|',e.exam].join(' '));
console.log('--- RP');
for(const r of R) console.log(r.id, r.cluster, r.type, '|', r.event, '|', r.title, '| PIs', r.indicators.length, '| Q', r.questions.length);
console.log('--- P');
P.forEach((p,i)=>console.log(i,p.cluster,p.type,'|',p.title,'| sections',p.sections.length,'checks',p.checks.length));
