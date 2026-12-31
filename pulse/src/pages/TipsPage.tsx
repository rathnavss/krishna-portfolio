import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Lightbulb, X } from 'lucide-react';
import type { PulseEvent } from '../types';
import { TIPS, TIP_CATEGORIES } from '../data/tips';
import { getEvent } from '../data/events';
import { PageHead, categoryShort } from '../components/ui';

function contextTagsFor(event: PulseEvent): Set<string> {
  const tags = new Set<string>([event.id]);
  if (event.format.includes('Test')) tags.add('test');
  if (event.format !== 'Test only') tags.add('skill');
  if (event.format === 'Presentation' || event.format === 'Interview' || event.format === 'Portfolio + presentation' || event.format === 'Test + presentation') tags.add('speaking');
  if (event.format === 'Interview') tags.add('interview');
  if (event.team.toLowerCase().includes('team')) tags.add('teamwork');
  return tags;
}

export function TipsPage() {
  const [params, setParams] = useSearchParams();
  const eventParam = params.get('event');
  const filterEvent = getEvent(eventParam ?? undefined);
  const [category, setCategory] = useState<'All' | (typeof TIP_CATEGORIES)[number]>('All');

  const contextTags = useMemo(() => (filterEvent ? contextTagsFor(filterEvent) : null), [filterEvent]);

  const relevant = useMemo(() => {
    if (!contextTags) return TIPS;
    return TIPS.filter((t) => !t.eventTags?.length || t.eventTags.some((tag) => contextTags.has(tag)));
  }, [contextTags]);

  const filtered = useMemo(() => {
    if (category === 'All') return relevant;
    return relevant.filter((t) => t.category === category);
  }, [relevant, category]);

  const clearEvent = () => {
    const next = new URLSearchParams(params);
    next.delete('event');
    setParams(next, { replace: true });
  };

  const categoriesPresent = TIP_CATEGORIES.filter((c) => relevant.some((t) => t.category === c));

  return (
    <div className="wrap page">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/study" className="text-link"><ArrowLeft size={14} aria-hidden="true" /> Study hub</Link>
      </nav>
      <PageHead
        eyebrow="Tips for competition day"
        title="Small habits. Fewer lost points."
        lede="Practical tips for the testing center, the skill room, the presentation room and the week before. Filter by topic, or open the tips that fit your pinned event."
      />

      {filterEvent && (
        <div className="filter-banner">
          <span>Showing tips for <strong>{filterEvent.name}</strong> · {categoryShort(filterEvent.category)}. General tips are included.</span>
          <button type="button" className="btn btn-small btn-ghost" onClick={clearEvent}><X size={15} aria-hidden="true" /> Show all tips</button>
        </div>
      )}

      <div className="tips-toolbar">
        <div className="chip-row" role="group" aria-label="Filter tips by category">
          <button type="button" className={`chip ${category === 'All' ? 'chip-active' : ''}`} onClick={() => setCategory('All')} aria-pressed={category === 'All'}>
            All <span className="chip-count">{relevant.length}</span>
          </button>
          {categoriesPresent.map((cat) => (
            <button key={cat} type="button" className={`chip ${category === cat ? 'chip-active' : ''}`} onClick={() => setCategory(cat)} aria-pressed={category === cat}>
              {cat} <span className="chip-count">{relevant.filter((t) => t.category === cat).length}</span>
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="panel no-results">
          <h2 className="section-title">No tips in this category for that event.</h2>
          <p className="section-lede">Show all tips or choose another category.</p>
          <button type="button" className="btn btn-primary" onClick={() => setCategory('All')}>Show all tips</button>
        </div>
      ) : (
        <div className="tips-grid">
          {filtered.map((tip, i) => (
            <article className="tip-card" key={tip.id}>
              <div className="tip-card-top">
                <span className="tip-icon" aria-hidden="true"><Lightbulb size={17} /></span>
                <span className="tip-category">{tip.category}</span>
                <span className="tip-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <h2>{tip.title}</h2>
              <p>{tip.body}</p>
            </article>
          ))}
        </div>
      )}

      <div className="tips-footer panel">
        <div>
          <p className="eyebrow">Use tips with the rules</p>
          <p className="section-lede">Tips are practical advice drawn from the 2026–27 HOSA guidelines and common competition experience. They do not replace the official guideline or your chapter advisor.</p>
        </div>
        {filterEvent && (
          <Link to={`/events/${filterEvent.id}`} className="btn btn-secondary">Open the {filterEvent.abbr} event guide <ArrowRight size={16} aria-hidden="true" /></Link>
        )}
      </div>
    </div>
  );
}
