import { useState } from 'react'
import type { EventKind, LogEntry } from '../model/events'

const FILTERS: { value: 'all' | EventKind; label: string }[] = [
  { value: 'all', label: 'All events' },
  { value: 'story', label: 'Stories' },
  { value: 'action', label: 'Taps and answers' },
  { value: 'viewer', label: 'Viewer and live' },
  { value: 'error', label: 'Errors' },
]

export function EventsPanel({
  events,
  onClear,
}: {
  events: readonly LogEntry[]
  onClear: () => void
}) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['value']>('all')
  const visible = events.filter((entry) => filter === 'all' || entry.kind === filter)

  return (
    <>
      <div className="events-bar">
        <select
          aria-label="Filter events"
          value={filter}
          onChange={(event) => setFilter(event.target.value as (typeof FILTERS)[number]['value'])}
        >
          {FILTERS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <button type="button" className="btn" onClick={onClear}>
          Clear
        </button>
      </div>
      <ul className="events" aria-live="polite">
        {visible.map((entry) => (
          <li key={entry.id} className="event" data-kind={entry.kind}>
            <details>
              <summary>
                <span className="name">{entry.name}</span>
                <span className="text">{entry.text}</span>
                <time>{entry.at}</time>
              </summary>
              <pre>{JSON.stringify(entry.payload, null, 2)}</pre>
            </details>
          </li>
        ))}
      </ul>
    </>
  )
}
