import type { ReactNode } from 'react';
import { ArrowRight, ExternalLink as ExternalLinkIcon, Info, Pin, PinOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { PulseEvent } from '../types';
import { CATEGORIES } from '../types';
import { usePulse } from '../lib/store';
import { useState } from 'react';

export function categoryName(id: PulseEvent['category']): string {
  return CATEGORIES.find((c) => c.id === id)?.name ?? id;
}

export function categoryShort(id: PulseEvent['category']): string {
  return CATEGORIES.find((c) => c.id === id)?.short ?? id;
}

export function ProgressRing({ value, size = 132, stroke = 10, children }: { value: number; size?: number; stroke?: number; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, value));
  const dash = (clamped / 100) * c;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" focusable="false">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--ring-track)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={stroke}
          strokeLinecap={dash > 0 ? 'round' : 'butt'}
          strokeDasharray={`${dash} ${c - dash}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className="ring-fill"
        />
      </svg>
      <div className="ring-center">{children}</div>
    </div>
  );
}

export function PageHead({ eyebrow, title, lede, children }: { eyebrow?: string; title: string; lede?: string; children?: ReactNode }) {
  return (
    <header className="page-head">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1 className="page-title">{title}</h1>
      {lede && <p className="page-lede">{lede}</p>}
      {children}
    </header>
  );
}

export function Callout({ children, tone = 'mint', icon = true }: { children: ReactNode; tone?: 'mint' | 'plain' | 'warn'; icon?: boolean }) {
  return (
    <div className={`callout callout-${tone}`}>
      {icon && <Info size={18} aria-hidden="true" className="callout-icon" />}
      <div>{children}</div>
    </div>
  );
}

export function AdvisorNote({ children }: { children?: ReactNode }) {
  return (
    <p className="advisor-note">
      {children ?? 'Event details follow the 2026–27 HOSA guidelines and the Minnesota HOSA event list. Rules, rounds and deadlines can change. Confirm every detail with your chapter advisor before you compete.'}
    </p>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="empty-state">
      <div className="empty-orb" aria-hidden="true" />
      <h3>{title}</h3>
      <p>{body}</p>
      {action}
    </div>
  );
}

export function PinButton({ event, className = '', compact = false }: { event: PulseEvent; className?: string; compact?: boolean }) {
  const { state, togglePin } = usePulse();
  const [note, setNote] = useState('');
  const pinned = state.pins.includes(event.id);
  const onClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const res = togglePin(event.id);
    if (res === 'full') {
      setNote('Two events are already pinned. Unpin one first.');
      window.setTimeout(() => setNote(''), 3500);
    } else {
      setNote('');
    }
  };
  return (
    <span className={`pin-wrap ${className}`}>
      <button
        type="button"
        className={`btn btn-small ${pinned ? 'btn-soft-active' : 'btn-ghost'} pin-btn`}
        onClick={onClick}
        aria-pressed={pinned}
        aria-label={pinned ? `Unpin ${event.name}` : `Pin ${event.name}`}
        title={pinned ? 'Unpin event' : 'Pin event (up to two)'}
      >
        {pinned ? <PinOff size={15} aria-hidden="true" /> : <Pin size={15} aria-hidden="true" />}
        {!compact && <span>{pinned ? 'Pinned' : 'Pin event'}</span>}
      </button>
      {note && <span className="pin-note" role="status">{note}</span>}
    </span>
  );
}

export function EventCard({ event, showSummary = true }: { event: PulseEvent; showSummary?: boolean }) {
  return (
    <article className="event-card">
      <div className="event-card-top">
        <span className={`badge badge-${event.category}`}>{categoryShort(event.category)}</span>
        <span className="badge badge-plain">{event.format}</span>
      </div>
      <h3 className="event-card-title">
        <Link to={`/events/${event.id}`}>{event.name}</Link>
      </h3>
      {showSummary && <p className="event-card-summary">{event.summary}</p>}
      <div className="event-card-meta">
        <span>{event.team}</span>
        <span aria-hidden="true">·</span>
        <span>{event.abbr}</span>
      </div>
      <div className="event-card-actions">
        <PinButton event={event} />
        <Link to={`/events/${event.id}`} className="text-link">
          Open event <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-link">
      {children} <ExternalLinkIcon size={14} aria-hidden="true" />
    </a>
  );
}

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v)} aria-label={label ?? 'Progress'}>
      <span style={{ width: `${v}%` }} />
    </div>
  );
}
