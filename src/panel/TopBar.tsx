import type { PlaygroundState } from '../model/state'
import type { SessionStatus } from '../highlit/session'
import { Logo } from './Logo'
import { Segmented } from './Segmented'

const sdkLabel = __SDK_SOURCE__ === 'local' ? 'Local SDK' : `SDK ${__SDK_VERSION__}`

export function TopBar({
  state,
  status,
  onPatch,
}: {
  state: PlaygroundState
  status: SessionStatus
  onPatch: (partial: Partial<PlaygroundState>) => void
}) {
  return (
    <header className="topbar">
      <div className="brand">
        <Logo />
        <span className="badge hide-md">Playground</span>
        <span className="badge hide-md">{sdkLabel}</span>
      </div>
      <span className="divider hide-md" />
      <Segmented
        label="Page"
        value={state.scene}
        options={[
          { value: 'home', label: 'Store home' },
          { value: 'product', label: 'Product page' },
          { value: 'feed', label: 'Social feed' },
        ]}
        onChange={(scene) => onPatch({ scene })}
      />
      <Segmented
        label="Device width"
        value={state.device}
        options={[
          { value: 'desktop', label: 'Desktop' },
          { value: 'mobile', label: 'Mobile' },
        ]}
        onChange={(device) => onPatch({ device })}
      />
      <button
        type="button"
        className="toggle"
        aria-pressed={state.rtl}
        onClick={() => onPatch({ rtl: !state.rtl })}
      >
        <span className="dot" />
        RTL
      </button>
      <button
        type="button"
        className="toggle"
        aria-pressed={state.outlines}
        onClick={() => onPatch({ outlines: !state.outlines })}
      >
        <span className="dot" />
        Outlines
      </button>
      <span className="spacer" />
      <span className="status hide-md" data-state={status.kind}>
        <i />
        <span>{status.text}</span>
      </span>
      <button
        type="button"
        className="toggle"
        aria-pressed={state.panel}
        onClick={() => onPatch({ panel: !state.panel })}
      >
        <span className="dot" />
        Configure
      </button>
    </header>
  )
}
