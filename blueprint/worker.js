/* Blueprint server worker.
   Serves the static app from env.ASSETS and adds two small JSON routes:
     GET  /api/ai-status  -> { ai: boolean, model }
     POST /api/judge      -> AI judge feedback for one roleplay attempt (needs a key)
   The AI key lives only in Sites secrets as AI_API_KEY (never in the browser).
   Any OpenAI-compatible chat completions API works: set AI_BASE_URL and AI_MODEL if needed. */

const json = (obj, status = 200) => new Response(JSON.stringify(obj), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});

const AI_BASE = env => (env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');
const AI_MODEL = env => env.AI_MODEL || 'gpt-4o-mini';

const SYSTEM_PROMPT = [
  'You are a friendly DECA role-play practice judge for a high school student at Rosemount High School.',
  'Score the student answers on the DECA 2026-27 role-play evaluation form. The form has four sections:',
  '1. Performance indicators: one row per indicator, 10 points each for five indicators (12 each for four, 17 each for three).',
  '2. Solution: Unique, Practical, Effective, 8 points each.',
  '3. Career Competencies: Critical Thinking, Communication, Decision Making, 6 points each.',
  '4. Overall Impression: 8 points.',
  'Levels are Novice, Developing, Proficient and Exemplary.',
  'Only judge what the student wrote. Be encouraging but honest. Do not invent facts.',
  'Reply with JSON only, in this shape:',
  '{"rows":[{"name":"...","score":0-100,"points":0-max,"max":max,"comment":"one short sentence"}],',
  '"strengths":["...","...","..."],"fixes":["...","...","..."]}',
  'scores are a 0-100 percent for that row. points and max come from the form. Give exactly 3 strengths and 3 fixes.'
].join('\n');

function cleanInput(body) {
  const cut = (s, n) => (typeof s === 'string' ? s.slice(0, n) : '');
  const rp = body && body.roleplay ? body.roleplay : {};
  return {
    title: cut(rp.title, 200),
    type: cut(rp.type, 80),
    persona: cut(rp.persona, 200),
    scenario: cut(rp.scenario, 2500),
    indicators: Array.isArray(rp.indicators) ? rp.indicators.slice(0, 6).map(x => cut(x, 300)) : [],
    notes: cut(body.notes, 6000),
    qa: Array.isArray(body.qa) ? body.qa.slice(0, 5).map(x => ({ q: cut(x && x.q, 400), a: cut(x && x.a, 3000) })) : []
  };
}

function shapeResult(raw, maxes) {
  if (!raw || typeof raw !== 'object') return null;
  const rowsIn = Array.isArray(raw.rows) ? raw.rows : [];
  const rows = [];
  // Rebuild rows from the trusted maxes list, matched by name (or by position as a fallback).
  maxes.forEach((m, i) => {
    const found = rowsIn.find(r => r && typeof r.name === 'string' && r.name.toLowerCase() === m.name.toLowerCase()) || rowsIn[i] || {};
    const sc = Math.max(0, Math.min(100, Math.round(Number(found.score) || 0)));
    rows.push({ name: m.name, section: m.section, max: m.max, score: sc, points: Math.round(sc / 100 * m.max * 10) / 10, comment: String(found.comment || '').slice(0, 260) });
  });
  const str = (Array.isArray(raw.strengths) ? raw.strengths : []).map(x => String(x).slice(0, 260)).filter(Boolean).slice(0, 3);
  const fix = (Array.isArray(raw.fixes) ? raw.fixes : []).map(x => String(x).slice(0, 260)).filter(Boolean).slice(0, 3);
  return { rows, strengths: str, fixes: fix };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/ai-status') {
      const on = !!(env.AI_API_KEY);
      return json({ ai: on, model: on ? AI_MODEL(env) : null });
    }
    if (url.pathname === '/api/judge') {
      if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
      const origin = request.headers.get('origin');
      if (origin && origin !== url.origin) return json({ ai: false, error: 'Not allowed' }, 403);
      if (!env.AI_API_KEY) return json({ ai: false, error: 'AI is not turned on yet. Showing the practice judge.' }, 503);
      let body;
      try { body = await request.json(); } catch (e) { return json({ error: 'Bad request' }, 400); }
      const data = cleanInput(body);
      if (!data.qa.length || data.qa.every(x => !x.a.trim())) return json({ ai: false, error: 'Add at least one answer before asking the judge.' }, 400);
      const n = data.indicators.length || 5;
      const piPts = n === 4 ? 12 : n === 3 ? 17 : 10;
      const maxes = [
        ...data.indicators.map(ind => ({ name: ind, section: 'Performance indicator', max: piPts })),
        { name: 'Solution: Unique', section: 'Solution', max: 8 },
        { name: 'Solution: Practical', section: 'Solution', max: 8 },
        { name: 'Solution: Effective', section: 'Solution', max: 8 },
        { name: 'Critical Thinking', section: 'Career competencies', max: 6 },
        { name: 'Communication', section: 'Career competencies', max: 6 },
        { name: 'Decision Making', section: 'Career competencies', max: 6 },
        { name: 'Overall Impression', section: 'Overall impression', max: 8 }
      ];
      try {
        const r = await fetch(AI_BASE(env) + '/chat/completions', {
          method: 'POST',
          headers: { 'content-type': 'application/json', authorization: 'Bearer ' + env.AI_API_KEY },
          body: JSON.stringify({
            model: AI_MODEL(env), temperature: 0.3,
            messages: [{ role: 'system', content: SYSTEM_PROMPT + '\nRows to score: ' + JSON.stringify(maxes.map(m => m.name)) }, { role: 'user', content: JSON.stringify(data) }]
          })
        });
        if (!r.ok) return json({ ai: false, error: 'The AI judge did not answer (' + r.status + '). Showing the practice judge.' }, 502);
        const j = await r.json();
        const txt = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
        let parsed = null;
        try { parsed = JSON.parse(String(txt).replace(/^```(?:json)?\s*|\s*```$/g, '')); } catch (e) {}
        const result = shapeResult(parsed, maxes);
        if (!result) return json({ ai: false, error: 'The AI reply was not readable. Showing the practice judge.' }, 502);
        return json({ ai: true, model: j.model || AI_MODEL(env), result });
      } catch (e) {
        return json({ ai: false, error: 'The AI judge could not be reached. Showing the practice judge.' }, 502);
      }
    }
    return env.ASSETS.fetch(request);
  }
};
