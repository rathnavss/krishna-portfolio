import fs from 'fs'; import vm from 'vm';
const ctx = vm.createContext({ console }); ctx.window = ctx; const window = ctx;
for (const f of ['events.js', 'cards-core.js', 'cards-marketing.js', 'projects.js', 'roleplays.js', 'tips.js']) {
  vm.runInContext(fs.readFileSync('public/data/' + f, 'utf8'), ctx, { filename: f });
}
const E = window.BP_EVENTS, K = window.BP_BLUEPRINT, C = window.BP_CARDS, P = window.BP_PROJECTS, R = window.BP_ROLEPLAYS, T = window.BP_TIPS;
console.log('E', E.length, Object.keys(E[0]), JSON.stringify(E[0]).slice(0, 500));
console.log('E kinds', [...new Set(E.map(e => e.kind))], 'clusters', [...new Set(E.map(e => e.cluster))]);
console.log('E codes', E.map(e => e.code).join(' '));
console.log('K keys', Object.keys(K).length, Object.keys(K).join(','));
const kk = Object.keys(K)[0];
console.log('K0', kk, Object.keys(K[kk]), JSON.stringify(K[kk]).slice(0, 500));
console.log('C keys', Object.keys(C), 'len', Object.keys(C).map(k => k + ':' + C[k].length).join(' '), 'item', JSON.stringify(C[Object.keys(C)[0]][0]).slice(0, 200));
console.log('P', P.length, Object.keys(P[0]), JSON.stringify(P[0]).slice(0, 400));
console.log('R', R.length, Object.keys(R[0]), JSON.stringify(R[0]).slice(0, 700));
console.log('T', T.length, Object.keys(T[0]), JSON.stringify(T[0]).slice(0, 200));
console.log('event samples', E.slice(0, 4).map(e => JSON.stringify(e)).join('\n'));
