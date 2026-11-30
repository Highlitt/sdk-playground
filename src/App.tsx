import { useEffect, useRef, useState } from 'react'
import { configOpen, previewDevice } from './model/layout'
import { SCENE_URL, connectionKey, connectionOf } from './model/state'
import type { PlaygroundState } from './model/state'
import { SessionProvider, useSession } from './highlit/session'
import { Site } from './scene/Site'
import { EventsPanel } from './panel/EventsPanel'
import { SetupPanel } from './panel/SetupPanel'
import { TopBar } from './panel/TopBar'
import { useNarrowViewport } from './state/use-narrow'
import { usePlayground } from './state/use-playground'

export function App() {
  const playground = usePlayground()
  const [toast, setToast] = useState('')
  const [shown, setShown] = useState(false)
  const timer = useRef(0)
  const showToast = (text: string) => {
    setToast(text)
    setShown(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setShown(false), 3200)
  }

  return (
    <SessionProvider assertion={playground.state.assertion} onToast={showToast}>
      <Shell playground={playground} toast={toast} shown={shown} />
    </SessionProvider>
  )
}

function Shell({
  playground,
  toast,
  shown,
}: {
  playground: ReturnType<typeof usePlayground>
  toast: string
  shown: boolean
}) {
  const session = useSession()
  const started = useRef(false)
  const canvasRef = useRef<HTMLElement>(null)
  const stateRef = useRef(playground.state)
  const { state, hydrated, patch } = playground
  stateRef.current = state

  useEffect(() => {
    if (!hydrated || started.current) return
    started.current = true
    session.restart(connectionOf(stateRef.current))
  }, [hydrated, session.restart])

  const onPatch = (partial: Partial<PlaygroundState>) => {
    patch(partial)
    if (partial.scene !== undefined) canvasRef.current?.scrollTo({ top: 0 })
  }

  const dirty =
    session.appliedKey !== null && session.appliedKey !== connectionKey(connectionOf(state))
  const [eventsOpen, setEventsOpen] = useState(false)
  const narrow = useNarrowViewport()
  const [sheetOpen, setSheetOpen] = useState(false)
  const panelOpen = configOpen(narrow, state.panel, sheetOpen)
  const togglePanel = () => {
    if (narrow) {
      setSheetOpen((open) => !open)
      return
    }
    onPatch({ panel: !state.panel })
  }

  return (
    <div className={panelOpen ? 'app' : 'app panel-closed'}>
      <TopBar
        state={state}
        status={session.status}
        narrow={narrow}
        panelOpen={panelOpen}
        onPatch={onPatch}
        onTogglePanel={togglePanel}
      />
      <main className="canvas" ref={canvasRef}>
        <div className="viewport" data-device={previewDevice(narrow, state.device)}>
          <div className="browserbar" aria-hidden="true">
            <span />
            <span />
            <span />
            <div className="url">{`https://${SCENE_URL[state.scene]}`}</div>
          </div>
          {hydrated ? (
            <Site scene={state.scene} rows={state.rows} outlines={state.outlines} rtl={state.rtl} />
          ) : null}
        </div>
      </main>
      <aside className="panel" aria-label="Configuration">
        <div className="tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={!eventsOpen}
            onClick={() => setEventsOpen(false)}
          >
            Setup
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={eventsOpen}
            onClick={() => setEventsOpen(true)}
          >
            Events
            <span className={session.errorCount > 0 ? 'count err' : 'count'}>
              {session.events.length}
            </span>
          </button>
        </div>
        <div className="pane" role="tabpanel" hidden={eventsOpen || !hydrated}>
          <SetupPanel
            state={state}
            origin={window.location.origin}
            narrow={narrow}
            onPatch={patch}
            onToken={(index, token) => playground.updateRow(index, { token })}
            onPosition={(index, position) => playground.updateRow(index, { position })}
            onRemove={playground.removeRow}
            onAdd={playground.addRow}
            onIdentity={() => void session.identityChanged()}
            onLogout={() => void session.logout()}
            onRefresh={session.refreshAll}
            onWipe={() => {
              for (const key of Object.keys(localStorage)) {
                if (key.startsWith('highlit:')) localStorage.removeItem(key)
              }
              session.log('storage', null, 'stored viewer cleared; restart to get a new one')
            }}
          />
        </div>
        <div className="pane" role="tabpanel" hidden={!eventsOpen}>
          <EventsPanel events={session.events} onClear={session.clearLog} />
        </div>
        <div className={dirty ? 'footer is-dirty' : 'footer'}>
          <span className="dirty">Connection changes apply on restart.</span>
          <button
            type="button"
            className="btn primary"
            onClick={() => session.restart(connectionOf(state))}
          >
            Apply and restart
          </button>
          <button type="button" className="btn" onClick={session.destroy}>
            Destroy
          </button>
        </div>
      </aside>
      <div className={shown ? 'toast show' : 'toast'} role="status">
        {toast}
      </div>
    </div>
  )
}
