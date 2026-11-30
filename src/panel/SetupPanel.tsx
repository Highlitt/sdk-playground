import { useEffect, useRef, useState } from 'react'
import { POSITION_LABELS, POSITIONS } from '../model/state'
import type { PlacementRow, PlaygroundState, Position } from '../model/state'
import { Segmented } from './Segmented'

const MODE_HINTS = {
  viewOnly: 'Shows content only. Answers do nothing, no viewer, no tracking.',
  interactive:
    'Saves answers to polls and quizzes for an anonymous or signed-in viewer. No tracking.',
  measured: 'Interactive, plus impressions, story views and banner behavior.',
} as const

const CTA_HINTS = {
  open: 'A tapped call to action opens its link in a new tab.',
  host: 'The SDK only emits cta:click / banner:click. The page decides where to go.',
} as const

const sourceHint =
  __SDK_SOURCE__ === 'local'
    ? `Runs the SDK from local source (${__SDK_VERSION__}).`
    : `Runs @admin-highlit/web-sdk@${__SDK_VERSION__}.`

function TokenField({
  value,
  label,
  onCommit,
}: {
  value: string
  label: string
  onCommit: (value: string) => void
}) {
  const [draft, setDraft] = useState(value)
  useEffect(() => setDraft(value), [value])
  return (
    <input
      value={draft}
      placeholder="Placement token"
      autoComplete="off"
      spellCheck={false}
      aria-label={label}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={() => {
        const next = draft.trim()
        if (next !== value) onCommit(next)
        else setDraft(next)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter') event.currentTarget.blur()
      }}
    />
  )
}

export function SetupPanel({
  state,
  origin,
  narrow,
  onPatch,
  onToken,
  onPosition,
  onRemove,
  onAdd,
  onIdentity,
  onLogout,
  onRefresh,
  onWipe,
}: {
  state: PlaygroundState
  origin: string
  narrow: boolean
  onPatch: (partial: Partial<PlaygroundState>) => void
  onToken: (index: number, token: string) => void
  onPosition: (index: number, position: Position) => void
  onRemove: (index: number) => void
  onAdd: () => void
  onIdentity: () => void
  onLogout: () => void
  onRefresh: () => void
  onWipe: () => void
}) {
  const armFocus = useRef(false)
  useEffect(() => {
    if (!armFocus.current) return
    armFocus.current = false
    const inputs = document.querySelectorAll<HTMLInputElement>('#rows input')
    inputs.item(inputs.length - 1)?.focus()
  }, [state.rows])

  return (
    <>
      {narrow ? (
        <section className="group">
          <h2>Preview</h2>
          <label className="switch">
            <span>Right to left</span>
            <input
              type="checkbox"
              checked={state.rtl}
              onChange={(event) => onPatch({ rtl: event.target.checked })}
            />
          </label>
          <label className="switch">
            <span>Slot outlines</span>
            <input
              type="checkbox"
              checked={state.outlines}
              onChange={(event) => onPatch({ outlines: event.target.checked })}
            />
          </label>
        </section>
      ) : null}
      <section className="group">
        <h2>Connection</h2>
        <label>
          API base URL
          <input
            value={state.api}
            placeholder="from the token"
            onChange={(event) => onPatch({ api: event.target.value })}
          />
        </label>
        <label>
          App token
          <input
            value={state.appToken}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => onPatch({ appToken: event.target.value })}
          />
        </label>
        <div className="field">
          Mode
          <Segmented
            label="Mode"
            value={state.mode}
            options={[
              { value: 'viewOnly', label: 'View only' },
              { value: 'interactive', label: 'Interactive' },
              { value: 'measured', label: 'Measured' },
            ]}
            onChange={(mode) => onPatch({ mode })}
          />
          <p className="hint">{MODE_HINTS[state.mode]}</p>
        </div>
        <div className="field">
          Call to action taps
          <Segmented
            label="CTA navigation"
            value={state.cta}
            options={[
              { value: 'open', label: 'SDK opens link' },
              { value: 'host', label: 'Host handles' },
            ]}
            onChange={(cta) => onPatch({ cta })}
          />
          <p className="hint">{CTA_HINTS[state.cta]}</p>
        </div>
        <label className="switch">
          <span>Live updates</span>
          <input
            type="checkbox"
            checked={state.live}
            onChange={(event) => onPatch({ live: event.target.checked })}
          />
        </label>
      </section>

      <section className="group">
        <h2>Placements</h2>
        <div className="rows" id="rows">
          {state.rows.map((row, index) => (
            <PlacementRowEditor
              key={index}
              row={row}
              index={index}
              scene={state.scene}
              onToken={(token) => onToken(index, token)}
              onPosition={(position) => onPosition(index, position)}
              onRemove={() => onRemove(index)}
            />
          ))}
        </div>
        <button
          type="button"
          className="btn dashed"
          onClick={() => {
            armFocus.current = true
            onAdd()
          }}
        >
          + Add placement
        </button>
        <p className="hint">
          Paste a placement token from the dashboard and pick where it sits on the page. Changes
          here apply at once; several placements can share a position.
        </p>
      </section>

      <section className="group">
        <h2>Viewer</h2>
        <label>
          Viewer assertion
          <textarea
            rows={3}
            spellCheck={false}
            placeholder="Signed token from your server, or empty for an anonymous viewer"
            value={state.assertion}
            onChange={(event) => onPatch({ assertion: event.target.value })}
          />
        </label>
        <div className="btn-grid">
          <button type="button" className="btn" onClick={onIdentity}>
            identityChanged()
          </button>
          <button type="button" className="btn" onClick={onLogout}>
            logout()
          </button>
          <button type="button" className="btn" onClick={onRefresh}>
            Refresh placements
          </button>
          <button type="button" className="btn danger" onClick={onWipe}>
            Clear stored viewer
          </button>
        </div>
        <p className="hint">
          {sourceHint} Origin <code>{origin}</code>. Filter the Network tab by <code>sdk</code> to
          see every request.
        </p>
      </section>
    </>
  )
}

function PlacementRowEditor({
  row,
  index,
  scene,
  onToken,
  onPosition,
  onRemove,
}: {
  row: PlacementRow
  index: number
  scene: PlaygroundState['scene']
  onToken: (token: string) => void
  onPosition: (position: Position) => void
  onRemove: () => void
}) {
  return (
    <div className="row">
      <span className="num">{index + 1}</span>
      <div className="stack">
        <TokenField value={row.token} label={`Placement ${index + 1} token`} onCommit={onToken} />
        <select
          aria-label={`Placement ${index + 1} position`}
          value={row.position}
          onChange={(event) => onPosition(event.target.value as Position)}
        >
          {POSITIONS.map((position) => (
            <option key={position} value={position}>
              {POSITION_LABELS[position][scene]}
            </option>
          ))}
        </select>
      </div>
      <button
        type="button"
        className="icon"
        aria-label={`Remove placement ${index + 1}`}
        onClick={onRemove}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
    </div>
  )
}
