import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  Layers,
  ListChecks,
  Lightbulb,
  Pin,
  ShieldAlert,
  Sparkles,
  SpellCheck,
  Timer,
  Upload,
  Printer,
} from 'lucide-react';
import { getEvent } from '../data/events';
import { MN_RESOURCES } from '../data/events/shared';
import { DECK_MAP } from '../data/decks';
import { guidesForEvent, hasSkillPrep } from '../data/skills-index';
import { examSizeFor } from '../data/questions';
import { usePulse } from '../lib/store';
import { AdvisorNote, PinButton, ProgressBar, categoryName, categoryShort } from '../components/ui';
import { deckStats, percent } from '../lib/utils';

export function EventDetailPage() {
  const { eventId } = useParams();
  const event = getEvent(eventId);
  const { state } = usePulse();

  if (!event) {
    return (
      <div className="wrap page">
        <div className="panel no-results">
          <h1 className="section-title">We could not find that event.</h1>
          <p className="section-lede">The link may be old, or the event name may have changed.</p>
          <Link to="/events" className="btn btn-primary"><ArrowLeft size={16} aria-hidden="true" /> Back to all events</Link>
        </div>
      </div>
    );
  }

  const guides = guidesForEvent(event.id);
  const firstGuide = guides[0];
  const examSize = examSizeFor(event);
  const uploadNeeded = event.rounds.some((r) => /digital upload|upload/i.test(r));
  const pinned = state.pins.includes(event.id);
  const eventAttempts = state.attempts.filter((attempt) => attempt.eventId === event.id).slice(-6).reverse();

  return (
    <div className="wrap page event-page">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/events" className="text-link"><ArrowLeft size={14} aria-hidden="true" /> All events</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span>{categoryName(event.category)}</span>
        <ChevronRight size={14} aria-hidden="true" />
        <span aria-current="page">{event.name}</span>
      </nav>

      <section className="event-hero">
        <div className="event-hero-main">
          <div className="badge-row">
            <span className={`badge badge-${event.category}`}>{categoryName(event.category)}</span>
            <span className="badge badge-plain">{event.format}</span>
            {event.idea && <span className="badge badge-idea">IDEA-qualified</span>}
            {event.category === 'minnesota-pilot' && <span className="badge badge-idea">Minnesota pilot</span>}
          </div>
          <h1 className="page-title event-title">{event.name}</h1>
          <p className="page-lede">{event.summary}</p>

          {event.topic && (
            <div className="topic-card">
              <span className="topic-label">2026–27 topic</span>
              <p>{event.topic}</p>
            </div>
          )}

          {event.mnNote && (
            <div className="callout callout-mint">
              <ShieldAlert size={18} aria-hidden="true" className="callout-icon" />
              <div><strong>Minnesota note:</strong> {event.mnNote}</div>
            </div>
          )}

          <div className="event-actions">
            <PinButton event={event} />
            <Link to={`/events/${event.id}/print`} className="btn btn-secondary"><Printer size={17} aria-hidden="true" /> Print study sheet</Link>
            <Link to={`/study/flashcards?deck=${event.deckIds[0]}`} className="btn btn-primary"><Layers size={17} aria-hidden="true" /> Study flashcards</Link>
            <Link to={`/study/exam?event=${event.id}`} className="btn btn-secondary"><Timer size={17} aria-hidden="true" /> Practice exam</Link>
            <Link to={`/study/exam?event=${event.id}&mode=timed`} className="btn btn-primary"><Timer size={17} aria-hidden="true" /> Timed practice test</Link>
            {event.id === 'medical-spelling' && (
              <Link to="/study/spelling" className="btn btn-secondary"><SpellCheck size={17} aria-hidden="true" /> Spelling drill</Link>
            )}
            {hasSkillPrep(event) && firstGuide && (
              <Link to={`/study/skills/${firstGuide.id}`} className="btn btn-secondary"><ListChecks size={17} aria-hidden="true" /> Skill prep</Link>
            )}
            <Link to={`/study/tips?event=${event.id}`} className="btn btn-ghost"><Lightbulb size={17} aria-hidden="true" /> Tips</Link>
          </div>
          {pinned && <p className="pin-status"><Pin size={14} aria-hidden="true" /> Pinned to Today and Settings.</p>}
        </div>

        <aside className="event-facts panel" aria-label="Event facts">
          <h2 className="facts-title">At a glance</h2>
          <dl className="facts-list">
            <div><dt>Category</dt><dd>{categoryName(event.category)}</dd></div>
            <div><dt>Team</dt><dd>{event.team}</dd></div>
            <div><dt>Format</dt><dd>{event.format}</dd></div>
            <div><dt>Rounds</dt><dd>{event.rounds.map((r) => <span key={r} className="fact-line">{r}</span>)}</dd></div>
            <div><dt>Digital upload</dt><dd>{uploadNeeded ? 'Required for at least one round. Check the deadline with your advisor.' : 'Not required by the national guideline.'}</dd></div>
            <div><dt>Abbreviation</dt><dd>{event.abbr}</dd></div>
          </dl>
          <p className="fact-note">Details follow the 2026–27 HOSA guideline and Minnesota HOSA resources. Confirm with your chapter advisor.</p>
        </aside>
      </section>

      <div className="event-layout">
        <div className="event-main">
          <section className="panel event-section" id="score">
            <div className="section-icon" aria-hidden="true"><Sparkles size={20} /></div>
            <div>
              <p className="eyebrow">What judges or graders score</p>
              <h2 className="section-title">Where the points come from.</h2>
              <ul className="check-list">
                {event.judgesScore.map((item) => (
                  <li key={item}><span className="list-mark" aria-hidden="true"><Check size={15} /></span><span>{item}</span></li>
                ))}
              </ul>
            </div>
          </section>

          <section className="panel event-section" id="timing">
            <div className="section-icon" aria-hidden="true"><Clock size={20} /></div>
            <div>
              <p className="eyebrow">Rounds and timing</p>
              <h2 className="section-title">The clock, round by round.</h2>
              <div className="timeline">
                {event.timing.map((t, i) => (
                  <div className="timeline-item" key={t.label}>
                    <span className="timeline-num" aria-hidden="true">{i + 1}</span>
                    <div>
                      <h3>{t.label}</h3>
                      <p>{t.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="panel event-section" id="materials">
            <div className="section-icon" aria-hidden="true"><BookOpen size={20} /></div>
            <div className="event-section-body">
              <p className="eyebrow">Required materials and skills</p>
              <h2 className="section-title">What to bring. What to know.</h2>
              <div className="two-col-lists">
                <div>
                  <h3 className="mini-title"><FileText size={16} aria-hidden="true" /> Bring and prepare</h3>
                  <ul className="dot-list">
                    {event.materials.map((m) => <li key={m}>{m}</li>)}
                  </ul>
                </div>
                <div>
                  <h3 className="mini-title"><ListChecks size={16} aria-hidden="true" /> Skills to practice</h3>
                  <ul className="dot-list">
                    {event.skills.map((s) => <li key={s}>{s}</li>)}
                  </ul>
                </div>
              </div>
              {uploadNeeded && (
                <p className="upload-note"><Upload size={15} aria-hidden="true" /> This event includes a digital upload. The national ILC deadline is May 15, but Minnesota may set its own deadline and process. Check with your advisor early.</p>
              )}
            </div>
          </section>

          <section className="panel event-section" id="mistakes">
            <div className="section-icon" aria-hidden="true"><ShieldAlert size={20} /></div>
            <div>
              <p className="eyebrow">Common mistakes</p>
              <h2 className="section-title">Lose fewer points.</h2>
              <ol className="mistake-list">
                {event.commonMistakes.map((m, i) => (
                  <li key={m}><span className="mistake-num" aria-hidden="true">{i + 1}</span><span>{m}</span></li>
                ))}
              </ol>
            </div>
          </section>

          <section className="panel event-section" id="official">
            <div className="section-icon" aria-hidden="true"><ExternalLink size={20} /></div>
            <div>
              <p className="eyebrow">Official resources</p>
              <h2 className="section-title">Read the source.</h2>
              <p className="section-lede">Pulse summarizes the rules in plain words. The official guideline has the full rating sheets, forms and updates.</p>
              <div className="resource-links">
                <a href={event.officialUrl} target="_blank" rel="noopener noreferrer" className="resource-link">
                  <span className="resource-icon" aria-hidden="true"><FileText size={18} /></span>
                  <span><strong>2026–27 {event.name} guideline</strong><small>Official HOSA PDF or event page</small></span>
                  <ExternalLink size={16} aria-hidden="true" />
                </a>
                <a href="https://hosa.org/guidelines/" target="_blank" rel="noopener noreferrer" className="resource-link">
                  <span className="resource-icon" aria-hidden="true"><BookOpen size={18} /></span>
                  <span><strong>All HOSA competitive event guidelines</strong><small>hosa.org/guidelines</small></span>
                  <ExternalLink size={16} aria-hidden="true" />
                </a>
                <a href={MN_RESOURCES} target="_blank" rel="noopener noreferrer" className="resource-link">
                  <span className="resource-icon" aria-hidden="true"><BookOpen size={18} /></span>
                  <span><strong>Minnesota HOSA event resources</strong><small>State event list, Minnesota guidelines and SLC rules</small></span>
                  <ExternalLink size={16} aria-hidden="true" />
                </a>
              </div>
              <AdvisorNote />
            </div>
          </section>
        </div>

        <aside className="event-aside" aria-label="Study tools for this event">
          <section className="panel aside-panel">
            <p className="eyebrow">Study tools for {event.abbr}</p>
            <h2 className="aside-title">Your next step</h2>
            <div className="aside-tool-list">
              {event.deckIds.map((deckId) => {
                const deck = DECK_MAP[deckId];
                if (!deck) return null;
                const ds = deckStats(deckId, state.cards);
                return (
                  <Link key={deckId} to={`/study/flashcards?deck=${deckId}`} className="aside-tool">
                    <span className="aside-tool-icon" aria-hidden="true"><Layers size={18} /></span>
                    <span className="aside-tool-text">
                      <strong>{deck.name}</strong>
                      <small>{ds.known} of {ds.total} known · {ds.due} due</small>
                      <ProgressBar value={percent(ds.known, ds.total)} label={`${deck.name} mastery`} />
                    </span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                );
              })}
              {event.id === 'medical-spelling' && (
                <Link to="/study/spelling" className="aside-tool">
                  <span className="aside-tool-icon" aria-hidden="true"><SpellCheck size={18} /></span>
                  <span className="aside-tool-text">
                    <strong>Medical spelling drill</strong>
                    <small>Hear it, type it, check it · {state.spelling.attempts} tries so far</small>
                  </span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              )}
              <Link to={`/study/exam?event=${event.id}`} className="aside-tool">
                <span className="aside-tool-icon" aria-hidden="true"><Timer size={18} /></span>
                <span className="aside-tool-text">
                  <strong>Practice exam</strong>
                  <small>{examSize} questions · HOSA pace of 72 seconds per question</small>
                </span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link to={`/study/exam?event=${event.id}&mode=timed`} className="aside-tool">
                <span className="aside-tool-icon" aria-hidden="true"><Timer size={18} /></span>
                <span className="aside-tool-text"><strong>Timed practice test</strong><small>25 questions or the full available pool · countdown and missed-answer review</small></span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              {guides.map((guide) => (
                <Link key={guide.id} to={`/study/skills/${guide.id}`} className="aside-tool">
                  <span className="aside-tool-icon" aria-hidden="true"><ListChecks size={18} /></span>
                  <span className="aside-tool-text">
                    <strong>{guide.title}</strong>
                    <small>{guide.kind} · {guide.timeLabel} · {state.guides[guide.id]?.sessions ? `${state.guides[guide.id].sessions} practice ${state.guides[guide.id].sessions === 1 ? 'session' : 'sessions'}` : 'Not practiced yet'}</small>
                  </span>
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              ))}
            </div>
            <Link to={`/study/tips?event=${event.id}`} className="text-link small-link"><Lightbulb size={14} aria-hidden="true" /> Read tips for {event.abbr}</Link>
          </section>
          {eventAttempts.length > 0 && <section className="panel aside-panel event-test-history"><p className="eyebrow">Test history</p><h2 className="aside-title">Your recent attempts</h2><ul className="attempt-list">{eventAttempts.map((attempt) => <li key={attempt.id}><span>{new Date(attempt.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} · {attempt.correct}/{attempt.total}</span><strong>{attempt.score}%</strong></li>)}</ul><Link to={`/study/exam?event=${event.id}&mode=timed`} className="text-link small-link">Start another timed test <ArrowRight size={14} /></Link></section>}
          <section className="panel aside-panel aside-tip">
            <p className="eyebrow">One thing to do today</p>
            <p className="aside-tip-text">
              {event.format === 'Test only'
                ? 'Do 10 cards, then take a short practice exam. Read every missed question before you close the app.'
                : 'Open the first skill or prep guide, read the checklist once and run it with the timer. One timed rep beats rereading the rules.'}
            </p>
            <p className="small muted">Category: {categoryShort(event.category)} · Study data stays on this device.</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
