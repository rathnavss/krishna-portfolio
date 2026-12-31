import { CATEGORIES } from '../types';
import { EVENTS } from '../data/events';
import { usePulse } from '../lib/store';

export function PinPicker({ idPrefix = 'pin' }: { idPrefix?: string }) {
  const { state, setPins } = usePulse();
  const pins = [state.pins[0] ?? '', state.pins[1] ?? ''];

  const onChange = (slot: number, value: string) => {
    const next = [...pins];
    next[slot] = value;
    if (value) {
      // If this event is in the other slot, clear the other slot so it moves.
      if (next[1 - slot] === value) next[1 - slot] = '';
    }
    setPins(next);
  };

  return (
    <div className="pin-picker">
      {[0, 1].map((slot) => (
        <label className="field" key={slot}>
          <span className="field-label">Pinned event {slot + 1}</span>
          <select
            id={`${idPrefix}-${slot}`}
            className="select"
            value={pins[slot]}
            onChange={(e) => onChange(slot, e.target.value)}
          >
            <option value="">Choose an event…</option>
            {CATEGORIES.map((cat) => {
              const list = EVENTS.filter((e) => e.category === cat.id);
              if (!list.length) return null;
              return (
                <optgroup key={cat.id} label={cat.name}>
                  {list.map((e) => (
                    <option key={e.id} value={e.id}>{e.name}</option>
                  ))}
                </optgroup>
              );
            })}
          </select>
        </label>
      ))}
    </div>
  );
}
