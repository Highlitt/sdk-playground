export type EventKind = 'story' | 'action' | 'viewer' | 'error'

export interface LogEntry {
  id: number
  at: string
  name: string
  kind: EventKind
  text: string
  payload: unknown
}

const ACTION = new Set(['cta:click', 'banner:click', 'promocode:copy', 'interactive:response'])
const VIEWER = new Set([
  'viewer:ready',
  'viewer:reset',
  'live:status',
  'destroy',
  'refresh',
  'identityChanged',
  'logout',
  'storage',
])
const ERROR = new Set(['media:failed', 'error'])

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

export const eventKind = (name: string): EventKind => {
  if (ACTION.has(name)) return 'action'
  if (VIEWER.has(name)) return 'viewer'
  if (ERROR.has(name)) return 'error'
  return 'story'
}

export const eventSummary = (name: string, payload: unknown): string => {
  const record = isRecord(payload) ? payload : null
  const read = (key: string): unknown => (record === null ? undefined : record[key])
  const str = (key: string): string | null => {
    const value = read(key)
    return typeof value === 'string' ? value : null
  }
  switch (name) {
    case 'story:open': {
      const position = read('position')
      return `position ${typeof position === 'number' ? position : '-'} · group ${str('groupId') ?? ''}`
    }
    case 'story:close':
      return `closed (${str('reason') ?? ''})`
    case 'story:complete':
      return `finished story ${str('storyId') ?? ''}`
    case 'cta:click':
      return str('url') ?? `product ${str('productId') ?? '-'}`
    case 'banner:click':
      return str('url') ?? `banner ${str('bannerId') ?? ''}`
    case 'interactive:response':
      return `${str('kind') ?? 'interactive'} answered`
    case 'promocode:copy':
      return 'promo code copied'
    case 'viewer:ready': {
      const identified = read('identified') === true
      const persistent = read('persistent') === true
      return `${identified ? 'signed-in' : 'anonymous'}, ${persistent ? 'stored' : 'memory only'}`
    }
    case 'viewer:reset':
      return str('reason') ?? ''
    case 'live:status':
      return str('status') ?? ''
    case 'error': {
      const status = read('status')
      const statusText = typeof status === 'number' ? ` (${status})` : ''
      return `${str('code') ?? ''}${statusText} ${str('message') ?? ''}`.trim()
    }
    default:
      return str('placementId') ?? ''
  }
}
