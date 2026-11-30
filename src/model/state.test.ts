import { describe, expect, it } from 'vitest'
import {
  connectionKey,
  connectionOf,
  nextPosition,
  normalizePrefill,
  rowsAt,
  stateFromPrefill,
  storedState,
} from './state'
import type { PlaygroundState } from './state'

const base = (): PlaygroundState =>
  stateFromPrefill({ api: 'https://api.test', app: 'hk_live_app', p1: 'plc' })

describe('storedState', () => {
  it('prefers the current playground over older keys', () => {
    const current = stateFromPrefill({ api: 'https://new', app: 'new-app', p1: 'new-plc' })
    const loaded = storedState({
      current: JSON.stringify(current),
      legacyV2: JSON.stringify(stateFromPrefill({ api: 'https://old', app: 'old', p1: 'old' })),
      legacy: JSON.stringify({ api: 'https://older', app: 'older', p1: 'older' }),
    })
    expect(loaded?.api).toBe('https://new')
    expect(loaded?.appToken).toBe('new-app')
  })

  it('reads the previous v2 shape when the current key is empty', () => {
    const legacy = stateFromPrefill({ api: 'https://v2', app: 'v2-app', p1: '' })
    legacy.scene = 'feed'
    const loaded = storedState({
      current: null,
      legacyV2: JSON.stringify(legacy),
      legacy: null,
    })
    expect(loaded?.scene).toBe('feed')
    expect(loaded?.rows).toEqual([{ token: '', position: 'top' }])
  })

  it('maps the oldest p1 p2 p3 storage onto positions', () => {
    const loaded = storedState({
      current: 'not-json',
      legacyV2: null,
      legacy: JSON.stringify({
        api: 'https://legacy',
        app: 'legacy-app',
        mode: 'interactive',
        cta: 'host',
        live: false,
        p1: 'top-token',
        p2: '',
        p3: 'inline-token',
      }),
    })
    expect(loaded).toMatchObject({
      api: 'https://legacy',
      appToken: 'legacy-app',
      mode: 'interactive',
      cta: 'host',
      live: false,
      rows: [
        { token: 'top-token', position: 'top' },
        { token: 'inline-token', position: 'inline' },
      ],
    })
  })

  it('returns null when nothing usable is stored', () => {
    expect(storedState({ current: null, legacyV2: null, legacy: '{}' })).toBeNull()
  })
})

describe('connection and rows', () => {
  it('changes the connection key when the draft changes', () => {
    const state = base()
    const key = connectionKey(connectionOf(state))
    expect(connectionKey(connectionOf({ ...state, api: 'https://other' }))).not.toBe(key)
  })

  it('ignores blank tokens when assigning a position', () => {
    const rows = rowsAt(
      [
        { token: '  ', position: 'top' },
        { token: 'real', position: 'top' },
        { token: 'other', position: 'inline' },
      ],
      'top',
    )
    expect(rows).toEqual([{ row: { token: 'real', position: 'top' }, index: 1 }])
  })

  it('picks the first unused position', () => {
    expect(nextPosition([{ token: '', position: 'top' }])).toBe('featured')
    expect(
      nextPosition([
        { token: '', position: 'top' },
        { token: '', position: 'featured' },
        { token: '', position: 'inline' },
      ]),
    ).toBe('inline')
  })
})

describe('normalizePrefill', () => {
  it('drops unexpected shapes', () => {
    expect(normalizePrefill(null)).toEqual({ api: '', app: '', p1: '' })
    expect(normalizePrefill({ api: 'https://api', app: 12, p1: 'plc' })).toEqual({
      api: 'https://api',
      app: '',
      p1: 'plc',
    })
  })
})
