// Builds public/data/judge-pool.js: the offline bank of practice judge questions.
// Content lives in tools/judge-data/<cluster>.mjs (contexts, blueprint topics, levers).
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'public/data');
const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['events', 'exams-a', 'exams-b', 'roleplays']) vm.runInContext(fs.readFileSync(path.join(DATA, f + '.js'), 'utf8'), ctx);
const BP = ctx.BP_BLUEPRINT, RP = ctx.BP_ROLEPLAYS;
const KEYS = ['core', 'marketing', 'finance', 'hospitality', 'entrepreneurship', 'bma', 'pfl'];
const clusters = {};
for (const k of KEYS) clusters[k] = (await import('./judge-data/' + k + '.mjs')).default;
const KINDS = ['opening', 'probe', 'curveball', 'numbers', 'ethics', 'closing'];
const T = {
  opening: [
    "Let's start with {biz}. As {role}, what would you do first to {goal}?",
    "For {biz}, where would you begin if {role} asked you to {goal} this month?",
    "If you had one week to help {biz} {goal}, what would you do first?",
    "What is the first thing you would change for {biz} to {goal}, and why that before anything else?",
    "Set the scene for me: {biz} needs to {goal}. What is your opening recommendation?",
    "Imagine you are advising {biz}. What first step would you recommend to {goal}?",
    "Which single action would you start with for {biz} to {goal}, and who would run it?",
    "How would you get {aud} behind your first step on {topicLower} for {biz} in one week?"
  ],
  probe: [
    "You are working on {topicLower} for {biz}. Why would {lever} work better than what {biz} does now?",
    "Who needs to {goal} most for {biz}, and how would you get them behind {lever}?",
    "What could go wrong if {biz} relies on {lever}, and how would you prevent it?",
    "How would you roll out {lever} for {biz} in the first two weeks?",
    "Which detail of {topicLower} matters most for {biz}, and how would you explain it to {aud}?",
    "If {lever} did not work for {biz}, what would you try next, and why?",
    "How would you get {aud} to notice {lever} for {biz} without spending much?",
    "What would you need from {role} to make {lever} work for {biz}?",
    "Why is {lever} the right fit for {aud} for {biz}?",
    "What would you say to a staff member for {biz} who doubts {lever}?"
  ],
  curveball: [
    "Curveball: the budget for {topicLower} for {biz} is cut in half next week. What do you keep and what do you drop?",
    "Suppose {aud} stop responding to {biz} next month. How does your plan for {topicLower} change?",
    "A key cost for {biz} jumps 20 percent overnight. How does that change your plan for {lever}?",
    "What if {role} says {lever} is too risky and wants it stopped today? How do you respond?",
    "Imagine a viral complaint about {biz} spreads this weekend. What is your first move for {topicLower}?",
    "Halfway through, {role} says there is no money left for {lever}. What do you do for {biz}?",
    "What if the timeline for {lever} for {biz} shrinks from six weeks to one? What changes?",
    "Suppose half of {aud} ignore {lever}. What would you do differently for {biz}?",
    "What if {biz} has to run {lever} with two fewer staff members tomorrow morning?",
    "A local news reporter asks {biz} about {lever} today. What is your message?"
  ],
  numbers: [
    "Put a number on it: what would {lever} cost {biz}, and how many sales or sign-ups would it need to pay for itself?",
    "What budget would you set for {lever} for {biz}, and how would you split it?",
    "What would {lever} cost {biz} to start, and what return would you expect?",
    "Give me a target: what {metric} result would make {lever} a success for {biz}?",
    "How many weeks would {lever} take to show results for {biz}, and what would you check each week?",
    "If {biz} had only {money} for {topicLower}, what would you spend it on first?",
    "What is the cost of doing nothing about {lever} for {biz}, in numbers?",
    "Walk me through the math: how would {lever} pay for itself for {biz}?",
    "What percent of the budget for {biz} would you put toward {lever}, and why that amount?",
    "If {lever} costs {money}, how many more sales or sign-ups would {biz} need to break even?"
  ],
  ethics: [
    "An employee at {biz} offers to copy a rival's plan for {lever}. How would you answer?",
    "A vendor offers {role} free tickets to sign a contract for {biz}. What would you do?",
    "How would you keep your plan for {topicLower} honest and fair when {biz} reports results to {aud}?",
    "What would you say to {aud} after {biz} makes a mistake with {lever}?",
    "How do you handle a teammate at {biz} who wants to hide a problem with {lever} from {role}?",
    "Is it ethical to promise {aud} a result {biz} cannot guarantee? How would you word the offer?",
    "A customer for {biz} asks for special treatment on {lever}. Where do you draw the line?",
    "How would {biz} protect customer data while working on {lever}?",
    "A supplier for {biz} offers a discount if you skip the usual safety check. What do you say?",
    "Who should {biz} tell first if {lever} causes a problem for {aud}, and why?"
  ],
  closing: [
    "Last question: can you sum up your plan for {biz} on {topicLower} in two sentences and tell me the first thing you would check?",
    "Before we finish, what one {metric} number would you use to judge whether {lever} worked for {biz}, and why that one?",
    "If {role} could take away one idea from your plan for {topicLower}, what should it be?",
    "Close the meeting for me: what would you tell {aud} about {lever} for {biz} in your final sentence?",
    "What is the one risk with {lever} for {biz} you would keep watching after we finish, and how?",
    "Last one: what would you do differently next month with {lever} for {biz}, and how would you know it worked?",
    "Wrap it up: what are your top two priorities with {lever} for {biz}, and what is your ask?",
    "Finally, why should {role} trust your plan for {topicLower} for {biz} over the obvious option?",
    "Can you give me your elevator pitch for your {topicLower} plan for {biz} in three sentences, and tell me how you would test it with {aud}?",
    "Last question: what result would prove {biz} made the right call on {lever}, and when would you check it?"
  ]
};
const EX = {
  opening: 'I would start with {lever} for {aud}, because {reason}. I would track {metric} and review it after {period} to see whether it moved.',
  probe: 'I would use {lever} because {reason}. To make it work for {biz}, I would explain it to {aud} in plain words and track {metric} each week.',
  curveball: 'If that happened, I would stay calm, keep {lever} as the priority and drop the extras, because {reason}. I would tell {aud} what changed and check {metric} closely.',
  numbers: 'I would put {money} behind {lever} for {aud}, because {reason}. I would track {metric} and check after {period} that the gain covers the cost.',
  ethics: 'I would be open about it with {aud} and explain it clearly to {role}, and I would not promise more than {biz} can deliver. I would put the rule in writing and track {metric} so the results stay honest.',
  closing: 'My top priority is {lever} for {aud}, and I would judge it by {metric}. I would check that number after {period} and change one thing if it is not moving.'
};

const PFL_T = {
  opening: [
    "Let's start with {biz}. What is the first step you would suggest to help them {goal}?",
    "Imagine you are coaching {biz}. Where would you begin to help them {goal}?",
    "If {biz} asked for your help to {goal} this month, where would you start?",
    "What is the first change you would recommend to {biz} to {goal}, and why that first?",
    "Set the scene for me: {biz} needs to {goal}. What is your opening recommendation?",
    "How would you get {biz} started on {topicLower} with {lever} if you had one week?"
  ],
  probe: [
    "You are working on {topicLower} with {biz}. Why would {lever} work better than what they do now?",
    "Who needs to support {biz} to {goal}, and how would you get them behind {lever}?",
    "What could go wrong if {biz} relies on {lever}, and how would you prevent it?",
    "How would you set up {lever} for {biz} over {period}?",
    "Which detail of {topicLower} matters most for {biz}, and how would you explain {lever} in plain words?",
    "If {lever} did not work for {biz}, what would you try next, and why?",
    "How would you get {biz} to notice {lever} without spending much?",
    "What would {biz} need to make {lever} work in real life?",
    "Why is {lever} the right fit for {biz} right now?",
    "How would you answer {biz} if they said {lever} sounds too hard to keep up?"
  ],
  curveball: [
    "Curveball: {biz} has half the money for {topicLower} next month. What do you keep and what do you drop?",
    "Suppose {biz} loses their main source of income next month. How does your plan for {topicLower} change?",
    "An unexpected $400 car repair lands on {biz} this week. What would you do about {lever}?",
    "What if {biz} says {lever} is too hard and wants to stop today? How do you respond?",
    "Imagine {biz} makes a money mistake this weekend. What is your first move for {topicLower}?",
    "A friend gives {biz} different advice that sounds easier. How would you respond?",
    "What if {biz} has only one week instead of six to start {lever}? What changes?",
    "Suppose {biz} ignores {lever} for a month. What would you do differently?",
    "What if {biz} has to do {lever} with no extra time tomorrow morning?",
    "A family member asks {biz} about {lever} today. What is your message?"
  ],
  numbers: [
    "Put a number on it: what would {lever} cost {biz}, and what should it save or earn to pay for itself?",
    "What budget would you set for {lever} for {biz}, and how would you split it?",
    "How much would {lever} cost {biz} over {period}, and what would they get for it?",
    "Give me a target: what {metric} result would make {lever} a success for {biz}?",
    "How many weeks would {lever} take to show results for {biz}, and what would you check each week?",
    "If {biz} had only {money} for {topicLower}, what would you spend it on first?",
    "What is the cost of doing nothing about {lever} for {biz}, in numbers?",
    "Walk me through the math: how would {lever} pay for itself for {biz}?",
    "What percent of {biz}'s income would you put toward {lever}, and why that amount?",
    "If {lever} costs {money}, how much would {biz} need to save to break even?"
  ],
  ethics: [
    "A friend offers {biz} a shortcut on {topicLower} that feels wrong. How would you answer?",
    "A salesperson offers {biz} a free gift to sign up for {lever}. What would you do?",
    "How would you keep {lever} honest and fair when {biz} shares numbers with others?",
    "What would you say to {biz} after they make a mistake with {lever}?",
    "How do you handle a friend who tells {biz} to hide a problem in {topicLower}?",
    "Is it ethical to promise {biz} a result that {lever} cannot guarantee? How would you word it?",
    "A friend asks {biz} for special treatment on {lever}. Where do you draw the line?",
    "How would you protect {biz}'s personal data while working on {topicLower}?",
    "A lender offers {biz} a fast deal on {lever} that skips the usual checks. What do you say?",
    "Who should {biz} tell first if {lever} causes a problem, and why?"
  ],
  closing: [
    "Last question: can you sum up your plan for {biz} on {topicLower} in two sentences and tell me the first thing you would check?",
    "Before we finish, what one {metric} number would you use to judge whether {lever} worked for {biz}, and why that one?",
    "If {biz} could take away one idea from your plan for {topicLower}, what should it be?",
    "Close the meeting for me: what would you tell {biz} about {lever} in your final sentence?",
    "What is the one risk with {lever} for {biz} you would keep watching after we finish, and how?",
    "Last one: what would you do differently next month with {lever} for {biz}, and how would you know it worked?",
    "Wrap it up: what are your top two priorities with {lever} for {biz}, and what is your ask?",
    "Finally, why should {biz} trust your plan for {topicLower} over the obvious option?",
    "Can you give me your elevator pitch for {biz} on {topicLower} in three sentences, and tell me how they would test it?",
    "Last question: what result would prove {biz} made the right call on {lever}, and when would you check it?"
  ]
};
const PFL_EX = {
  opening: 'I would start with {lever} for {biz}, because {reason}. We would track {metric} and review it after {period} to see whether it moved.',
  probe: 'I would use {lever} because {reason}. To make it work, I would explain it in plain words and track {metric} each week.',
  curveball: 'If that happened, I would stay calm, keep {lever} as the priority and drop the extras, because {reason}. I would check {metric} closely and change one thing after {period}.',
  numbers: 'I would plan about {money} for {lever}, because {reason}. I would track {metric} and check after {period} that the gain covers the cost.',
  ethics: 'I would be open about it and would not promise more than {biz} can count on. I would put the rule in writing and track {metric} so the results stay honest.',
  closing: 'My top priority is {lever}, and I would judge it by {metric}. I would check that number after {period} and change one thing if it is not moving.'
};
const norm = s => String(s).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const sh = s => { const w = norm(s).split(' '), set = new Set(); for (let i = 0; i + 4 <= w.length; i++) set.add(w.slice(i, i + 4).join(' ')); if (!set.size) set.add(norm(s)); return set; };
const jac = (a, b) => { let i = 0; a.forEach(x => { if (b.has(x)) i++; }); return i / (a.size + b.size - i || 1); };
const pool = []; const seenAll = { sets: [], norms: new Set() };
let seq = 0;
function add(c, t, k, q, a, rp, allowDup) {
  const sn = seenAll;
  const nq = norm(q), ss = sh(q);
  if (!allowDup) {
    if (sn.norms.has(nq)) return null;
    for (const prev of sn.sets) if (jac(ss, prev) >= 0.42) return null;
  }
  sn.norms.add(nq); sn.sets.push(ss);
  const item = { id: 'jq' + String(++seq).padStart(4, '0'), c: c, t: t, k: k, q: q.trim(), a: a.trim() };
  if (rp) item.rp = rp;
  pool.push(item); return item;
}
const dropS = s => s.charAt(0).toLowerCase() + s.slice(1);
const topicLower = t => t.toLowerCase().replace(/\//g, ' and ').replace(/-/g, ' ').replace(/\s+/g, ' ').trim();

// 1) Scenario-tied originals: the three roleplay judge questions with their model answers.
for (const r of RP) {
  const cl = clusters[r.cluster], topics = Object.keys(cl.topics);
  const kinds = ['opening', 'probe', 'closing'];
  const indWords = new Set(norm((r.indicators || []).join(' ') + ' ' + r.title).split(' '));
  for (let i = 0; i < 3; i++) {
    let best = topics[(parseInt(r.id.slice(2), 10) + i * 2) % topics.length], bestScore = -1;
    for (const t of topics) {
      const tw = norm(t).split(' ').filter(w => w.length > 3);
      const score = tw.reduce((n, w) => n + (indWords.has(w) ? 1 : 0), 0);
      if (score > bestScore) { bestScore = score; best = t; }
    }
    add(r.cluster, best, kinds[i], r.questions[i], r.models[i], r.id, true);
  }
}

// 2) Generated pool per cluster, covering every blueprint topic and all six kinds.
const ROUNDS = { core: 10, marketing: 10, finance: 11, hospitality: 11, entrepreneurship: 10, bma: 10, pfl: 24 };
for (const key of KEYS) {
  const cl = clusters[key], topics = Object.keys(cl.topics);
  const rpCtx = cl.contexts.filter(c => c.rp);
  const rpCount = RP.filter(r => r.cluster === key).length;
  console.log(key, 'topics', topics.length, 'contexts', cl.contexts.length, 'rp tied', rpCount);
  topics.forEach((topic, tIdx) => {
    if (!BP[key] || !(topic in BP[key])) throw new Error('topic not in blueprint: ' + key + ' / ' + topic);
    const info = cl.topics[topic];
    const tl = topicLower(topic);
    for (let i = 0; i < ROUNDS[key]; i++) {
      const kind = KINDS[(i + tIdx) % KINDS.length];
      let made = null;
      for (let attempt = 0; attempt < 600 && !made; attempt++) {
        const h = x => { let v = (tIdx * 7919 + i * 104729 + attempt * 15485863 + x * 2654435761) >>> 0; v = Math.imul(v ^ (v >>> 15), 2246822519) >>> 0; v = Math.imul(v ^ (v >>> 13), 3266489917) >>> 0; return (v ^ (v >>> 16)) >>> 0; };
        const TT = key === 'pfl' ? PFL_T : T, EE = key === 'pfl' ? PFL_EX : EX;
        const tpl = TT[kind][h(1) % TT[kind].length];
        const slotSeq = tIdx * ROUNDS[key] + i;
        const cx = rpCtx[attempt < 120 ? (slotSeq % rpCtx.length) : (h(2) % rpCtx.length)];
        const lever = info.lv[h(3) % info.lv.length];
        const reason = cl.reasons[h(4) % cl.reasons.length];
        const money = cl.money[h(5) % cl.money.length];
        const period = cl.periods[h(6) % cl.periods.length];
        const slots = { biz: cx.biz, role: cx.role, aud: cx.aud, metric: cx.metric, channel: cx.channel, topicLower: tl, goal: dropS(info.goal), lever: lever, money: money, period: period, reason: reason, topic: topic };
        const fill = s => s.replace(/\{(\w+)\}/g, (m, k) => slots[k] !== undefined ? slots[k] : m);
        const q = fill(tpl), a = fill(EE[kind]);
        made = add(key, topic, kind, q, a, cx.rp || null, false);
      }
      if (!made) throw new Error('could not place unique question: ' + key + ' / ' + topic + ' / ' + i);
    }
  });
}
const counts = {}; pool.forEach(x => { counts[x.c] = (counts[x.c] || 0) + 1; });
console.log('TOTAL', pool.length, JSON.stringify(counts));
const out = '/* Blueprint practice judge question pool. Built by tools/gen-judge-pool.mjs. Offline, no network. */\nwindow.BP_JUDGE_POOL = ' + JSON.stringify(pool) + ';\n';
fs.writeFileSync(path.join(DATA, 'judge-pool.js'), out);
console.log('wrote public/data/judge-pool.js', out.length, 'bytes');
