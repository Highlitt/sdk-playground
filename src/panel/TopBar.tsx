import type { PlaygroundState } from '../model/state'
import type { SessionStatus } from '../highlit/session'
import { Logo } from './Logo'
import { Segmented } from './Segmented'

const sdkLabel = __SDK_SOURCE__ === 'local' ? 'Local SDK' : `SDK ${__SDK_VERSION__}`

const PAGES = [
  { value: 'home', label: 'Store home', short: 'Home' },
  { value: 'product', label: 'Product page', short: 'Product' },
  { value: 'feed', label: 'Social feed', short: 'Feed' },
] as const

export function TopBar({
  state,
  status,
  narrow,
  panelOpen,
  onPatch,
  onTogglePanel,
}: {
  state: PlaygroundState
  status: SessionStatus
  narrow: boolean
  panelOpen: boolean
  onPatch: (partial: Partial<PlaygroundState>) => void
  onTogglePanel: () => void
}) {
  return (
    <header className="topbar">
      <div className="brand hide-narrow">
        <Logo />
        <span className="badge hide-md">Playground</span>
        <span className="badge hide-md">{sdkLabel}</span>
      </div>
      <span className="divider hide-md" />
      <Segmented
        label="Page"
        value={state.scene}
        options={PAGES.map((page) => ({
          value: page.value,
          label: narrow ? page.short : page.label,
        }))}
        onChange={(scene) => onPatch({ scene })}
      />
      <div className="topbar-wide">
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
      </div>
      <span className="spacer" />
      <span className="status hide-md" data-state={status.kind}>
        <i />
        <span>{status.text}</span>
      </span>
      <button type="button" className="toggle" aria-pressed={panelOpen} onClick={onTogglePanel}>
        <span className="dot" />
        Configure
      </button>
    </header>
  )
}
