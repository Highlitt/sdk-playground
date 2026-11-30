import { createHighlit, HighlitError } from '@admin-highlit/web-sdk'
import type { HighlitClient, HighlitEvents, PlacementHandle } from '@admin-highlit/web-sdk'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { eventKind, eventSummary, isRecord } from '../model/events'
import type { LogEntry } from '../model/events'
import { connectionKey } from '../model/state'
import type { ConnectionSettings, CtaNavigation } from '../model/state'

const EVENT_NAMES = [
  'placement:ready',
  'placement:empty',
  'story:open',
  'story:close',
  'story:complete',
  'cta:click',
  'banner:click',
  'promocode:copy',
  'interactive:response',
  'media:failed',
  'viewer:ready',
  'viewer:reset',
  'live:status',
] as const satisfies readonly (keyof HighlitEvents)[]

export interface SessionStatus {
  kind: 'idle' | 'running' | 'error'
  text: string
}

export interface SessionApi {
  client: HighlitClient | null
  status: SessionStatus
  events: readonly LogEntry[]
  errorCount: number
  appliedKey: string | null
  restart: (connection: ConnectionSettings) => void
  destroy: () => void
  refreshAll: () => void
  identityChanged: () => Promise<void>
  logout: () => Promise<void>
  clearLog: () => void
  log: (name: string, payload: unknown, text?: string) => void
  registerHandle: (handle: PlacementHandle) => () => void
  reportMountError: (index: number, error: unknown) => void
}

interface PlainError {
  code: string
  message: string
  recoverable: boolean
  status: number | null
}

interface Launch {
  id: number
  connection: ConnectionSettings
}

const SessionContext = createContext<SessionApi | null>(null)

export const useSession = (): SessionApi => {
  const value = useContext(SessionContext)
  if (value === null) throw new Error('useSession must be used within SessionProvider')
  return value
}

const plainError = (error: unknown): PlainError => {
  if (error instanceof HighlitError) {
    return {
      code: error.code,
      message: error.message,
      recoverable: error.recoverable,
      status: error.status ?? null,
    }
  }
  if (error instanceof Error) {
    return { code: 'error', message: error.message, recoverable: false, status: null }
  }
  return { code: 'error', message: 'Unknown error', recoverable: false, status: null }
}

export function SessionProvider({
  assertion,
  onToast,
  children,
}: {
  assertion: string
  onToast: (text: string) => void
  children: ReactNode
}) {
  const [launch, setLaunch] = useState<Launch | null>(null)
  const [client, setClient] = useState<HighlitClient | null>(null)
  const [status, setStatus] = useState<SessionStatus>({ kind: 'idle', text: 'Not started' })
  const [events, setEvents] = useState<LogEntry[]>([])
  const [errorCount, setErrorCount] = useState(0)
  const [appliedKey, setAppliedKey] = useState<string | null>(null)
  const [mounted, setMounted] = useState(0)
  const [live, setLive] = useState<Map<string, string>>(() => new Map())
  const handles = useRef(new Set<PlacementHandle>())
  const idRef = useRef(0)
  const logId = useRef(1)
  const clientRef = useRef<HighlitClient | null>(null)
  const assertionRef = useRef(assertion)
  const toastRef = useRef(onToast)
  const runningCta = useRef<CtaNavigation>('open')
  const activeLaunch = useRef<number | null>(null)
  assertionRef.current = assertion
  toastRef.current = onToast
  clientRef.current = client

  const log = useCallback((name: string, payload: unknown, text?: string) => {
    if (name === 'error') setErrorCount((count) => count + 1)
    setEvents((current) => {
      const entry: LogEntry = {
        id: logId.current++,
        at: new Date().toLocaleTimeString([], { hour12: false }),
        name,
        kind: eventKind(name),
        text: text ?? eventSummary(name, payload),
        payload,
      }
      const next = [entry, ...current]
      return next.length > 300 ? next.slice(0, 300) : next
    })
  }, [])
  const logRef = useRef(log)
  logRef.current = log

  const registerHandle = useCallback((handle: PlacementHandle) => {
    handles.current.add(handle)
    setMounted(handles.current.size)
    return () => {
      handles.current.delete(handle)
      setMounted(handles.current.size)
    }
  }, [])

  const reportMountError = useCallback(
    (index: number, error: unknown) => {
      log('error', plainError(error), `mount #${index + 1} failed`)
    },
    [log],
  )

  const restart = useCallback((connection: ConnectionSettings) => {
    idRef.current += 1
    setLaunch({ id: idRef.current, connection })
  }, [])

  const destroy = useCallback(() => {
    setLaunch(null)
    setStatus({ kind: 'idle', text: 'Destroyed' })
    log('destroy', null, 'client destroyed')
  }, [log])

  const refreshAll = useCallback(() => {
    for (const handle of handles.current) handle.refresh()
    log('refresh', null, 'refresh requested')
  }, [log])

  const identityChanged = useCallback(async () => {
    await clientRef.current?.identityChanged()
    log('identityChanged', null, 'identityChanged() settled')
  }, [log])

  const logout = useCallback(async () => {
    await clientRef.current?.logout()
    log('logout', null, 'logout() settled')
  }, [log])

  const clearLog = useCallback(() => {
    setEvents([])
    setErrorCount(0)
  }, [])

  useEffect(() => {
    if (launch === null) {
      activeLaunch.current = null
      setClient(null)
      setAppliedKey(null)
      setLive(new Map())
      return
    }
    const connection = launch.connection
    runningCta.current = connection.cta
    let created: HighlitClient
    try {
      const api = connection.api.trim()
      created = createHighlit({
        appToken: connection.appToken.trim(),
        mode: connection.mode,
        ctaNavigation: connection.cta,
        liveUpdates: connection.live,
        getViewerAssertion: async () => {
          const value = assertionRef.current.trim()
          return value === '' ? null : value
        },
        ...(api === '' ? {} : { apiBaseUrl: api }),
      })
    } catch (error) {
      const plain = plainError(error)
      activeLaunch.current = null
      logRef.current('error', plain, 'createHighlit failed')
      setStatus({ kind: 'error', text: `createHighlit failed: ${plain.code}` })
      setClient(null)
      setAppliedKey(null)
      return
    }

    const onSdkEvent = (name: keyof HighlitEvents, payload: unknown) => {
      if (name === 'live:status' && isRecord(payload)) {
        const id = typeof payload.placementId === 'string' ? payload.placementId : 'default'
        const liveStatus = typeof payload.status === 'string' ? payload.status : ''
        setLive((current) => {
          const next = new Map(current)
          next.set(id, liveStatus)
          return next
        })
      }
      if (name === 'error' && isRecord(payload)) {
        const code = typeof payload.code === 'string' ? payload.code : 'error'
        const http = typeof payload.status === 'number' ? ` · ${payload.status}` : ''
        setStatus({ kind: 'error', text: `${code}${http}` })
      }
      if (
        runningCta.current === 'host' &&
        (name === 'cta:click' || name === 'banner:click') &&
        isRecord(payload)
      ) {
        const url = typeof payload.url === 'string' ? payload.url : '(no link)'
        toastRef.current(`Host navigation: your app would now open ${url}`)
      }
      logRef.current(name, payload)
    }

    const stops = EVENT_NAMES.map((name) =>
      created.on(name, (payload) => onSdkEvent(name, payload)),
    )
    stops.push(
      created.on('error', (error) =>
        onSdkEvent('error', {
          code: error.code,
          recoverable: error.recoverable,
          status: error.status ?? null,
          message: error.message,
        }),
      ),
    )
    activeLaunch.current = launch.id
    setLive(new Map())
    setClient(created)
    setAppliedKey(connectionKey(connection))
    return () => {
      for (const stop of stops) stop()
      created.destroy()
      setClient(null)
    }
  }, [launch])

  const liveLabel = useMemo(() => {
    const values = [...new Set(live.values())].filter((value) => value !== '')
    return values.length === 0 ? '' : ` · ${values.join(', ')}`
  }, [live])
  const runningText =
    launch === null
      ? ''
      : `${launch.connection.mode} · ${mounted} placement${mounted === 1 ? '' : 's'}${liveLabel}`

  useEffect(() => {
    if (launch === null || client === null || activeLaunch.current !== launch.id) return
    setStatus({ kind: 'running', text: runningText })
  }, [launch, client, runningText])

  const api = useMemo<SessionApi>(
    () => ({
      client,
      status,
      events,
      errorCount,
      appliedKey,
      restart,
      destroy,
      refreshAll,
      identityChanged,
      logout,
      clearLog,
      log,
      registerHandle,
      reportMountError,
    }),
    [
      client,
      status,
      events,
      errorCount,
      appliedKey,
      restart,
      destroy,
      refreshAll,
      identityChanged,
      logout,
      clearLog,
      log,
      registerHandle,
      reportMountError,
    ],
  )

  return <SessionContext.Provider value={api}>{children}</SessionContext.Provider>
}
