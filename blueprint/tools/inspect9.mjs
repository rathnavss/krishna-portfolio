import fs from 'fs'; import vm from 'vm';
const ctx = vm.createContext({ console }); ctx.window = ctx; const window = ctx;
for (const f of ['events.js','cards-core.js','cards-marketing.js','cards-finance.js','cards-hospitality.js','cards-entrepreneurship.js','cards-bma.js','cards-pfl.js','projects.js','roleplays.js','tips.js','exams-a.js','exams-b.js']) {
  vm.runInContext(fs.readFileSync('public/data/' + f, 'utf8'), ctx, { filename: f });
}
const E = window.BP_EVENTS, K = window.BP_BLUEPRINT, C = window.BP_CARDS, P = window.BP_PROJECTS, R = window.BP_ROLEPLAYS, EX = window.BP_EXAMS;
console.log('events by kind', E.reduce((a,e)=>{a[e.kind]=(a[e.kind]||0)+1;return a;},{}));
console.log('events kinds with exam', E.filter(e=>e.exam).length, 'exam values', [...new Set(E.map(e=>e.exam))]);
console.log('RP events unique:', [...new Set(R.map(r=>r.event))].join(' | '));
console.log('RP per cluster', R.reduce((a,r)=>{a[r.cluster]=(a[r.cluster]||0)+1;return a;},{}));
console.log('Projects:', P.map((p,i)=>i+':'+p.title+' ['+p.cluster+'] '+p.type).join('\n'));
console.log('RP indicators sample', R[0].indicators, R[20]&&R[20].indicators);
console.log('EX keys', Object.keys(EX), Object.keys(EX).map(k=>k+':'+EX[k].length).join(' '));
console.log('EX item', JSON.stringify(EX[Object.keys(EX)[0]][0]).slice(0,500));
console.log('K structure sample marketing', JSON.stringify(K.marketing).slice(0,500));
console.log('event fields sample written', JSON.stringify(E.find(e=>e.kind==='Written project')).slice(0,800));
console.log('event fields sample online', JSON.stringify(E.find(e=>e.kind==='Online challenge')).slice(0,600));
console.log('roleplay events mapping codes?', R.map(r=>r.id+':'+r.event+':'+r.cluster).join(' | ').slice(0,2000));
