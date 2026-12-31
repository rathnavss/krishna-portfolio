import { useMemo, useState } from 'react';
import { ArrowRight, Check, Filter } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { PulseEvent, SkillRating } from '../types';
import { EVENTS } from '../data/events';
import { guidesForEvent, hasSkillPrep } from '../data/skills-index';
import { usePulse } from '../lib/store';
import { PageHead, ProgressRing, categoryShort } from '../components/ui';

type ChecklistItem = { id: string; label: string };
function eventItems(event: PulseEvent): ChecklistItem[] {
  const skills = event.skills.map((label, i) => ({ id: `${event.id}:skill:${i}`, label }));
  const steps = guidesForEvent(event.id).flatMap((guide) => guide.steps.map((step) => ({ id: `${event.id}:guide:${guide.id}:${step.id}`, label: `${guide.title}: ${step.label}` })));
  return [...skills, ...steps];
}

export function ReadinessPage() {
  const { state, setSkillRating } = usePulse();
  const [onlyShaky, setOnlyShaky] = useState(false);
  const events = useMemo(() => EVENTS.filter(hasSkillPrep), []);
  const shakyCount = events.filter((event) => eventItems(event).some((item) => (state.readiness[item.id] ?? 'not-yet') === 'shaky')).length;
  const visible = onlyShaky ? events.filter((event) => eventItems(event).some((item) => (state.readiness[item.id] ?? 'not-yet') === 'shaky')) : events;
  const totals = events.reduce((all, event) => {
    for (const item of eventItems(event)) all[item.id] = state.readiness[item.id] ?? 'not-yet';
    return all;
  }, {} as Record<string, SkillRating>);
  const solidCount = Object.values(totals).filter((rating) => rating === 'solid').length;

  return <div className="wrap page readiness-page">
    <PageHead eyebrow="Skill readiness" title="Know what feels solid." lede="Rate each event skill and practice step on this device. Readiness rings count solid steps fully, shaky steps halfway, and not-yet steps as next targets." />
    <div className="readiness-overview panel">
      <div className="readiness-overview-copy"><p className="eyebrow">All practical events</p><h2 className="section-title">{solidCount} of {Object.keys(totals).length} steps feel solid.</h2><p className="small muted">Your ratings stay on this device and work offline.</p></div>
      <label className="readiness-filter"><input type="checkbox" checked={onlyShaky} onChange={(event) => setOnlyShaky(event.target.checked)} /><Filter size={16} aria-hidden="true" /> Show shaky events <span className="badge">{shakyCount}</span></label>
    </div>
    <div className="readiness-events">
      {visible.map((event) => {
        const items = eventItems(event);
        const ratings = items.map((item) => state.readiness[item.id] ?? 'not-yet');
        const solid = ratings.filter((rating) => rating === 'solid').length;
        const shaky = ratings.filter((rating) => rating === 'shaky').length;
        const value = items.length ? ((solid + shaky * 0.5) / items.length) * 100 : 0;
        const guides = guidesForEvent(event.id);
        return <details className="panel readiness-event" key={event.id}>
          <summary className="readiness-event-summary">
            <ProgressRing value={value} size={74} stroke={7}><strong className="readiness-ring-value">{Math.round(value)}%</strong></ProgressRing>
            <span className="readiness-event-title"><span className="badge">{categoryShort(event.category)}</span><strong>{event.name}</strong><small>{solid} solid · {shaky} shaky · {items.length - solid - shaky} not yet</small></span>
            <span className="readiness-open">Rate steps <ArrowRight size={15} aria-hidden="true" /></span>
          </summary>
          <div className="readiness-event-body">
            <p className="small muted">Event format: {event.format}. Rate each listed skill and practice step honestly; shaky is useful information, not a score penalty.</p>
            {event.skills.length > 0 && <section><h3 className="mini-title">Skills</h3><ul className="readiness-list">{items.filter((item) => item.id.includes(':skill:')).map((item) => <RatingRow key={item.id} item={item} value={state.readiness[item.id] ?? 'not-yet'} onChange={(rating) => setSkillRating(item.id, rating)} />)}</ul></section>}
            {guides.map((guide) => <section className="readiness-guide" key={guide.id}><h3 className="mini-title">{guide.title}</h3><ul className="readiness-list">{guide.steps.map((step) => { const item = items.find((entry) => entry.id === `${event.id}:guide:${guide.id}:${step.id}`)!; return <RatingRow key={item.id} item={item} value={state.readiness[item.id] ?? 'not-yet'} onChange={(rating) => setSkillRating(item.id, rating)} />; })}</ul></section>)}
            <Link to={guides[0] ? `/study/skills/${guides[0].id}` : `/events/${event.id}`} className="btn btn-secondary btn-small readiness-practice">Open event practice <ArrowRight size={14} aria-hidden="true" /></Link>
          </div>
        </details>;
      })}
      {visible.length === 0 && <section className="panel no-results"><Check size={24} aria-hidden="true" /><h2 className="section-title">No shaky events right now.</h2><p className="section-lede">Rate a step as shaky when you want it to stay on your practice list.</p></section>}
    </div>
  </div>;
}

function RatingRow({ item, value, onChange }: { item: ChecklistItem; value: SkillRating; onChange: (rating: SkillRating) => void }) {
  return <li className="readiness-item"><span>{item.label}</span><select aria-label={`Self-rating: ${item.label}`} value={value} onChange={(event) => onChange(event.target.value as SkillRating)}><option value="not-yet">Not yet</option><option value="shaky">Shaky</option><option value="solid">Solid</option></select></li>;
}
