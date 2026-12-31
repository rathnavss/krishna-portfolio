import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Clock, ListChecks, Search, Sparkles, X } from 'lucide-react';
import { PageHead, categoryShort } from '../components/ui';
import { CATEGORY_ORDER, EVENTS, getEvent } from '../data/events';
import { ALL_SKILL_GUIDES, guidesForEvent } from '../data/skills-index';
import { usePulse } from '../lib/store';
import { guideStats, percent } from '../lib/utils';

const FEATURED = ['medical-assisting', 'biotechnology', 'medical-spelling', 'clinical-laboratory-science', 'dental-science', 'nursing-assisting', 'pharmacy-science'];

const KIND_LABEL: Record<string, string> = {
  prep: 'Prep',
  skill: 'Skill',
  roleplay: 'Roleplay',
  presentation: 'Speaking',
  interview: 'Interview',
  spelldown: 'Spelldown',
  project: 'Project',
};

export function SkillsPage() {
  const { state } = usePulse();
  const [params, setParams] = useSearchParams();
  const eventParam = params.get('event');
  const filterEvent = getEvent(eventParam ?? undefined);
  const [query, setQuery] = useState('');

  const clearEventFilter = () => {
    const next = new URLSearchParams(params);
    next.delete('event');
    setParams(next, { replace: true });
  };

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = ALL_SKILL_GUIDES;
    if (filterEvent) list = guidesForEvent(filterEvent.id);
    if (q) {
      list = list.filter((g) => {
        const ev = getEvent(g.eventId);
        return `${g.title} ${g.kind} ${ev?.name ?? ''}`.toLowerCase().includes(q);
      });
    }
    // Featured events first, then events in catalog category order.
    const eventOrder = [
      ...FEATURED,
      ...CATEGORY_ORDER.flatMap((cat) => EVENTS.filter((e) => e.category === cat && !FEATURED.includes(e.id)).map((e) => e.id)),
    ];
    const byEvent = new Map<string, typeof list>();
    for (const g of list) {
      const arr = byEvent.get(g.eventId) ?? [];
      arr.push(g);
      byEvent.set(g.eventId, arr);
    }
    return [...byEvent.entries()]
      .sort((a, b) => eventOrder.indexOf(a[0]) - eventOrder.indexOf(b[0]))
      .map(([eventId, guides]) => ({ event: getEvent(eventId), guides }));
  }, [query, filterEvent]);

  const customCount = ALL_SKILL_GUIDES.filter((g) => !g.id.startsWith('event-')).length;
  const judgeCount = ALL_SKILL_GUIDES.filter((g) => g.kind === 'Skill' || g.kind === 'Roleplay').length;
  const visibleCount = groups.reduce((n, g) => n + g.guides.length, 0);

  return (
    <div className="wrap page">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/study" className="text-link"><ArrowLeft size={14} aria-hidden="true" /> Study hub</Link>
      </nav>
      <PageHead
        eyebrow="Skill & roleplay prep"
        title="Practice the round the way it runs."
        lede="Step-by-step checklists, judge questions and prep plus presentation timers. Skill and roleplay guides include the practice judge: answer out loud, read its reply, and finish with suggested rubric rows. Medical Assisting and Biotechnology have every skill guide; Clinical Laboratory Science, Dental Science, Nursing Assisting and Pharmacy Science have full guides too. Every other practical event has a prep plan built from its rating sheet."
      />

      <Link to="/study/readiness" className="panel readiness-launch"><span className="readiness-launch-copy"><span className="eyebrow">Your self-check</span><strong>Skill readiness by event</strong><small>Rate skills and practice steps as not yet, shaky or solid. Filter the events that need another rep.</small></span><span className="btn btn-secondary btn-small">Open checklist <ArrowRight size={15} aria-hidden="true" /></span></Link>

      <div className="skills-summary">
        <div className="skill-summary-card"><strong>{ALL_SKILL_GUIDES.length}</strong><span>guides and prep plans</span></div>
        <div className="skill-summary-card"><strong>{customCount}</strong><span>full step-by-step guides</span></div>
        <div className="skill-summary-card"><strong>{judgeCount}</strong><span>guides with the practice judge</span></div>
        <div className="skill-summary-card"><strong>{Object.values(state.guides).reduce((n, g) => n + g.sessions, 0)}</strong><span>practice sessions logged</span></div>
      </div>

      {filterEvent && (
        <div className="filter-banner">
          <span>Showing practice for <strong>{filterEvent.name}</strong> ({visibleCount})</span>
          <button type="button" className="btn btn-small btn-ghost" onClick={clearEventFilter}><X size={15} aria-hidden="true" /> Show all events</button>
        </div>
      )}

      <div className="skills-tools panel">
        <div className="search-box">
          <Search size={19} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guides by event or skill (for example: injection, pipette, prepared speaking)"
            aria-label="Search skill guides"
          />
          {query && (
            <button type="button" className="icon-btn icon-btn-small" onClick={() => setQuery('')} aria-label="Clear guide search"><X size={16} aria-hidden="true" /></button>
          )}
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="panel no-results">
          <h2 className="section-title">No practice guides match that search.</h2>
          <p className="section-lede">Try another word, or show all guides.</p>
          <button type="button" className="btn btn-primary" onClick={() => { setQuery(''); clearEventFilter(); }}>Show all guides</button>
        </div>
      ) : (
        <div className="skill-groups">
          {groups.map(({ event, guides }) => {
            if (!event) return null;
            return (
              <section className="skill-group" key={event.id} aria-labelledby={`skill-${event.id}`}>
                <div className="skill-group-head">
                  <div>
                    <span className={`badge badge-${event.category}`}>{categoryShort(event.category)}</span>
                    <h2 id={`skill-${event.id}`} className="section-title">
                      <Link to={`/events/${event.id}`}>{event.name}</Link>
                    </h2>
                  </div>
                  <Link to={`/events/${event.id}`} className="text-link small-link">Event guide <ArrowRight size={14} aria-hidden="true" /></Link>
                </div>
                <div className="skill-grid">
                  {guides.map((guide) => {
                    const checked = state.checklists[guide.id] ?? [];
                    const doneSteps = guide.steps.filter((s) => checked.includes(s.id)).length;
                    const isPrepPlan = guide.id.startsWith('event-');
                    const hasJudge = guide.kind === 'Skill' || guide.kind === 'Roleplay';
                    const pct = percent(doneSteps, guide.steps.length);
                    return (
                      <Link to={`/study/skills/${guide.id}`} className={`skill-card ${isPrepPlan ? 'skill-card-plan' : ''}`} key={guide.id}>
                        <div className="skill-card-top">
                          <span className={`kind-badge kind-${guide.kind.toLowerCase()}`}>
                            {isPrepPlan ? <Sparkles size={13} aria-hidden="true" /> : <ListChecks size={13} aria-hidden="true" />}
                            {isPrepPlan ? 'Prep plan' : KIND_LABEL[guide.kind.toLowerCase()] ?? guide.kind}
                          </span>
                          <span className="skill-time"><Clock size={13} aria-hidden="true" /> {guide.timeLabel}</span>
                        </div>
                        <h3>{guide.title}</h3>
                        <p className="skill-card-meta">
                          {guide.steps.length} steps · {doneSteps} checked · {guideStats(state.guides[guide.id]).toLowerCase()}
                        </p>
                        <div className="bar" aria-hidden="true"><span style={{ width: `${pct}%` }} /></div>
                        <span className="skill-open">{isPrepPlan ? 'Open prep plan' : hasJudge ? 'Open guide, judge and timer' : 'Open guide and timer'} <ArrowRight size={15} aria-hidden="true" /></span>
                      </Link>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      <p className="advisor-note">
        <Check size={14} aria-hidden="true" /> Full guides follow the skill steps and rating sheets in the 2026–27 HOSA guidelines. Prep plans summarize what to practice and point you to the official rating sheet. Official steps, time limits and supplies can change. Confirm with your chapter advisor before you compete.
      </p>
    </div>
  );
}
