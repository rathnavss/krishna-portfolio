import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { CATEGORIES, type CategoryId, type EventFormat } from '../types';
import { CATEGORY_ORDER, EVENTS, EVENT_FORMATS, eventSearchText, eventsByCategory } from '../data/events';
import { EventCard, PageHead, AdvisorNote } from '../components/ui';

export function EventsPage() {
  const [params, setParams] = useSearchParams();
  const category = (params.get('category') ?? 'all') as 'all' | CategoryId;
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [format, setFormat] = useState<'all' | EventFormat>('all');

  const setCategory = (value: string) => {
    const next = new URLSearchParams(params);
    if (value === 'all') next.delete('category');
    else next.set('category', value);
    setParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const terms = q.split(/\s+/).filter(Boolean);
    return EVENTS.filter((e) => {
      if (category !== 'all' && e.category !== category) return false;
      if (format !== 'all' && e.format !== format) return false;
      if (!terms.length) return true;
      const text = eventSearchText(e);
      return terms.every((t) => text.includes(t));
    });
  }, [query, category, format]);

  const groups = CATEGORY_ORDER.map((id) => ({
    meta: CATEGORIES.find((c) => c.id === id)!,
    events: filtered.filter((e) => e.category === id),
  })).filter((g) => g.events.length > 0);

  const activeFilters = category !== 'all' || format !== 'all' || query.trim() !== '';

  return (
    <div className="wrap page">
      <PageHead
        eyebrow="Event catalog · 2026–27"
        title="Every Minnesota HOSA event, in one place."
        lede="54 events that Minnesota HOSA offers for 2026–27, grouped by category. Open any event for its rounds, timing, what judges score, what to bring, official links and common mistakes."
      />

      <div className="catalog-tools panel">
        <div className="search-box">
          <Search size={19} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events, topics or skills"
            aria-label="Search events"
          />
          {query && (
            <button type="button" className="icon-btn icon-btn-small" onClick={() => setQuery('')} aria-label="Clear event search">
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="catalog-tools-row">
          <div className="chip-row" role="group" aria-label="Filter by category">
            <button type="button" className={`chip ${category === 'all' ? 'chip-active' : ''}`} onClick={() => setCategory('all')} aria-pressed={category === 'all'}>
              All <span className="chip-count">{EVENTS.length}</span>
            </button>
            {CATEGORIES.map((cat) => {
              const n = eventsByCategory(cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  className={`chip ${category === cat.id ? 'chip-active' : ''}`}
                  onClick={() => setCategory(cat.id)}
                  aria-pressed={category === cat.id}
                >
                  {cat.short} <span className="chip-count">{n}</span>
                </button>
              );
            })}
          </div>
          <label className="field field-inline">
            <span className="field-label">Format</span>
            <select className="select select-small" value={format} onChange={(e) => setFormat(e.target.value as 'all' | EventFormat)}>
              <option value="all">All formats</option>
              {EVENT_FORMATS.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="result-line">
        <p aria-live="polite">
          Showing <strong>{filtered.length}</strong> of {EVENTS.length} events
          {category !== 'all' ? ` in ${CATEGORIES.find((c) => c.id === category)?.name}` : ''}
          {format !== 'all' ? ` · ${format}` : ''}.
        </p>
        {activeFilters && (
          <button type="button" className="text-btn" onClick={() => { setQuery(''); setFormat('all'); setCategory('all'); }}>
            Clear filters
          </button>
        )}
      </div>

      {groups.length === 0 ? (
        <div className="panel no-results">
          <h2 className="section-title">No events match those filters.</h2>
          <p className="section-lede">Try a shorter search, or clear the category and format filters.</p>
          <button type="button" className="btn btn-primary" onClick={() => { setQuery(''); setFormat('all'); setCategory('all'); }}>Show all 54 events</button>
        </div>
      ) : (
        groups.map((group) => (
          <section className="catalog-group" key={group.meta.id} aria-labelledby={`cat-${group.meta.id}`}>
            <div className="catalog-group-head">
              <div>
                <h2 id={`cat-${group.meta.id}`} className="section-title">{group.meta.name}</h2>
                <p className="section-lede">{group.meta.blurb}</p>
              </div>
              <span className="group-count">{group.events.length} {group.events.length === 1 ? 'event' : 'events'}</span>
            </div>
            <div className="event-grid">
              {group.events.map((event) => <EventCard key={event.id} event={event} />)}
            </div>
          </section>
        ))
      )}

      <div className="catalog-note">
        <AdvisorNote>
          This catalog lists the 54 events Minnesota HOSA offers for 2026–27, including the Minnesota pilot. National events that Minnesota does not offer at SLC are not included. Each page follows the 2026–27 HOSA guideline, but Minnesota can set its own upload deadlines and processes. Confirm details with your chapter advisor.
        </AdvisorNote>
      </div>
    </div>
  );
}
